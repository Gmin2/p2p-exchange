# PerpStacks

![alt text](frontend/public/cover.png)

Decentralized perpetual futures exchange on Stacks. Trade BTC with up to 50x leverage using oracle-based execution, settled on Bitcoin. The entire system runs on **sBTC** -- traders deposit sBTC as collateral, the vault holds sBTC, PnL settles in sBTC. You never leave Bitcoin.

## What is this

A peer-to-pool perpetual futures protocol built natively on the Bitcoin ecosystem:
- **Traders** deposit sBTC as collateral, open long/short positions with up to 50x leverage at Pyth oracle prices
- **LPs** deposit sBTC into the vault, earn 70% of all trading fees (the vault is counterparty to every trade)
- **Keepers** liquidate underwater positions and earn 1% of collateral as reward

Oracle-based execution (GMX/Jupiter model) -- zero slippage, zero price impact. All collateral and settlements in sBTC with USDCx support for stablecoin margin.

## Architecture

12 Clarity 4 smart contracts:

```
perp-math           Fixed-point arithmetic (8-decimal scale)
perp-oracle         Pyth primary, DIA fallback, staleness checks
perp-vault-token    SIP-010 LP token (pLP)
perp-vault          GMX-style LP vault (deposit, withdraw, reserves)
perp-market         Core trading engine (open, close, PnL, OI tracking)
perp-fee-manager    Fee tiers (open 0.1%, close 0.1%, borrow, liquidation)
perp-funding        OI-skew based funding rates
perp-liquidation    Keeper incentives (1% reward, 5% to insurance)
perp-insurance      Bad debt coverage fund
perp-cross-margin   Portfolio-level margin management
```

Built with Clarity 4 features: `as-contract?` with asset allowances, `current-contract` keyword.

## Quick Start

```bash
# Install
pnpm install

# Check contracts
clarinet check

# Run tests (64 unit + 6 integration)
pnpm run test

# Run fuzz tests
npx rv . perp-math test --runs=300

# Start devnet
clarinet devnet start --from-genesis

# Start frontend (in another terminal)
cd frontend && pnpm install && pnpm run dev
```

Open `http://localhost:5173`, pick a devnet wallet, and start trading.

## Testing

| Type | Count | Tool |
|------|-------|------|
| Unit tests | 58 | Vitest + Clarinet SDK |
| Integration tests | 6 | Vitest (full lifecycle) |
| Fuzz suites | 7 (2,100 runs) | Rendezvous |

Fuzz testing caught 3 bugs: precision truncation, division-by-zero on withdraw, arithmetic underflow in payouts.

## Tech Stack

- **Contracts**: Clarity 4 (SIP-033), SIP-010 tokens
- **Testing**: Clarinet SDK, Vitest, Rendezvous fuzzer
- **Frontend**: React 19, Vite, Tailwind, Framer Motion, Liveline charts
- **Wallet**: @stacks/connect + devnet wallet selector
- **Oracle**: Pyth Network (mock on devnet)

## Project Structure

```
perp-exchange/
  contracts/           12 Clarity contracts + 7 Rendezvous test files
  tests/               Unit tests + integration tests
  frontend/            React trading UI
  settings/            Devnet/Testnet/Mainnet configs
  deployments/         Deployment plans
  Clarinet.toml        Project manifest
```
