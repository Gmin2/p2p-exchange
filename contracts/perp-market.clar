;; perp-market: Core trading engine for perpetual futures

(define-constant DEPLOYER tx-sender)
(define-constant SCALE u100000000)
(define-constant MIN-COLLATERAL u10000000) ;; 10 STX in microSTX
(define-constant MAX-POSITIONS-PER-USER u5)

;; Authorization for liquidation/funding contracts
(define-map authorized-contracts principal bool)

(define-public (set-authorized-contract (contract-addr principal) (authorized bool))
  (begin
    (asserts! (is-eq tx-sender DEPLOYER) (err u1000))
    (ok (map-set authorized-contracts contract-addr authorized))
  )
)

(define-private (is-authorized)
  (default-to false (map-get? authorized-contracts contract-caller))
)

;; Market configuration
(define-map market-config uint
  { max-oi-long: uint,
    max-oi-short: uint,
    max-leverage: uint,
    is-active: bool }
)

;; Market state (open interest tracking)
(define-map market-state uint
  { oi-long: uint,
    oi-short: uint,
    last-funding-block: uint,
    cumulative-funding-long: uint,
    cumulative-funding-short: uint }
)

;; Position storage
(define-map positions uint
  { owner: principal,
    market-id: uint,
    collateral-amount: uint,
    size: uint,
    entry-price: uint,
    is-long: bool,
    leverage: uint,
    open-block: uint,
    last-funding-block: uint }
)

;; User position tracking (reverse lookup)
(define-map user-position-count principal uint)
(define-map user-positions { user: principal, index: uint } uint)

;; Admin: add a market
(define-public (add-market (market-id uint) (max-oi-long uint) (max-oi-short uint) (max-lev uint))
  (begin
    (asserts! (is-eq tx-sender DEPLOYER) (err u1000))
    (asserts! (> max-oi-long u0) (err u1002))
    (asserts! (> max-oi-short u0) (err u1002))
    (asserts! (> max-lev u0) (err u1002))
    (map-set market-config market-id
      { max-oi-long: max-oi-long,
        max-oi-short: max-oi-short,
        max-leverage: max-lev,
        is-active: true })
    (map-set market-state market-id
      { oi-long: u0,
        oi-short: u0,
        last-funding-block: stacks-block-height,
        cumulative-funding-long: u0,
        cumulative-funding-short: u0 })
    (ok true)
  )
)

;; Admin: pause/unpause market
(define-public (set-market-active (market-id uint) (active bool))
  (let ((config (unwrap! (map-get? market-config market-id) (err u3006))))
    (asserts! (is-eq tx-sender DEPLOYER) (err u1000))
    (ok (map-set market-config market-id (merge config { is-active: active })))
  )
)

