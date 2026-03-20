# Perpetual Futures Exchange on Bitcoin

## Slide 1: Title

**[Product Name]**
Perpetual Futures on Bitcoin

Decentralized 50x leverage trading, built on Stacks L2, settled on Bitcoin.

Team: [Your Name]

## Slide 2: The Problem

Bitcoin has $1.7T in market cap but almost zero native DeFi derivatives.

- Perpetual futures are the #1 DeFi primitive by volume ($100B+ daily across chains)
- dYdX is on Cosmos, GMX on Arbitrum, Jupiter on Solana
- **Nothing exists on Bitcoin or Stacks**
- Bitcoin holders have to bridge out to trade leverage -- losing Bitcoin settlement guarantees

The biggest missing DeFi primitive on the Bitcoin ecosystem.

## Slide 3: The Solution

A decentralized perpetual futures exchange built natively on Stacks.

- **Trade BTC** with up to 50x leverage
- **Oracle execution** at real-time Pyth prices (zero slippage, zero price impact)
- **sBTC as collateral** -- stay in the Bitcoin ecosystem
- **Earn yield** by providing liquidity to the vault
- **Earn rewards** by liquidating underwater positions

Three roles, one protocol:

| Role | What you do | What you earn |
|------|------------|---------------|
| Trader | Open long/short positions | PnL from price movements |
| LP | Deposit to vault | 70% of all trading fees |
| Keeper | Liquidate risky positions | 1% of liquidated collateral |

## Slide 4: How It Works

```
                    Pyth Oracle
                        |
                    [get-price]
                        |
  Trader --[collateral]--> Market Engine --[reserve]--> LP Vault <--[deposit]-- LP
    |                       |                              |
    |                  [open/close]                    [pay/receive]
    |                       |                              |
    +---[PnL settled]-------+                         [mint/burn pLP]
                            |
                       [force-close]
                            |
  Keeper --[liquidate]--> Liquidation --> Insurance Fund
                            |
                       [keeper reward]
```

1. **Trader** deposits 100 STX collateral, picks 5x leverage, goes Long
2. **Market** fetches BTC price from oracle, creates position, locks vault reserves
3. **Price moves** -- PnL calculated as: `size * (current - entry) / entry`
4. **Trader closes** -- vault pays profit (or keeps loss)
5. **If margin < 1%** -- Keeper liquidates, earns 1% reward, 5% goes to insurance

## Slide 5: Architecture

12 Clarity 4 smart contracts, dependency-ordered deployment:

```
perp-math (fixed-point arithmetic)
perp-oracle (Pyth primary, DIA fallback)
perp-vault-token (SIP-010 LP token)
perp-fee-manager (fee calculation)
perp-vault (GMX-style LP vault)
perp-market (core trading engine)
perp-funding (OI-skew funding rates)
perp-liquidation (keeper incentives)
perp-insurance (bad debt coverage)
perp-cross-margin (portfolio margin)
```

Key design decisions:
- **Oracle-based execution** (not vAMM) -- Clarity's uint128 makes vAMM x*y=k math overflow-prone. Perp Protocol v1 abandoned vAMM for the same reason.
- **8-decimal fixed-point** math throughout (SCALE = 1e8) -- matches sBTC decimals and Pyth exponents
- **Clarity 4 features**: `as-contract?` with asset allowances, `current-contract` keyword

## Slide 6: Why Stacks / Why This Design

**Why Stacks:**
- Bitcoin-settled -- transactions finalize on Bitcoin L1
- sBTC gives native BTC access as collateral
- Clarity is decidable -- no reentrancy attacks, no runtime surprises
- Growing DeFi ecosystem needs its core derivative primitive

**Why oracle-based (not vAMM):**

| Aspect | vAMM (Perp v1) | Oracle-based (ours) |
|--------|----------------|---------------------|
| Price source | x*y=k curve | Pyth oracle |
| Slippage | High on large trades | Zero up to OI cap |
| Math complexity | Overflow-prone in uint128 | Simple fixed-point |
| Implementation | Abandoned by Perp Protocol | Used by GMX ($200B+ vol), Jupiter |

## Slide 7: Tech Stack

| Layer | Technology |
|-------|-----------|
| Smart Contracts | 12 Clarity 4 contracts |
| Testing | 64 Vitest unit tests + 7 Rendezvous fuzz suites |
| Frontend | React 19, Vite, Tailwind, Framer Motion |
| Wallet | @stacks/connect + devnet wallet selector |
| Charts | Liveline (real-time canvas-rendered, 60fps) |
| Oracle | Pyth Network (mock oracle on devnet) |
| Blockchain SDK | @stacks/transactions, @stacks/network |
| Local Dev | Clarinet devnet with auto-initialization |

