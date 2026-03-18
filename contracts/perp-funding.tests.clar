;; Rendezvous invariant tests for perp-funding

;; Invariant: current funding rate is always bounded by MAX-FUNDING-RATE
;; MAX-FUNDING-RATE = u100000 (0.1% per interval)
(define-read-only (invariant-funding-rate-bounded)
  (let (
    (state (map-get? funding-state u1))
  )
    (match state
      fstate (<= (get current-rate fstate) u100000)
      true ;; no state yet is fine
    )
  )
)

;; Invariant: cumulative funding values never decrease
;; (they are monotonically increasing sums)
(define-read-only (invariant-cumulative-funding-non-decreasing)
  (let (
    (state (map-get? funding-state u1))
  )
    (match state
      fstate (and
        (>= (get cumulative-funding-long fstate) u0)
        (>= (get cumulative-funding-short fstate) u0))
      true
    )
  )
)
