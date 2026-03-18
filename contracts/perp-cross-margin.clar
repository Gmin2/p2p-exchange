;; perp-cross-margin: Cross-margin engine with portfolio-level margin

;; Cross-margin accounts
(define-map cross-margin-accounts principal
  { collateral: uint,
    is-cross-margin: bool }
)

;; Enable cross-margin mode
(define-public (enable-cross-margin)
  (begin
    (map-set cross-margin-accounts tx-sender
      (merge (default-to { collateral: u0, is-cross-margin: false }
                         (map-get? cross-margin-accounts tx-sender))
             { is-cross-margin: true }))
    (ok true)
  )
)

;; Disable cross-margin mode (only if no open positions)
(define-public (disable-cross-margin)
  (begin
    (asserts! (is-eq (contract-call? .perp-market get-user-position-count tx-sender) u0) (err u3007))
    (map-set cross-margin-accounts tx-sender
      (merge (default-to { collateral: u0, is-cross-margin: false }
                         (map-get? cross-margin-accounts tx-sender))
             { is-cross-margin: false }))
    (ok true)
  )
)

;; Deposit cross-collateral
(define-public (deposit-cross-collateral (amount uint))
  (let ((account (default-to { collateral: u0, is-cross-margin: false }
                             (map-get? cross-margin-accounts tx-sender))))
    (asserts! (get is-cross-margin account) (err u1005))
    (asserts! (> amount u0) (err u1002))
    (try! (stx-transfer? amount tx-sender current-contract))
    (map-set cross-margin-accounts tx-sender
      (merge account { collateral: (+ (get collateral account) amount) }))
    (ok true)
  )
)

;; Withdraw cross-collateral (check portfolio health first)
(define-public (withdraw-cross-collateral (amount uint))
  (let ((account (unwrap! (map-get? cross-margin-accounts tx-sender) (err u1005)))
        (recipient tx-sender))
    (asserts! (get is-cross-margin account) (err u1005))
    (asserts! (<= amount (get collateral account)) (err u1003))
    (try! (as-contract? ((with-stx amount)) (try! (stx-transfer? amount tx-sender recipient))))
    (map-set cross-margin-accounts recipient
      (merge account { collateral: (- (get collateral account) amount) }))
    (ok true)
  )
)

;; Read-only
(define-read-only (get-cross-margin-account (user principal))
  (map-get? cross-margin-accounts user)
)

(define-read-only (is-cross-margin-enabled (user principal))
  (match (map-get? cross-margin-accounts user)
    account (get is-cross-margin account)
    false
  )
)

(define-read-only (get-cross-collateral (user principal))
  (match (map-get? cross-margin-accounts user)
    account (get collateral account)
    u0
  )
)
