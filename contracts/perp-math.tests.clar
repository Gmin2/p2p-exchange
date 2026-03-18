;; Rendezvous property-based tests for perp-math

;; Property: fp-mul then fp-div should approximate identity (within rounding)
;; fp-div(fp-mul(a, b), b) ~= a for b > 0
;; Only valid for values >= SCALE (1.0 in 8-dec) to avoid sub-precision truncation
(define-public (test-mul-div-roundtrip (a uint) (b uint))
  (if (and (>= b u100000000) (>= a u100000000)
           (<= a u100000000000000) (<= b u100000000000000))
    (let (
      (product (fp-mul a b))
      (result (unwrap! (fp-div product b) (err u1)))
      (diff (if (>= result a) (- result a) (- a result)))
    )
      ;; Allow rounding error of 1 unit
      (asserts! (<= diff u1) (err u2))
      (ok true)
    )
    (ok false) ;; Discard out-of-range inputs
  )
)

;; Property: fp-mul is commutative: fp-mul(a, b) = fp-mul(b, a)
(define-public (test-mul-commutative (a uint) (b uint))
  (if (and (<= a u100000000000000) (<= b u100000000000000))
    (begin
      (asserts! (is-eq (fp-mul a b) (fp-mul b a)) (err u3))
      (ok true)
    )
    (ok false)
  )
)

;; Property: signed-sub always returns the correct absolute difference
(define-public (test-signed-sub-abs (a uint) (b uint))
  (let (
    (result (signed-sub a b))
    (expected-value (if (>= a b) (- a b) (- b a)))
    (expected-negative (< a b))
  )
    (asserts! (is-eq (get value result) expected-value) (err u4))
    (asserts! (is-eq (get negative result) expected-negative) (err u5))
    (ok true)
  )
)

;; Property: min-uint always <= both inputs
(define-public (test-min-uint (a uint) (b uint))
  (let ((m (min-uint a b)))
    (asserts! (<= m a) (err u6))
    (asserts! (<= m b) (err u7))
    (ok true)
  )
)

;; Property: max-uint always >= both inputs
(define-public (test-max-uint (a uint) (b uint))
  (let ((m (max-uint a b)))
    (asserts! (>= m a) (err u8))
    (asserts! (>= m b) (err u9))
    (ok true)
  )
)