;; Open a new position
(define-public (open-position
    (market-id uint)
    (collateral-amount uint)
    (size uint)
    (is-long bool))
  (let (
    (config (unwrap! (map-get? market-config market-id) (err u3006)))
    (state (unwrap! (map-get? market-state market-id) (err u3006)))
    (price-data (unwrap! (contract-call? .perp-oracle get-price market-id) (err u2003)))
    (price (get price price-data))
    (leverage (/ (* size SCALE) collateral-amount))
    (sender tx-sender)
    (pos-count (default-to u0 (map-get? user-position-count tx-sender)))
    (position-id (unwrap! (contract-call? .perp-vault get-next-position-id) (err u1000)))
    (open-fee (contract-call? .perp-fee-manager calculate-open-fee size))
    (collateral-after-fee (- collateral-amount open-fee))
    (reserve-amount (/ (* size SCALE) price))
  )
    ;; Validations
    (asserts! (get is-active config) (err u3006))
    (asserts! (< pos-count MAX-POSITIONS-PER-USER) (err u3007))
    (asserts! (>= collateral-amount MIN-COLLATERAL) (err u3000))
    (asserts! (<= leverage (get max-leverage config)) (err u3001))
    (asserts! (> size u0) (err u3009))

    ;; Check OI caps
    (if is-long
      (asserts! (<= (+ (get oi-long state) size) (get max-oi-long config)) (err u3002))
      (asserts! (<= (+ (get oi-short state) size) (get max-oi-short config)) (err u3002))
    )

    ;; Transfer collateral: user -> vault (via receive-from-trader for proper accounting)
    (try! (contract-call? .perp-vault receive-from-trader sender collateral-amount))

    ;; Reserve liquidity in vault
    (try! (contract-call? .perp-vault increase-reserves reserve-amount))

    ;; Create position
    (map-set positions position-id
      { owner: sender,
        market-id: market-id,
        collateral-amount: collateral-after-fee,
        size: size,
        entry-price: price,
        is-long: is-long,
        leverage: leverage,
        open-block: stacks-block-height,
        last-funding-block: stacks-block-height })

    ;; Update user position tracking
    (map-set user-positions { user: sender, index: pos-count } position-id)
    (map-set user-position-count sender (+ pos-count u1))

    ;; Update OI
    (if is-long
      (map-set market-state market-id
        (merge state { oi-long: (+ (get oi-long state) size) }))
      (map-set market-state market-id
        (merge state { oi-short: (+ (get oi-short state) size) }))
    )

    (ok { position-id: position-id, entry-price: price, leverage: leverage, fee: open-fee })
  )
)

;; Close a position
(define-public (close-position (position-id uint))
  (let (
    (pos (unwrap! (map-get? positions position-id) (err u3004)))
    (price-data (unwrap! (contract-call? .perp-oracle get-price (get market-id pos)) (err u2003)))
    (price (get price price-data))
    (state (unwrap! (map-get? market-state (get market-id pos)) (err u3006)))
    (pnl-result (calculate-pnl-internal (get size pos) (get entry-price pos) price (get is-long pos)))
    (close-fee (contract-call? .perp-fee-manager calculate-close-fee (get size pos)))
    (borrow-fee (contract-call? .perp-fee-manager calculate-borrow-fee
                  (get size pos)
                  (- stacks-block-height (get open-block pos))))
    (total-fees (+ close-fee borrow-fee))
    (collateral (get collateral-amount pos))
    (reserve-amount (/ (* (get size pos) SCALE) (get entry-price pos)))
    (payout (calculate-payout collateral (get value pnl-result) (get negative pnl-result) total-fees))
  )
    ;; Only owner can close
    (asserts! (is-eq tx-sender (get owner pos)) (err u3005))

    ;; Release reserves
    (try! (contract-call? .perp-vault decrease-reserves reserve-amount))

    ;; Pay trader if payout > 0
    (if (> payout u0)
      (try! (contract-call? .perp-vault pay-trader tx-sender payout))
      true
    )

    ;; Update OI
    (if (get is-long pos)
      (map-set market-state (get market-id pos)
        (merge state { oi-long: (- (get oi-long state) (get size pos)) }))
      (map-set market-state (get market-id pos)
        (merge state { oi-short: (- (get oi-short state) (get size pos)) }))
    )

    ;; Delete position
    (map-delete positions position-id)

    (ok { pnl-value: (get value pnl-result),
          pnl-negative: (get negative pnl-result),
          fees: total-fees,
          payout: payout })
  )
)

;; Calculate payout given PnL direction
(define-read-only (calculate-payout (collateral uint) (pnl-value uint) (is-loss bool) (fees uint))
  (if is-loss
    (let ((total-deduction (+ pnl-value fees)))
      (if (> collateral total-deduction)
        (- collateral total-deduction)
        u0
      )
    )
    (if (> (+ collateral pnl-value) fees)
      (- (+ collateral pnl-value) fees)
      u0
    )
  )
)

