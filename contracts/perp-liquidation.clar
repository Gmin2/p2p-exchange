;; perp-liquidation: Liquidation engine with keeper incentives

(define-constant SCALE u100000000)
(define-constant BPS-SCALE u10000)
(define-constant MAINTENANCE-MARGIN-BPS u100) ;; 1%
(define-constant LIQUIDATION-PENALTY-BPS u500) ;; 5%
(define-constant KEEPER-REWARD-BPS u100) ;; 1% of collateral to keeper

;; Liquidate an underwater position
(define-public (liquidate (position-id uint))
  (let (
    (pos (unwrap! (contract-call? .perp-market get-position position-id) (err u3004)))
    (price-data (unwrap! (contract-call? .perp-oracle get-price (get market-id pos)) (err u2003)))
    (price (get price price-data))
    (is-liq (unwrap! (contract-call? .perp-market is-liquidatable position-id price) (err u3004)))
    (collateral (get collateral-amount pos))
    (keeper-reward (/ (* collateral KEEPER-REWARD-BPS) BPS-SCALE))
    (liquidation-penalty (/ (* collateral LIQUIDATION-PENALTY-BPS) BPS-SCALE))
    (reserve-amount (/ (* (get size pos) SCALE) (get entry-price pos)))
  )
    ;; Must be liquidatable
    (asserts! is-liq (err u3003))

    ;; Release reserves
    (try! (contract-call? .perp-vault decrease-reserves reserve-amount))

    ;; Pay keeper reward from vault
    (if (> keeper-reward u0)
      (try! (contract-call? .perp-vault pay-trader tx-sender keeper-reward))
      true
    )

    ;; Send liquidation penalty to insurance fund
    (if (> liquidation-penalty u0)
      (try! (contract-call? .perp-insurance receive-liquidation-penalty liquidation-penalty))
      true
    )

    ;; Force close the position (updates OI, deletes position)
    (try! (contract-call? .perp-market force-close-position position-id))

    (ok { liquidated-size: (get size pos),
          keeper-reward: keeper-reward,
          penalty: liquidation-penalty,
          position-owner: (get owner pos) })
  )
)

;; Read-only: check liquidation status
(define-read-only (check-liquidatable (position-id uint))
  (match (contract-call? .perp-market get-position position-id)
    pos (let (
          (price-data (unwrap! (contract-call? .perp-oracle get-price (get market-id pos)) (err u2003)))
          (price (get price price-data))
          (margin-ratio (unwrap! (contract-call? .perp-market get-margin-ratio position-id price) (err u3004)))
          (maintenance-margin (/ (* SCALE MAINTENANCE-MARGIN-BPS) BPS-SCALE))
        )
        (ok { is-liquidatable: (< margin-ratio maintenance-margin),
              margin-ratio: margin-ratio,
              maintenance-margin: maintenance-margin })
    )
    (err u3004)
  )
)

;; Estimate keeper reward for a position
(define-read-only (estimate-keeper-reward (position-id uint))
  (match (contract-call? .perp-market get-position position-id)
    pos (ok (/ (* (get collateral-amount pos) KEEPER-REWARD-BPS) BPS-SCALE))
    (err u3004)
  )
)
