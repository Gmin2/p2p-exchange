;; perp-insurance: Insurance fund for covering bad debt

(define-constant DEPLOYER tx-sender)
(define-constant ADL-THRESHOLD u1000000000) ;; $10 in 8-dec

;; Fund balance tracking
(define-data-var fund-balance uint u0)

;; Authorization
(define-map authorized-contracts principal bool)

(define-public (set-authorized-contract (contract-addr principal) (authorized bool))
  (begin
    (asserts! (is-eq tx-sender DEPLOYER) (err u1000))
    (ok (map-set authorized-contracts contract-addr authorized))
  )
)

(define-private (is-authorized)
  (default-to false (map-get? authorized-contracts contract-caller))
)

;; Receive liquidation penalty (from liquidation engine)
(define-public (receive-liquidation-penalty (amount uint))
  (begin
    (asserts! (is-authorized) (err u1000))
    (asserts! (> amount u0) (err u1002))
    (ok (var-set fund-balance (+ (var-get fund-balance) amount)))
  )
)

;; Cover bad debt (when a position's loss exceeds collateral)
(define-public (cover-bad-debt (amount uint) (recipient principal))
  (begin
    (asserts! (is-authorized) (err u1000))
    (asserts! (<= amount (var-get fund-balance)) (err u5000))
    (var-set fund-balance (- (var-get fund-balance) amount))
    (try! (contract-call? .perp-vault pay-trader recipient amount))
    (ok true)
  )
)

;; Public donation to insurance fund
(define-public (donate (amount uint))
  (begin
    (asserts! (> amount u0) (err u1002))
    (try! (stx-transfer? amount tx-sender current-contract))
    (ok (var-set fund-balance (+ (var-get fund-balance) amount)))
  )
)

;; Read-only
(define-read-only (get-fund-balance)
  (var-get fund-balance)
)

(define-read-only (is-below-threshold)
  (< (var-get fund-balance) ADL-THRESHOLD)
)

(define-read-only (get-adl-threshold)
  ADL-THRESHOLD
)
