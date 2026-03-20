;; perp-vault: GMX-style single-sided LP vault
;; LPs deposit sBTC, receive pLP tokens. Vault is counterparty to all trades.
;; For simnet: uses STX as collateral stand-in for sBTC

(define-constant DEPLOYER tx-sender)
(define-constant SCALE u100000000)
(define-constant MIN-DEPOSIT u100000) ;; 0.001 in 8-dec
(define-constant COOLDOWN-BLOCKS u72) ;; ~6 min at 5s blocks

;; Vault state
(define-data-var total-deposits uint u0)
(define-data-var reserved-amount uint u0)
(define-data-var position-nonce uint u0)
(define-data-var is-paused bool false)

;; Authorization for market/liquidation/funding contracts
(define-map authorized-contracts principal bool)

;; LP deposit tracking
(define-map lp-deposits principal
  { amount: uint, lp-tokens: uint, deposit-block: uint }
)

;; Protocol fees accumulated
(define-data-var protocol-fees uint u0)

;; Admin functions
(define-public (set-authorized-contract (contract-addr principal) (authorized bool))
  (begin
    (asserts! (is-eq tx-sender DEPLOYER) (err u1000))
    (ok (map-set authorized-contracts contract-addr authorized))
  )
)

(define-public (set-paused (paused bool))
  (begin
    (asserts! (is-eq tx-sender DEPLOYER) (err u1000))
    (ok (var-set is-paused paused))
  )
)

(define-private (is-authorized)
  (default-to false (map-get? authorized-contracts contract-caller))
)

;; Deposit collateral and receive LP tokens
;; Uses STX transfer on simnet (would be sBTC on mainnet)
(define-public (deposit (amount uint))
  (let ((lp-supply (unwrap! (contract-call? .perp-vault-token get-total-supply) (err u1002)))
        (total (var-get total-deposits))
        (lp-to-mint (if (is-eq lp-supply u0)
                      amount
                      (/ (* amount lp-supply) total)))
        (sender tx-sender)
        (existing (default-to { amount: u0, lp-tokens: u0, deposit-block: u0 }
                              (map-get? lp-deposits tx-sender)))
       )
    (asserts! (not (var-get is-paused)) (err u1001))
    (asserts! (>= amount MIN-DEPOSIT) (err u4001))
    (asserts! (> lp-to-mint u0) (err u1002))
    (try! (stx-transfer? amount sender current-contract))
    (try! (contract-call? .perp-vault-token mint lp-to-mint sender))
    (var-set total-deposits (+ total amount))
    (map-set lp-deposits sender
      { amount: (+ (get amount existing) amount),
        lp-tokens: (+ (get lp-tokens existing) lp-to-mint),
        deposit-block: stacks-block-height })
    (ok { lp-tokens: lp-to-mint, amount: amount })
  )
)

;; Withdraw by burning LP tokens
(define-public (withdraw (lp-amount uint))
  (let ((lp-supply (unwrap! (contract-call? .perp-vault-token get-total-supply) (err u1002))))
    (asserts! (not (var-get is-paused)) (err u1001))
    (asserts! (> lp-amount u0) (err u1002))
    (asserts! (> lp-supply u0) (err u1002))
    (let ((total (var-get total-deposits))
          (reserved (var-get reserved-amount))
          (withdraw-amount (/ (* lp-amount total) lp-supply))
          (available (- total reserved))
          (recipient tx-sender)
          (deposit-info (default-to { amount: u0, lp-tokens: u0, deposit-block: u0 }
                                    (map-get? lp-deposits tx-sender)))
         )
    (asserts! (<= withdraw-amount available) (err u4002))
    (asserts! (>= (- stacks-block-height (get deposit-block deposit-info)) COOLDOWN-BLOCKS) (err u4003))
    (try! (contract-call? .perp-vault-token burn lp-amount recipient))
    (try! (as-contract? ((with-stx withdraw-amount)) (try! (stx-transfer? withdraw-amount tx-sender recipient))))
    (var-set total-deposits (- total withdraw-amount))
    (ok { amount: withdraw-amount, lp-burned: lp-amount })
  ))
)

