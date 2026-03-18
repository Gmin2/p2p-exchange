;; Rendezvous property tests for perp-fee-manager
;; Functions called directly (not via contract-call?) since rv concatenates
;; this file with the contract source.

;; Property: open fee is monotonic -- bigger notional = bigger or equal fee
(define-public (test-open-fee-monotonic (a uint) (b uint))
  (if (and (> a u0) (> b u0) (<= a u100000000000000) (<= b u100000000000000))
    (let (
      (fee-a (calculate-open-fee a))
      (fee-b (calculate-open-fee b))
    )
      (if (>= a b)
        (begin (asserts! (>= fee-a fee-b) (err u1)) (ok true))
        (begin (asserts! (<= fee-a fee-b) (err u2)) (ok true))
      )
    )
    (ok false)
  )
)

;; Property: close fee is monotonic
(define-public (test-close-fee-monotonic (a uint) (b uint))
  (if (and (> a u0) (> b u0) (<= a u100000000000000) (<= b u100000000000000))
    (let (
      (fee-a (calculate-close-fee a))
      (fee-b (calculate-close-fee b))
    )
      (if (>= a b)
        (begin (asserts! (>= fee-a fee-b) (err u3)) (ok true))
        (begin (asserts! (<= fee-a fee-b) (err u4)) (ok true))
      )
    )
    (ok false)
  )
)

;; Property: liquidation fee is monotonic
(define-public (test-liquidation-fee-monotonic (a uint) (b uint))
  (if (and (> a u0) (> b u0) (<= a u100000000000000) (<= b u100000000000000))
    (let (
      (fee-a (calculate-liquidation-fee a))
      (fee-b (calculate-liquidation-fee b))
    )
      (if (>= a b)
        (begin (asserts! (>= fee-a fee-b) (err u5)) (ok true))
        (begin (asserts! (<= fee-a fee-b) (err u6)) (ok true))
      )
    )
    (ok false)
  )
)

;; Property: split-fee protocol + lp = total (no value lost or created)
(define-public (test-split-fee-conservation (total uint))
  (if (and (> total u0) (<= total u100000000000000))
    (let (
      (s (split-fee total))
      (protocol-amt (get protocol s))
      (lp-amt (get lp s))
      (sum (+ protocol-amt lp-amt))
      (diff (if (>= sum total) (- sum total) (- total sum)))
    )
      ;; protocol + lp should equal total (may differ by 1 due to rounding)
      (asserts! (<= diff u1) (err u7))
      (ok true)
    )
    (ok false)
  )
)

;; Property: borrow fee increases with blocks held
(define-public (test-borrow-fee-increases-with-time (blocks-a uint) (blocks-b uint))
  (if (and (> blocks-a u0) (> blocks-b u0)
           (<= blocks-a u100000) (<= blocks-b u100000))
    (let (
      (notional u100000000000) ;; fixed $1000 notional
      (fee-a (calculate-borrow-fee notional blocks-a))
      (fee-b (calculate-borrow-fee notional blocks-b))
    )
      (if (>= blocks-a blocks-b)
        (begin (asserts! (>= fee-a fee-b) (err u8)) (ok true))
        (begin (asserts! (<= fee-a fee-b) (err u9)) (ok true))
      )
    )
    (ok false)
  )
)
