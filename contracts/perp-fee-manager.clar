;; perp-fee-manager: Fee configuration and calculation

(define-constant DEPLOYER tx-sender)
(define-constant BPS-SCALE u10000)

;; Fee rates in basis points
(define-data-var open-fee-bps uint u10)          ;; 0.1%
(define-data-var close-fee-bps uint u10)         ;; 0.1%
(define-data-var liquidation-fee-bps uint u500)  ;; 5%
(define-data-var borrow-fee-per-block-bps uint u1) ;; 0.01% per block
(define-data-var protocol-fee-share-bps uint u3000) ;; 30% to protocol, 70% to LPs

;; Admin setters
(define-public (set-open-fee (bps uint))
  (begin
    (asserts! (is-eq tx-sender DEPLOYER) (err u1000))
    (asserts! (<= bps u1000) (err u1002)) ;; max 10%
    (var-set open-fee-bps bps)
    (ok true)
  )
)

(define-public (set-close-fee (bps uint))
  (begin
    (asserts! (is-eq tx-sender DEPLOYER) (err u1000))
    (asserts! (<= bps u1000) (err u1002))
    (var-set close-fee-bps bps)
    (ok true)
  )
)

(define-public (set-liquidation-fee (bps uint))
  (begin
    (asserts! (is-eq tx-sender DEPLOYER) (err u1000))
    (asserts! (<= bps u2000) (err u1002)) ;; max 20%
    (var-set liquidation-fee-bps bps)
    (ok true)
  )
)

(define-public (set-borrow-fee (bps uint))
  (begin
    (asserts! (is-eq tx-sender DEPLOYER) (err u1000))
    (asserts! (<= bps u100) (err u1002)) ;; max 1% per block
    (var-set borrow-fee-per-block-bps bps)
    (ok true)
  )
)

(define-public (set-protocol-fee-share (bps uint))
  (begin
    (asserts! (is-eq tx-sender DEPLOYER) (err u1000))
    (asserts! (<= bps BPS-SCALE) (err u1002))
    (var-set protocol-fee-share-bps bps)
    (ok true)
  )
)

;; Fee calculations
(define-read-only (calculate-open-fee (notional uint))
  (/ (* notional (var-get open-fee-bps)) BPS-SCALE)
)

(define-read-only (calculate-close-fee (notional uint))
  (/ (* notional (var-get close-fee-bps)) BPS-SCALE)
)

(define-read-only (calculate-liquidation-fee (collateral uint))
  (/ (* collateral (var-get liquidation-fee-bps)) BPS-SCALE)
)

(define-read-only (calculate-borrow-fee (notional uint) (blocks-held uint))
  (/ (* (* notional (var-get borrow-fee-per-block-bps)) blocks-held) BPS-SCALE)
)

;; Split fee between protocol and LPs
(define-read-only (split-fee (total uint))
  (let ((protocol-share (/ (* total (var-get protocol-fee-share-bps)) BPS-SCALE))
        (lp-share (- total (/ (* total (var-get protocol-fee-share-bps)) BPS-SCALE))))
    { protocol: protocol-share, lp: lp-share }
  )
)

;; Getters
(define-read-only (get-open-fee-bps) (var-get open-fee-bps))
(define-read-only (get-close-fee-bps) (var-get close-fee-bps))
(define-read-only (get-liquidation-fee-bps) (var-get liquidation-fee-bps))
(define-read-only (get-borrow-fee-per-block-bps) (var-get borrow-fee-per-block-bps))
(define-read-only (get-protocol-fee-share-bps) (var-get protocol-fee-share-bps))
