;; perp-errors: Centralized error codes for the perpetual futures exchange
;; Contracts use the raw error codes (u1000, u3004, etc.) directly.
;; This contract serves as documentation and a single source of truth for error ranges.
;; Auth/system: u1000-u1099 | Oracle: u2000-u2099 | Market: u3000-u3099
;; Vault: u4000-u4099 | Insurance: u5000-u5099 | Funding: u6000-u6099

(define-read-only (get-error-name (code uint))
  (if (<= code u1099) "auth/system"
  (if (<= code u2099) "oracle"
  (if (<= code u3099) "market"
  (if (<= code u4099) "vault"
  (if (<= code u5099) "insurance"
  (if (<= code u6099) "funding"
  "unknown"))))))
)
