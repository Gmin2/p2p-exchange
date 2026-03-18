;; mock-oracle: Test double for oracle price feeds
;; Used in unit tests and Rendezvous fuzzing to provide controllable prices

(define-constant DEPLOYER tx-sender)

(define-data-var btc-price uint u5000000000000) ;; $50,000.00 in 8-dec
(define-data-var stx-price uint u100000000)      ;; $1.00 in 8-dec
(define-data-var price-timestamp uint u0)
(define-data-var price-confidence uint u50000000) ;; $0.50 confidence
(define-data-var price-valid bool true)

;; Admin: set prices for testing
(define-public (set-btc-price (new-price uint))
  (begin
    (asserts! (is-eq tx-sender DEPLOYER) (err u1000))
    (var-set btc-price new-price)
    (ok (var-set price-timestamp stacks-block-height))
  )
)

(define-public (set-stx-price (new-price uint))
  (begin
    (asserts! (is-eq tx-sender DEPLOYER) (err u1000))
    (var-set stx-price new-price)
    (ok (var-set price-timestamp stacks-block-height))
  )
)

(define-public (set-price-valid (valid bool))
  (begin
    (asserts! (is-eq tx-sender DEPLOYER) (err u1000))
    (ok (var-set price-valid valid))
  )
)

(define-public (set-confidence (new-conf uint))
  (begin
    (asserts! (is-eq tx-sender DEPLOYER) (err u1000))
    (ok (var-set price-confidence new-conf))
  )
)

;; Matches perp-oracle interface
(define-read-only (get-btc-price)
  (if (var-get price-valid)
    (ok { price: (var-get btc-price), timestamp: (var-get price-timestamp), confidence: (var-get price-confidence) })
    (err u2003)
  )
)

(define-read-only (get-stx-price)
  (if (var-get price-valid)
    (ok { price: (var-get stx-price), timestamp: (var-get price-timestamp), confidence: (var-get price-confidence) })
    (err u2003)
  )
)

;; Unified get-price for market-id
(define-read-only (get-price (market-id uint))
  (if (is-eq market-id u1)
    (get-btc-price)
    (if (is-eq market-id u2)
      (get-stx-price)
      (err u2004)
    )
  )
)
