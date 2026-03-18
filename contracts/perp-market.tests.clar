;; Rendezvous property and invariant tests for perp-market
;; Functions called directly since rv concatenates this with the contract source.

;; Property: open+close at same price costs only fees (no PnL)
(define-public (test-close-at-same-price-costs-only-fees
    (collateral uint) (size uint))
  (if (and (>= collateral u10000000000)
           (> size u0)
           (<= size collateral)
           (<= collateral u100000000000000))
    (let (
      (payout (calculate-payout collateral u0 false u100))
    )
      (asserts! (is-eq payout (- collateral u100)) (err u1))
      (ok true)
    )
    (ok false)
  )
)

;; Property: PnL direction matches price direction for longs
(define-public (test-long-pnl-direction (entry uint) (current uint))
  (if (and (> entry u0) (> current u0)
           (<= entry u100000000000000) (<= current u100000000000000))
    (let (
      (size u100000000)
      (result (calculate-pnl-internal size entry current true))
    )
      (if (> current entry)
        (begin (asserts! (not (get negative result)) (err u2)) (ok true))
        (if (< current entry)
          (begin (asserts! (get negative result) (err u3)) (ok true))
          (begin (asserts! (is-eq (get value result) u0) (err u4)) (ok true))
        )
      )
    )
    (ok false)
  )
)

;; Property: PnL direction is opposite for shorts
(define-public (test-short-pnl-direction (entry uint) (current uint))
  (if (and (> entry u0) (> current u0)
           (<= entry u100000000000000) (<= current u100000000000000))
    (let (
      (size u100000000)
      (result (calculate-pnl-internal size entry current false))
    )
      (if (< current entry)
        (begin (asserts! (not (get negative result)) (err u5)) (ok true))
        (if (> current entry)
          (begin (asserts! (get negative result) (err u6)) (ok true))
          (begin (asserts! (is-eq (get value result) u0) (err u7)) (ok true))
        )
      )
    )
    (ok false)
  )
)

;; Invariant: OI values in market state should be non-negative
(define-read-only (invariant-oi-non-negative)
  (match (get-market-state u1)
    state (and
      (>= (get oi-long state) u0)
      (>= (get oi-short state) u0))
    true
  )
)

;; Invariant: long PnL and short PnL are symmetric
(define-read-only (invariant-pnl-symmetry)
  (let (
    (size u100000000000)
    (entry u5000000000000)
    (current u5500000000000)
    (long-pnl (calculate-pnl-internal size entry current true))
    (short-pnl (calculate-pnl-internal size entry current false))
  )
    (and
      (is-eq (get value long-pnl) (get value short-pnl))
      (not (is-eq (get negative long-pnl) (get negative short-pnl))))
  )
)

;; Property: PnL magnitude is proportional to size (within 1 unit rounding)
(define-public (test-pnl-proportional-to-size (size uint))
  (if (and (> size u0) (<= size u50000000000000))
    (let (
      (entry u5000000000000)
      (current u5500000000000)
      (pnl-1x (calculate-pnl-internal size entry current true))
      (pnl-2x (calculate-pnl-internal (* size u2) entry current true))
      (expected (* (get value pnl-1x) u2))
      (actual (get value pnl-2x))
      (diff (if (>= actual expected) (- actual expected) (- expected actual)))
    )
      ;; Allow 1 unit rounding from integer division truncation
      (asserts! (<= diff u1) (err u8))
      (asserts! (is-eq (get negative pnl-2x) (get negative pnl-1x)) (err u9))
      (ok true)
    )
    (ok false)
  )
)
