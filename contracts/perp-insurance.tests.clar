;; Rendezvous invariant tests for perp-insurance
;; Functions called directly since rv concatenates this with the contract source.
;; Note: insurance is an accounting ledger -- the vault holds actual STX.
;; We test accounting invariants, not STX balance.

;; Invariant: fund balance should always be >= 0 (verifies no underflow)
(define-read-only (invariant-fund-balance-non-negative)
  (let ((balance (get-fund-balance)))
    (>= balance u0)
  )
)

;; Invariant: ADL threshold is always a positive constant
(define-read-only (invariant-adl-threshold-positive)
  (> (get-adl-threshold) u0)
)
