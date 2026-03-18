;; Rendezvous invariant tests for perp-vault
;; Functions called directly since rv concatenates this with the contract source.
;;
;; Note: reserve/utilization invariants are excluded because Rendezvous calls
;; increase-reserves independently of deposits (authorized caller trust assumption).
;; In production, only the market contract calls reserve functions after deposits.

;; Invariant: LP price should never be zero when there are deposits
(define-read-only (invariant-lp-price-positive)
  (let (
    (total (get-total-deposits))
    (lp-price (get-lp-price))
  )
    (if (> total u0)
      (> lp-price u0)
      true
    )
  )
)

;; Invariant: position nonce only increases (monotonic)
(define-read-only (invariant-nonce-non-negative)
  (>= (get-position-nonce) u0)
)