;; PnL calculation
;; Long: pnl = size * (current - entry) / entry
;; Short: pnl = size * (entry - current) / entry
(define-read-only (calculate-pnl-internal (size uint) (entry-price uint) (current-price uint) (is-long bool))
  (if is-long
    (if (>= current-price entry-price)
      { value: (/ (* size (- current-price entry-price)) entry-price), negative: false }
      { value: (/ (* size (- entry-price current-price)) entry-price), negative: true }
    )
    (if (<= current-price entry-price)
      { value: (/ (* size (- entry-price current-price)) entry-price), negative: false }
      { value: (/ (* size (- current-price entry-price)) entry-price), negative: true }
    )
  )
)

;; Public read-only: calculate PnL for a position at a given price
(define-read-only (calculate-pnl (position-id uint) (current-price uint))
  (match (map-get? positions position-id)
    pos (ok (calculate-pnl-internal (get size pos) (get entry-price pos) current-price (get is-long pos)))
    (err u3004)
  )
)

;; Get margin ratio: (collateral + pnl - fees) / size
(define-read-only (get-margin-ratio (position-id uint) (current-price uint))
  (match (map-get? positions position-id)
    pos (let (
          (pnl-result (calculate-pnl-internal (get size pos) (get entry-price pos) current-price (get is-long pos)))
          (borrow-fee (contract-call? .perp-fee-manager calculate-borrow-fee
                        (get size pos)
                        (- stacks-block-height (get open-block pos))))
          (collateral (get collateral-amount pos))
          (effective-collateral (if (get negative pnl-result)
                                  (if (> collateral (+ (get value pnl-result) borrow-fee))
                                    (- collateral (+ (get value pnl-result) borrow-fee))
                                    u0)
                                  (if (> (+ collateral (get value pnl-result)) borrow-fee)
                                    (- (+ collateral (get value pnl-result)) borrow-fee)
                                    u0)))
        )
        (ok (/ (* effective-collateral SCALE) (get size pos)))
    )
    (err u3004)
  )
)

;; Check if position is liquidatable (margin ratio < 1%)
(define-read-only (is-liquidatable (position-id uint) (current-price uint))
  (match (get-margin-ratio position-id current-price)
    ratio (ok (< ratio u1000000)) ;; 1% = 0.01 * 1e8 = 1000000
    err-val (err err-val)
  )
)

;; Read position data
(define-read-only (get-position (position-id uint))
  (map-get? positions position-id)
)

(define-read-only (get-user-position-count (user principal))
  (default-to u0 (map-get? user-position-count user))
)

(define-read-only (get-user-position-id (user principal) (index uint))
  (map-get? user-positions { user: user, index: index })
)

(define-read-only (get-market-config (market-id uint))
  (map-get? market-config market-id)
)

(define-read-only (get-market-state (market-id uint))
  (map-get? market-state market-id)
)

;; Authorized contract can force-close (for liquidation)
(define-public (force-close-position (position-id uint))
  (let (
    (pos (unwrap! (map-get? positions position-id) (err u3004)))
    (state (unwrap! (map-get? market-state (get market-id pos)) (err u3006)))
  )
    (asserts! (is-authorized) (err u1000))
    ;; Update OI
    (if (get is-long pos)
      (map-set market-state (get market-id pos)
        (merge state { oi-long: (- (get oi-long state) (get size pos)) }))
      (map-set market-state (get market-id pos)
        (merge state { oi-short: (- (get oi-short state) (get size pos)) }))
    )
    ;; Delete position
    (map-delete positions position-id)
    (ok pos)
  )
)

;; Update cumulative funding on market state (called by perp-funding)
(define-public (update-funding-state (market-id uint) (new-cum-long uint) (new-cum-short uint))
  (let ((state (unwrap! (map-get? market-state market-id) (err u3006))))
    (asserts! (is-authorized) (err u1000))
    (asserts! (>= new-cum-long (get cumulative-funding-long state)) (err u1002))
    (asserts! (>= new-cum-short (get cumulative-funding-short state)) (err u1002))
    (ok (map-set market-state market-id
      (merge state {
        last-funding-block: stacks-block-height,
        cumulative-funding-long: new-cum-long,
        cumulative-funding-short: new-cum-short
      })))
  )
)