;; Pay trader from vault (called by market/liquidation contracts)
;; check-checker: recipient appears unused -- false positive, it is captured
;; inside the as-contract? block which the checker does not analyze
(define-public (pay-trader (recipient principal) (amount uint))
  (let ((total (var-get total-deposits))
        (reserved (var-get reserved-amount))
        (available (if (>= total reserved) (- total reserved) u0)))
    (asserts! (is-authorized) (err u1000))
    (asserts! (<= amount available) (err u4000))
    (var-set total-deposits (- total amount))
    (try! (as-contract? ((with-stx amount)) (try! (stx-transfer? amount tx-sender recipient))))
    (ok true)
  )
)

;; Receive from trader (collateral deposits, fees)
;; check-checker: from/amount unchecked data warnings -- these are authorized-only
;; functions called by trusted contracts; stx-transfer? validates at runtime
(define-public (receive-from-trader (from principal) (amount uint))
  (begin
    (asserts! (is-authorized) (err u1000))
    (try! (stx-transfer? amount from current-contract))
    (var-set total-deposits (+ (var-get total-deposits) amount))
    (ok true)
  )
)

;; Update reserved amounts (locked for open position PnL)
;; check-checker: new-reserved/delta unchecked data warnings on reserve functions
;; below -- these are authorized-only, called by trusted market/liquidation contracts
(define-public (update-reserves (new-reserved uint))
  (begin
    (asserts! (is-authorized) (err u1000))
    (ok (var-set reserved-amount new-reserved))
  )
)

;; Increase reserves
(define-public (increase-reserves (delta uint))
  (begin
    (asserts! (is-authorized) (err u1000))
    (ok (var-set reserved-amount (+ (var-get reserved-amount) delta)))
  )
)

;; Decrease reserves
(define-public (decrease-reserves (delta uint))
  (let ((current (var-get reserved-amount)))
    (asserts! (is-authorized) (err u1000))
    (ok (var-set reserved-amount (if (>= current delta) (- current delta) u0)))
  )
)

;; Receive protocol fees
;; check-checker: amount unchecked data -- authorized-only, called by trusted contracts
(define-public (receive-protocol-fee (amount uint))
  (begin
    (asserts! (is-authorized) (err u1000))
    (ok (var-set protocol-fees (+ (var-get protocol-fees) amount)))
  )
)

;; Get next position nonce and increment
(define-public (get-next-position-id)
  (let ((nonce (var-get position-nonce)))
    (asserts! (is-authorized) (err u1000))
    (var-set position-nonce (+ nonce u1))
    (ok nonce)
  )
)

;; Read-only functions
(define-read-only (get-total-deposits)
  (var-get total-deposits)
)

(define-read-only (get-reserved-amount)
  (var-get reserved-amount)
)

(define-read-only (get-available-liquidity)
  (let ((total (var-get total-deposits))
        (reserved (var-get reserved-amount)))
    (if (>= total reserved) (- total reserved) u0)
  )
)

(define-read-only (get-utilization-ratio)
  (let ((total (var-get total-deposits)))
    (if (is-eq total u0)
      u0
      (/ (* (var-get reserved-amount) SCALE) total)
    )
  )
)

;; check-checker: unwrap-panic is safe here -- get-total-supply wraps ft-get-supply
;; in (ok ...) and cannot fail
(define-read-only (get-lp-price)
  (let ((lp-supply (unwrap-panic (contract-call? .perp-vault-token get-total-supply)))
        (total (var-get total-deposits)))
    (if (is-eq lp-supply u0)
      SCALE
      (/ (* total SCALE) lp-supply)
    )
  )
)

(define-read-only (get-lp-deposit-info (who principal))
  (map-get? lp-deposits who)
)

(define-read-only (get-protocol-fees)
  (var-get protocol-fees)
)

(define-read-only (get-position-nonce)
  (var-get position-nonce)
)

(define-read-only (is-vault-paused)
  (var-get is-paused)
)
