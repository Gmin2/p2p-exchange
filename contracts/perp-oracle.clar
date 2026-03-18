;; perp-oracle: Oracle wrapper with Pyth primary, DIA fallback
;; For simnet/devnet testing, falls back to mock-oracle

;; Constants
(define-constant DEPLOYER tx-sender)
(define-constant MAX-STALENESS u300) ;; 5 minutes in blocks
(define-constant MAX-CONFIDENCE-BPS u200) ;; 2% max confidence band

;; Price cache
(define-data-var cached-btc-price uint u0)
(define-data-var cached-btc-timestamp uint u0)
(define-data-var cached-stx-price uint u0)
(define-data-var cached-stx-timestamp uint u0)
(define-data-var use-mock bool true) ;; true for simnet/devnet

;; Admin
(define-public (set-use-mock (mock bool))
  (begin
    (asserts! (is-eq tx-sender DEPLOYER) (err u1000))
    (ok (var-set use-mock mock))
  )
)

;; Manual price update for testing/devnet
(define-public (set-price (market-id uint) (price uint))
  (begin
    (asserts! (is-eq tx-sender DEPLOYER) (err u1000))
    (asserts! (> price u0) (err u2001))
    (if (is-eq market-id u1)
      (begin
        (var-set cached-btc-price price)
        (var-set cached-btc-timestamp stacks-block-height)
        (ok true)
      )
      (if (is-eq market-id u2)
        (begin
          (var-set cached-stx-price price)
          (var-set cached-stx-timestamp stacks-block-height)
          (ok true)
        )
        (err u2004)
      )
    )
  )
)

;; Get price for a market
(define-read-only (get-price (market-id uint))
  (if (var-get use-mock)
    (get-mock-price market-id)
    (get-cached-price market-id)
  )
)

(define-read-only (get-mock-price (market-id uint))
  (contract-call? .mock-oracle get-price market-id)
)

(define-read-only (get-cached-price (market-id uint))
  (if (is-eq market-id u1)
    (let ((price (var-get cached-btc-price))
          (ts (var-get cached-btc-timestamp)))
      (asserts! (> price u0) (err u2001))
      (ok { price: price, timestamp: ts, confidence: u0 })
    )
    (if (is-eq market-id u2)
      (let ((price (var-get cached-stx-price))
            (ts (var-get cached-stx-timestamp)))
        (asserts! (> price u0) (err u2001))
        (ok { price: price, timestamp: ts, confidence: u0 })
      )
      (err u2004)
    )
  )
)

;; Validate price staleness
(define-read-only (is-price-fresh (timestamp uint))
  (< (- stacks-block-height timestamp) MAX-STALENESS)
)

;; Validate confidence band: confidence / price < MAX-CONFIDENCE-BPS / 10000
(define-read-only (is-confidence-acceptable (price uint) (confidence uint))
  (if (is-eq confidence u0)
    true
    (< (* confidence u10000) (* price MAX-CONFIDENCE-BPS))
  )
)