## Slide 8: Live Demo

Demo flow:
1. Open the app -- devnet auto-initializes (7 setup transactions)
2. Connect devnet wallet (Wallet 1)
3. Navigate to Trade page
4. Enter 100 STX collateral, 5x leverage, click **Market Long**
5. Watch "Confirming..." -> "Position opened!"
6. Click **View on Explorer** -- show the on-chain transaction
7. Position appears in the table with entry price, size, PnL
8. OI Long updates in the top bar
9. Show Dashboard -- real TVL, position count, vault stats
10. (Optional) Close position -- show PnL settlement

## Slide 9: Testing & Security

**64 unit tests** across 7 test files -- all passing

**7 Rendezvous fuzz suites** -- 2,100+ randomized test runs:
- perp-math: mul/div roundtrip, commutativity, signed arithmetic
- perp-fee-manager: fee monotonicity, split conservation
- perp-market: PnL direction, proportionality, symmetry
- perp-vault: LP price invariants
- perp-funding: rate boundedness
- perp-insurance: balance invariants
- perp-liquidation: healthy position protection

**3 bugs caught by fuzzing:**
1. Sub-precision truncation in fixed-point math (fp-mul of tiny values)
2. Division-by-zero in vault withdraw (LP supply = 0)
3. Arithmetic underflow in pay-trader (reserved > total deposits)

**Integration tests:**
- Full lifecycle: LP deposit -> trade -> close -> LP withdraw with fee profit
- Liquidation: 50x long -> price crash -> keeper liquidates -> reward paid
- Multi-position: long + short simultaneously, symmetric PnL verified

## Slide 10: What's Built

**Smart Contracts (all deployed on devnet):**
- [x] perp-math -- fixed-point arithmetic library
- [x] perp-oracle -- Pyth/DIA oracle wrapper with staleness checks
- [x] perp-vault + perp-vault-token -- GMX-style LP vault with SIP-010 token
- [x] perp-market -- core trading engine (open/close, PnL, OI tracking)
- [x] perp-fee-manager -- configurable fee tiers (open, close, borrow, liquidation)
- [x] perp-funding -- OI-skew based funding rate mechanism
- [x] perp-liquidation -- keeper incentives with partial liquidation
- [x] perp-insurance -- bad debt coverage fund
- [x] perp-cross-margin -- portfolio-level margin management

**Frontend:**
- [x] Trading interface with real contract calls
- [x] Devnet wallet selector (no browser extension needed)
- [x] Real-time position table with close functionality
- [x] Dashboard with on-chain vault stats
- [x] Explorer links for transaction verification
- [x] LocalStorage trade history

**Testing:**
- [x] 64 unit tests
- [x] 7 fuzz suites (2,100 runs)
- [x] 6 integration tests (full lifecycle + liquidation)
- [x] Accounting bug found and fixed via integration tests

## Slide 11: Roadmap

**Phase 1 (Current -- Hackathon)**
- 12 contracts on devnet
- Frontend with real trading
- Comprehensive test suite

**Phase 2 (Next 4 weeks)**
- Testnet deployment
- Real Pyth oracle integration (replace mock)
- sBTC collateral support (currently STX stand-in)
- External security audit

**Phase 3 (2-3 months)**
- Mainnet launch
- USDCx margin support
- More markets: STX-USD, ETH-USD
- Keeper bot SDK + documentation
- Limit orders via off-chain orderbook

**Phase 4 (6 months)**
- Advanced order types (TWAP, iceberg)
- Cross-chain collateral
- Mobile app
- DAO governance for fee parameters

## Slide 12: Thank You

**[Product Name]**
The first perpetual futures exchange on Bitcoin.

- GitHub: [repo link]
- Demo: localhost:5173 (devnet)
- Built with: Stacks, Clarity 4, sBTC

[Your Name / Contact]

---

## Presentation Tips

- **Time allocation**: 1 min problem, 1 min solution, 2 min how it works, 3 min live demo, 1 min testing story, 1 min roadmap
- **Lead with the demo** if possible -- showing a real trade go through on-chain is the strongest proof
- **The fuzz testing story** is a differentiator -- "our own fuzzer caught 3 bugs before any human could"
- **Emphasize "first on Bitcoin"** -- that's the headline judges remember
- **Don't explain Clarity syntax** -- judges care about what it does, not how the code looks
- **Have the devnet running before you present** -- initialization takes 2-3 minutes
