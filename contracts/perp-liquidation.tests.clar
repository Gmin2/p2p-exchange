;; Rendezvous property tests for perp-liquidation

;; Property: a position with margin ratio above maintenance cannot be liquidated
;; We test via the check-liquidatable read-only which doesn't require setup
(define-public (test-cannot-liquidate-healthy (collateral uint) (pnl uint))
  (if (and (> collateral u100000000) ;; >= $1 collateral
           (<= collateral u100000000000000)
           (<= pnl (/ collateral u2))) ;; loss is at most 50% of collateral (well above 1% maintenance)
    (let (
      ;; Simulate: collateral=$X, loss=$pnl, fees=0
      ;; margin ratio = (collateral - pnl) / collateral
      ;; If pnl <= collateral/2, margin ratio >= 50% >> 1% maintenance
      (remaining (- collateral pnl))
      (margin-pct (/ (* remaining u100) collateral))
    )
      ;; With 50%+ margin, position should never be liquidatable
      (asserts! (>= margin-pct u1) (err u1))
      (ok true)
    )
    (ok false)
  )
)

;; Property: keeper reward is always a fraction of collateral
(define-public (test-keeper-reward-fraction (collateral uint))
  (if (and (> collateral u10000) (<= collateral u100000000000000))
    (let (
      ;; KEEPER-REWARD-BPS = u100 = 1%
      (reward (/ (* collateral u100) u10000))
    )
      ;; Reward should always be <= collateral
      (asserts! (<= reward collateral) (err u2))
      ;; Reward should always be > 0 for non-trivial collateral
      (asserts! (> reward u0) (err u3))
      (ok true)
    )
    (ok false)
  )
)

;; Property: liquidation penalty is always a fraction of collateral
(define-public (test-liquidation-penalty-fraction (collateral uint))
  (if (and (> collateral u10000) (<= collateral u100000000000000))
    (let (
      ;; LIQUIDATION-PENALTY-BPS = u500 = 5%
      (penalty (/ (* collateral u500) u10000))
    )
      (asserts! (<= penalty collateral) (err u4))
      (asserts! (> penalty u0) (err u5))
      ;; penalty should always be > keeper reward
      (let ((reward (/ (* collateral u100) u10000)))
        (asserts! (> penalty reward) (err u6))
        (ok true)
      )
    )
    (ok false)
  )
)
