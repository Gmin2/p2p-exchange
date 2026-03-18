;; perp-funding: OI-skew based funding rate mechanism
;; rate = (oi-long - oi-short) / (oi-long + oi-short) * base-rate
;; Longs pay shorts when rate > 0, shorts pay longs when rate < 0

(define-constant DEPLOYER tx-sender)
(define-constant SCALE u100000000)
(define-constant FUNDING-INTERVAL-BLOCKS u720) ;; ~1hr at 5s blocks
(define-constant MAX-FUNDING-RATE u100000) ;; 0.1% per interval in 8-dec
(define-constant BASE-FUNDING-RATE u10000) ;; 0.01% base rate in 8-dec

;; Funding state per market
(define-map funding-state uint
  { last-settlement-block: uint,
    cumulative-funding-long: uint,
    cumulative-funding-short: uint,
    current-rate: uint,
    rate-is-positive: bool } ;; positive = longs pay shorts
)

;; Initialize funding for a market
(define-public (init-funding (market-id uint))
  (begin
    (asserts! (is-eq tx-sender DEPLOYER) (err u1000))
    (asserts! (> market-id u0) (err u1002))
    (ok (map-set funding-state market-id
      { last-settlement-block: stacks-block-height,
        cumulative-funding-long: u0,
        cumulative-funding-short: u0,
        current-rate: u0,
        rate-is-positive: true }))
  )
)

;; Settle funding - permissionless, anyone can call
(define-public (settle-funding (market-id uint))
  (let (
    (fstate (unwrap! (map-get? funding-state market-id) (err u3006)))
    (mstate (unwrap! (contract-call? .perp-market get-market-state market-id) (err u3006)))
    (blocks-elapsed (- stacks-block-height (get last-settlement-block fstate)))
    (oi-long (get oi-long mstate))
    (oi-short (get oi-short mstate))
    (total-oi (+ oi-long oi-short))
  )
    ;; Check interval elapsed
    (asserts! (>= blocks-elapsed FUNDING-INTERVAL-BLOCKS) (err u6001))

    (if (is-eq total-oi u0)
      ;; No OI, no funding
      (begin
        (map-set funding-state market-id
          (merge fstate { last-settlement-block: stacks-block-height, current-rate: u0 }))
        (ok { rate: u0, is-positive: true })
      )
      ;; Calculate funding rate from OI skew
      (let (
        (skew (if (>= oi-long oi-short) (- oi-long oi-short) (- oi-short oi-long)))
        (skew-ratio (/ (* skew SCALE) total-oi))
        (raw-rate (/ (* skew-ratio BASE-FUNDING-RATE) SCALE))
        (capped-rate (if (> raw-rate MAX-FUNDING-RATE) MAX-FUNDING-RATE raw-rate))
        (is-positive (>= oi-long oi-short))
        (periods (/ blocks-elapsed FUNDING-INTERVAL-BLOCKS))
        (total-rate (* capped-rate periods))
        (new-cum-long (if is-positive
                        (+ (get cumulative-funding-long fstate) total-rate)
                        (get cumulative-funding-long fstate)))
        (new-cum-short (if is-positive
                         (get cumulative-funding-short fstate)
                         (+ (get cumulative-funding-short fstate) total-rate)))
      )
        ;; Update funding state
        (map-set funding-state market-id
          { last-settlement-block: stacks-block-height,
            cumulative-funding-long: new-cum-long,
            cumulative-funding-short: new-cum-short,
            current-rate: capped-rate,
            rate-is-positive: is-positive })

        ;; Update market state with new cumulative values
        (try! (contract-call? .perp-market update-funding-state market-id new-cum-long new-cum-short))

        (ok { rate: capped-rate, is-positive: is-positive })
      )
    )
  )
)

;; Calculate accumulated funding for a position
(define-read-only (get-accumulated-funding (position-id uint))
  (match (contract-call? .perp-market get-position position-id)
    pos (let (
          (fstate (unwrap! (map-get? funding-state (get market-id pos)) (err u3006)))
        )
        (if (get is-long pos)
          (ok { amount: (get cumulative-funding-long fstate), is-payer: (get rate-is-positive fstate) })
          (ok { amount: (get cumulative-funding-short fstate), is-payer: (not (get rate-is-positive fstate)) })
        )
    )
    (err u3004)
  )
)

;; Read-only
(define-read-only (get-funding-state (market-id uint))
  (map-get? funding-state market-id)
)

(define-read-only (get-current-funding-rate (market-id uint))
  (match (map-get? funding-state market-id)
    fstate (ok { rate: (get current-rate fstate), is-positive: (get rate-is-positive fstate) })
    (err u3006)
  )
)

(define-read-only (get-funding-interval)
  FUNDING-INTERVAL-BLOCKS
)
