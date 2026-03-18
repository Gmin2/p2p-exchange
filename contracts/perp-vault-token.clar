;; perp-vault-token: SIP-010 LP token for the perpetual futures vault

(define-constant DEPLOYER tx-sender)
(define-constant ERR-NOT-AUTHORIZED (err u1000))

(define-fungible-token perp-lp-token)

(define-constant TOKEN-URI none)

;; Only the vault contract can mint/burn
(define-map authorized-minters principal bool)

;; Initialize: authorize the vault contract
(define-public (set-authorized-minter (minter principal) (authorized bool))
  (begin
    (asserts! (is-eq tx-sender DEPLOYER) ERR-NOT-AUTHORIZED)
    (ok (map-set authorized-minters minter authorized))
  )
)

(define-private (is-authorized-minter)
  (default-to false (map-get? authorized-minters contract-caller))
)

;; Mint - only authorized minters
;; check-checker: amount/recipient unchecked data warnings are inherent to
;; SIP-010 ft-mint? -- the runtime validates these (balance overflow, etc.)
(define-public (mint (amount uint) (recipient principal))
  (begin
    (asserts! (is-authorized-minter) ERR-NOT-AUTHORIZED)
    (ft-mint? perp-lp-token amount recipient)
  )
)

;; Burn - only authorized minters
;; check-checker: amount/owner unchecked data warnings are inherent to
;; SIP-010 ft-burn? -- the runtime validates these (sufficient balance, etc.)
(define-public (burn (amount uint) (owner principal))
  (begin
    (asserts! (is-authorized-minter) ERR-NOT-AUTHORIZED)
    (ft-burn? perp-lp-token amount owner)
  )
)

;; SIP-010 interface
;; check-checker: amount/recipient unchecked data warnings are inherent to
;; SIP-010 ft-transfer? -- the runtime validates these (balance, same-sender, etc.)
(define-public (transfer (amount uint) (sender principal) (recipient principal) (memo (optional (buff 34))))
  (begin
    (asserts! (is-eq tx-sender sender) ERR-NOT-AUTHORIZED)
    (try! (ft-transfer? perp-lp-token amount sender recipient))
    (match memo to-print (print to-print) 0x)
    (ok true)
  )
)

(define-read-only (get-name)
  (ok "Perp LP Token")
)

(define-read-only (get-symbol)
  (ok "pLP")
)

(define-read-only (get-decimals)
  (ok u8)
)

(define-read-only (get-balance (who principal))
  (ok (ft-get-balance perp-lp-token who))
)

(define-read-only (get-total-supply)
  (ok (ft-get-supply perp-lp-token))
)

(define-read-only (get-token-uri)
  (ok TOKEN-URI)
)
