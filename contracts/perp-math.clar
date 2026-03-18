;; perp-math: Fixed-point arithmetic library (8-decimal scale)

;; Constants
(define-constant SCALE u100000000)
(define-constant HALF-SCALE u50000000)
(define-constant BPS-SCALE u10000)
(define-constant MAX-UINT u340282366920938463463374607431768211455)

;; Fixed-point multiply with rounding: (a * b + HALF-SCALE) / SCALE
(define-read-only (fp-mul (a uint) (b uint))
  (/ (+ (* a b) HALF-SCALE) SCALE)
)

;; Fixed-point multiply floor (no rounding): (a * b) / SCALE
(define-read-only (fp-mul-down (a uint) (b uint))
  (/ (* a b) SCALE)
)

;; Fixed-point divide with rounding: (a * SCALE + b/2) / b
(define-read-only (fp-div (a uint) (b uint))
  (begin
    (asserts! (> b u0) (err u0))
    (ok (/ (+ (* a SCALE) (/ b u2)) b))
  )
)

;; Apply basis points: (value * bps) / BPS-SCALE
(define-read-only (fp-to-bps (value uint) (bps uint))
  (/ (* value bps) BPS-SCALE)
)

;; Minimum of two uints
(define-read-only (min-uint (a uint) (b uint))
  (if (<= a b) a b)
)

;; Maximum of two uints
(define-read-only (max-uint (a uint) (b uint))
  (if (>= a b) a b)
)

;; Absolute difference
(define-read-only (abs-diff (a uint) (b uint))
  (if (>= a b) (- a b) (- b a))
)

;; Signed subtraction returning {value, negative} for PnL calculations
(define-read-only (signed-sub (a uint) (b uint))
  (if (>= a b)
    { value: (- a b), negative: false }
    { value: (- b a), negative: true }
  )
)

;; Check if multiplication is safe (won't overflow uint128)
(define-read-only (is-overflow-safe-mul (a uint) (b uint))
  (if (is-eq a u0)
    true
    (<= b (/ MAX-UINT a))
  )
)

;; Safe multiply that returns (ok result) or (err u0) on overflow
(define-read-only (safe-fp-mul (a uint) (b uint))
  (begin
    (asserts! (is-overflow-safe-mul a b) (err u0))
    (ok (/ (+ (* a b) HALF-SCALE) SCALE))
  )
)
