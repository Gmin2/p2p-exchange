# Docs Page - Exact Content Spec

## Page Structure

Sidebar (left, sticky) + Content (right, scrollable)

Sidebar links:
- Overview
- Architecture
- Trade Flow
- Vault Flow
- Liquidation Flow
- Contracts
- Math & Fees
- Risks
- FAQ

## Section 1: Overview

### Heading
"What is [ProductName]?"

### Body text
"[ProductName] is a decentralized perpetual futures exchange built on Stacks,
the Bitcoin L2. Trade BTC with up to 50x leverage using oracle-based execution
at real-time Pyth prices. No orderbook, no slippage up to OI caps, no
counterparty -- the vault is your counterparty."

### Three feature cards (horizontal row)
Card 1:
  Icon: Shield SVG (animated: subtle pulse)
  Title: "Bitcoin-Secured"
  Body: "Settled on Bitcoin via Stacks. Your positions are as secure as Bitcoin itself."

Card 2:
  Icon: Zap SVG (animated: bolt flicker)
  Title: "Oracle Execution"
  Body: "Trades execute at Pyth oracle prices. Zero price impact, zero slippage."

Card 3:
  Icon: Layers SVG (animated: stack slide-in)
  Title: "Clarity Smart Contracts"
  Body: "Written in Clarity 4 -- decidable, no reentrancy, no runtime surprises."

### Comparison table
"Why oracle-based, not vAMM?"

| Aspect | vAMM (Perp v1) | Oracle-based (us) |
|--------|----------------|-------------------|
| Price source | x*y=k curve | Pyth oracle |
| Slippage | High on large trades | Zero up to OI cap |
| Math complexity | Overflow-prone in uint128 | Simple fixed-point |
| Price impact | Yes, proportional to size | None |
| Implementation | Abandoned by Perp Protocol | Used by GMX, Jupiter |

## Section 2: Architecture (xyflow interactive diagram)

### XYFlow Node Definitions

Node 1: "Trader"
  Position: left center
  Style: rounded rectangle, blue border, user icon
  Label: "Trader"
  Sublabel: "Opens/closes positions"

Node 2: "LP"
  Position: left top
  Style: rounded rectangle, purple border, coins icon
  Label: "Liquidity Provider"
  Sublabel: "Deposits collateral, earns fees"

Node 3: "Keeper"
  Position: left bottom
  Style: rounded rectangle, orange border, eye icon
  Label: "Keeper"
  Sublabel: "Liquidates positions, earns rewards"

Node 4: "perp-market"
  Position: center
  Style: large rectangle, green border, CORE badge
  Label: "Trading Engine"
  Sublabel: "perp-market"
  Details on hover: "open-position, close-position, PnL calculation, OI tracking"

Node 5: "perp-vault"
  Position: center right
  Style: large rectangle, purple border
  Label: "LP Vault"
  Sublabel: "perp-vault"
  Details on hover: "deposit, withdraw, pay-trader, receive-from-trader"

Node 6: "perp-oracle"
  Position: top center
  Style: rectangle, yellow border, external badge
  Label: "Oracle"
  Sublabel: "perp-oracle → Pyth / DIA"
  Details on hover: "get-price, staleness check, confidence bands"

Node 7: "perp-vault-token"
  Position: right top
  Style: small rectangle, purple border
  Label: "pLP Token"
  Sublabel: "SIP-010"

Node 8: "perp-fee-manager"
  Position: center bottom-left
  Style: small rectangle, gray border
  Label: "Fee Manager"
  Sublabel: "perp-fee-manager"

Node 9: "perp-funding"
  Position: bottom center-left
  Style: rectangle, teal border
  Label: "Funding Rate"
  Sublabel: "perp-funding"

Node 10: "perp-liquidation"
  Position: bottom center
  Style: rectangle, red border
  Label: "Liquidation"
  Sublabel: "perp-liquidation"

Node 11: "perp-insurance"
  Position: bottom right
  Style: rectangle, orange border
  Label: "Insurance Fund"
  Sublabel: "perp-insurance"

Node 12: "perp-math"
  Position: far right bottom
  Style: small rectangle, gray border, utility badge
  Label: "Math Library"
  Sublabel: "perp-math"

### XYFlow Edge Definitions

Edge: Trader -> perp-market
  Label: "open/close position"
  Animated: true (flowing dots, blue)
  Style: solid, blue

Edge: LP -> perp-vault
  Label: "deposit/withdraw STX"
  Animated: true (flowing dots, purple)
  Style: solid, purple

Edge: Keeper -> perp-liquidation
  Label: "liquidate"
  Animated: true (flowing dots, orange)
  Style: solid, orange

Edge: perp-market -> perp-oracle
  Label: "get-price"
  Animated: false
  Style: dashed, yellow

Edge: perp-market -> perp-vault
  Label: "receive-from-trader / pay-trader"
  Animated: true (flowing dots, green)
  Style: solid, green
  Bidirectional: true

Edge: perp-market -> perp-fee-manager
  Label: "calculate fees"
  Style: dashed, gray

Edge: perp-vault -> perp-vault-token
  Label: "mint / burn pLP"
  Style: solid, purple

Edge: perp-funding -> perp-market
  Label: "update-funding-state"
  Style: dashed, teal

Edge: perp-liquidation -> perp-market
  Label: "force-close-position"
  Style: solid, red

Edge: perp-liquidation -> perp-vault
  Label: "pay keeper reward"
  Style: dashed, orange

Edge: perp-liquidation -> perp-insurance
  Label: "liquidation penalty"
  Style: dashed, orange

Edge: perp-math -> perp-market (dotted, subtle)
  Label: "fp-mul, fp-div"
  Style: dotted, gray, very subtle

### XYFlow Interaction
- Clicking a node highlights all connected edges
- Hovering shows the "Details on hover" tooltip
- Animated edges show data flow direction
- Zoom and pan enabled
- Mini-map in bottom-right corner

## Section 3: Trade Flow (xyflow step-by-step)

### Animated step-through diagram
User clicks [Next Step] to advance through each stage.
Each step highlights the active nodes/edges and dims the rest.

Step 1: "Connect Wallet"
  Active: Trader node
  Text: "Trader connects Leather or Xverse wallet via @stacks/connect."
  SVG animation: wallet icon opens

Step 2: "Select Market & Parameters"
  Active: Trader node, perp-oracle node
  Text: "Choose BTC-USD market. Set collateral ($200), leverage (5x), direction (Long)."
  Edge highlight: perp-market -> perp-oracle (get-price)
  SVG animation: slider moving

Step 3: "Submit Transaction"
  Active: Trader -> perp-market edge (animated flow)
  Text: "open-position called. Collateral transferred from trader to vault
         via receive-from-trader. Position created with entry price from oracle."
  Show: Transaction detail box
    - Collateral: 200,000 STX
    - Size: $1,000,000 (5x)
    - Entry Price: $50,000
    - Open Fee: $1,000 (0.1%)

Step 4: "Position Created"
  Active: perp-market node, perp-vault node
  Text: "Position stored on-chain. OI-long increases by $1M.
         Vault reserves liquidity for potential payout."
  Show: Position card
    - ID: 0
    - Side: LONG
    - Size: $1,000,000
    - Leverage: 5x
    - Margin: $199,000 (after fee)

Step 5: "Price Moves"
  Active: perp-oracle node (pulsing)
  Text: "BTC moves from $50,000 to $55,000 (+10%).
         PnL calculated: size * (current - entry) / entry = +$100,000"
  SVG animation: price line going up
  Show: PnL calculation breakdown
    - Formula: $1,000,000 * ($55,000 - $50,000) / $50,000
    - Result: +$100,000 unrealized profit

Step 6: "Close Position"
  Active: Trader -> perp-market -> perp-vault (reverse flow)
  Text: "close-position called. PnL settled. Close fee deducted.
         Vault pays trader: collateral + profit - fees."
  Show: Settlement breakdown
    - Collateral: $199,000
    - Profit: +$100,000
    - Close Fee: -$1,000
    - Borrow Fee: -$0 (same block)
    - Payout: $298,000
  SVG animation: coins flowing from vault to trader

Step 7: "Done"
  Active: Trader node (green glow)
  Text: "Position closed. $298,000 STX returned to trader's wallet.
         Net profit: $98,000 (after all fees)."

## Section 4: Vault Flow (xyflow step-by-step)

Step 1: "LP Deposits"
  Active: LP -> perp-vault
  Text: "LP deposits 10,000 STX into the vault."
  Show: Deposit details
    - Amount: 10,000 STX
    - LP Price: 1.00 STX
    - pLP Received: 10,000

Step 2: "Vault Receives Collateral"
  Active: perp-vault node (growing)
  Text: "Vault is counterparty to all trades. When traders open positions,
         their collateral flows into the vault. Total deposits increase."
  SVG animation: vault filling up

Step 3: "Traders Trade, Fees Accumulate"
  Active: perp-market -> perp-vault edges (bidirectional flow)
  Text: "Every open and close charges 0.1% fee. Borrow fees accrue per block.
         These fees stay in the vault, increasing LP token value."
  Show: Fee breakdown
    - Open fee: 0.1% of notional
    - Close fee: 0.1% of notional
    - Borrow fee: 0.01% per block
    - Protocol share: 30% (to protocol)
    - LP share: 70% (stays in vault)

Step 4: "LP Token Appreciates"
  Active: perp-vault-token node
  Text: "LP token price = total_deposits / total_supply.
         As fees accumulate, LP price increases above 1.00."
  SVG animation: chart line trending up
  Show: LP price example
    - Before trading: 1.00 STX
    - After $10M volume: ~1.014 STX (+1.4%)

Step 5: "LP Withdraws"
  Active: LP <- perp-vault (reverse flow)
  Text: "After 72-block cooldown (~6 min), LP burns pLP tokens.
         Receives proportional share of vault at current LP price."
  Show: Withdrawal details
    - pLP Burned: 10,000
    - LP Price: 1.014 STX
    - STX Received: 10,140 STX
    - Profit: +140 STX

### Risk callout box (red border)
"LP Risk: The vault is counterparty to ALL trades. If traders are net
profitable, the vault loses money. LP token value can decrease."

## Section 5: Liquidation Flow (xyflow step-by-step)

Step 1: "Position Opens"
  Active: Trader -> perp-market
  Text: "Trader opens 50x leveraged long.
         Collateral: $100, Size: $5,000."

Step 2: "Price Drops"
  Active: perp-oracle (red pulse)
  Text: "BTC drops 1.8%. Position PnL: -$90.
         Margin ratio: ($100 - $90) / $5,000 = 0.2%
         Maintenance margin: 1%. Position is underwater."
  SVG animation: price line crashing, alarm icon

Step 3: "Keeper Detects"
  Active: Keeper node, perp-liquidation node
  Text: "Keeper monitors all positions via is-liquidatable read-only call.
         Detects margin ratio < 1%. Estimates reward: 1% of $100 = $1."

Step 4: "Liquidation Executes"
  Active: Keeper -> perp-liquidation -> perp-market (chain)
  Text: "Keeper calls liquidate(position-id). Transaction:"
  Show: Liquidation breakdown
    - Collateral: $100
    - Keeper Reward: $1 (1%)
    - Liquidation Penalty: $5 (5%) -> insurance fund
    - Remaining: returned to vault
    - Position: deleted

Step 5: "Rewards Distributed"
  Active: perp-liquidation -> Keeper, perp-liquidation -> perp-insurance
  Text: "Keeper receives $1 reward. $5 penalty goes to insurance fund.
         Insurance fund covers bad debt when losses exceed collateral."
  SVG animation: coins splitting to keeper and insurance

## Section 6: Contracts Reference

### Interactive table (clickable rows expand)

| Contract | Purpose | Key Functions | Dependencies |
|----------|---------|---------------|-------------|
| perp-math | Fixed-point arithmetic (8-decimal) | fp-mul, fp-div, signed-sub, abs-diff | none |
| perp-errors | Error code documentation | get-error-name | none |
| mock-oracle | Test price feeds | set-btc-price, get-price | none |
| perp-oracle | Production oracle wrapper | get-price, is-price-fresh | mock-oracle |
| perp-vault-token | SIP-010 LP token (pLP) | mint, burn, transfer | none |
| perp-fee-manager | Fee calculation + config | calculate-open-fee, split-fee | none |
| perp-vault | GMX-style LP vault | deposit, withdraw, pay-trader | perp-vault-token |
| perp-market | Core trading engine | open-position, close-position | perp-oracle, perp-vault, perp-fee-manager |
| perp-funding | OI-skew funding rates | settle-funding, get-current-funding-rate | perp-market |
| perp-liquidation | Liquidation engine | liquidate, check-liquidatable | perp-market, perp-vault, perp-insurance |
| perp-insurance | Bad debt coverage | receive-liquidation-penalty, cover-bad-debt | perp-vault |
| perp-cross-margin | Portfolio margin | enable-cross-margin, deposit-cross-collateral | perp-market |

### Expanded row shows:
- Full function signatures
- Error codes used
- Storage (maps, data-vars)
- Link to source (GitHub)

## Section 7: Math & Fees

### Fixed-Point Arithmetic

Inline animated SVG showing:

"All values use 8-decimal fixed-point (SCALE = 100,000,000)"

Example animation (numbers morphing):
  2.50000000 * 3.00000000 = 7.50000000
  Stored as: 250000000 * 300000000 / 100000000 = 750000000

### PnL Formulas

Box 1: "Long PnL"
  Formula (rendered with nice typography):
  PnL = size * (current_price - entry_price) / entry_price

  Example (animated number fill):
  PnL = $1,000,000 * ($55,000 - $50,000) / $50,000
  PnL = $1,000,000 * $5,000 / $50,000
  PnL = +$100,000

Box 2: "Short PnL"
  Formula:
  PnL = size * (entry_price - current_price) / entry_price

  Example:
  PnL = $1,000,000 * ($50,000 - $45,000) / $50,000
  PnL = +$100,000

### Margin Ratio

Formula:
margin_ratio = (collateral + PnL - fees) / size

Visual: horizontal bar showing margin zones
  [||||||||||||||||||||     ]
  ^100%            ^5%  ^1% ^0%
  Safe              Warn Liq  Bad debt

### Fee Table

| Fee | Rate | When | Example ($1M size) |
|-----|------|------|---------------------|
| Open fee | 0.1% (10 bps) | Opening position | $1,000 |
| Close fee | 0.1% (10 bps) | Closing position | $1,000 |
| Borrow fee | 0.01%/block (1 bps) | Per block held | $100/block |
| Liquidation penalty | 5% (500 bps) | On liquidation | $5,000 of collateral |
| Keeper reward | 1% (100 bps) | On liquidation | $1,000 of collateral |
| Protocol share | 30% of fees | Always | 30% to protocol, 70% to LPs |

### Funding Rate

Formula:
  rate = (OI_long - OI_short) / (OI_long + OI_short) * base_rate

Visual: see-saw SVG animation
  Left side: "Longs" (heavier = pay)
  Right side: "Shorts" (lighter = receive)
  Tilts based on OI imbalance

Text:
"Settled every 720 blocks (~1 hour). Longs pay shorts when OI_long > OI_short.
Capped at 0.1% per interval. Incentivizes balanced open interest."

### Leverage

Visual: slider SVG showing leverage zones
  1x -------- 10x -------- 25x -------- 50x
  [  Safe zone  |  Medium risk  |  High risk  ]

Text per zone:
  1-10x: "Conservative. Liquidation requires 90%+ price move against you."
  10-25x: "Moderate. Monitor positions regularly."
  25-50x: "Aggressive. Small price moves cause large PnL swings.
           2% adverse move at 50x = 100% loss."

## Section 8: Risks

### Risk cards (each with icon, severity color)

Card 1: Smart Contract Risk (yellow)
  Icon: bug SVG
  "Contracts are unaudited. While tested with 64 unit tests and 7 fuzz suites,
  undiscovered vulnerabilities may exist. Use at your own risk."

Card 2: Oracle Risk (yellow)
  Icon: satellite SVG
  "Prices come from Pyth oracle. Stale prices (>5 min), wide confidence bands
  (>2%), or oracle manipulation could cause incorrect execution."

Card 3: Liquidity Risk (orange)
  Icon: droplet SVG
  "Vault may have insufficient liquidity for large payouts. Utilization rate
  above 90% restricts new positions and withdrawals."

Card 4: Leverage Risk (red)
  Icon: trending-up SVG
  "50x leverage means a 2% price move wipes your entire position.
  Liquidation is automatic and irreversible."

Card 5: LP Risk (orange)
  Icon: wallet SVG
  "LPs are counterparty to all trades. If traders are net profitable,
  LP token value decreases. This is not a risk-free yield."

Card 6: Funding Risk (yellow)
  Icon: clock SVG
  "Funding rates can be significant during OI imbalances. Long-held positions
  may accrue substantial funding payments."

## Section 9: FAQ

### Collapsible items (click to expand)

Q: "What assets can I trade?"
A: "Currently BTC-USD. STX-USD support is built into the oracle but not yet
activated as a market. More markets can be added by the protocol admin."

Q: "What's the maximum leverage?"
A: "50x. At 50x, a 2% adverse price move will liquidate your entire position.
We recommend starting with 2-5x leverage."

Q: "How are trading fees calculated?"
A: "0.1% of notional size on both open and close. So a $100,000 position costs
$100 to open and $100 to close. Additionally, a borrow fee of 0.01% per block
accrues while the position is open."

Q: "What happens if I get liquidated?"
A: "When your margin ratio drops below 1%, any keeper can liquidate your position.
You lose your remaining collateral minus the keeper reward (1%) and liquidation
penalty (5% to insurance fund). The position is immediately closed."

Q: "How does the vault earn yield?"
A: "The vault earns 70% of all trading fees (open, close, borrow, liquidation).
Yield depends on trading volume. Higher volume = higher APR for LPs."

Q: "What is the cooldown period?"
A: "72 blocks (~6 minutes). After depositing, you must wait before withdrawing.
This prevents flash-loan style deposit-withdraw attacks."

Q: "Is this audited?"
A: "No. The contracts have been tested with 64 unit tests, 7 Rendezvous fuzz
suites (2,100+ runs), and full lifecycle integration tests. However, no
external security audit has been performed yet."

Q: "What is the insurance fund?"
A: "When a position is liquidated, 5% of the remaining collateral goes to the
insurance fund. This fund covers bad debt -- when a position's losses exceed
its collateral. If the insurance fund is depleted, auto-deleveraging (ADL) may
reduce profitable counter-positions."

Q: "What is funding rate?"
A: "A periodic payment between longs and shorts based on OI imbalance. If more
traders are long than short, longs pay shorts (incentivizing balance). Settled
every ~1 hour, capped at 0.1% per interval."

Q: "Can I have multiple positions?"
A: "Yes, up to 5 positions per wallet across all markets."

## SVG Animations Spec

### Animation 1: Price line
  Type: SVG path with animated stroke-dashoffset
  Used in: Trade Flow step 5, Liquidation Flow step 2
  Behavior: Line draws itself left-to-right, going up (profit) or down (loss)
  Duration: 2s, ease-in-out

### Animation 2: Coin flow
  Type: SVG circles moving along a path
  Used in: Trade Flow step 6, Vault Flow steps
  Behavior: Small circles (coins) flow along edge paths between nodes
  Duration: 1.5s loop

### Animation 3: Vault fill
  Type: SVG rect with animated height
  Used in: Vault Flow step 2
  Behavior: Rectangle fills from bottom to top, representing TVL increasing
  Duration: 2s, ease-out

### Animation 4: Margin bar
  Type: SVG rect with color gradient
  Used in: Math & Fees section, Liquidation Flow
  Behavior: Bar shrinks and changes color (green -> yellow -> red) as margin drops
  Duration: 3s

### Animation 5: See-saw (funding rate)
  Type: SVG group with rotation transform
  Used in: Math & Fees funding section
  Behavior: Plank tilts based on OI imbalance. Heavier side is labeled "pays"
  Duration: 2s oscillation

### Animation 6: Pulse icons
  Type: SVG scale + opacity animation
  Used in: Overview feature cards
  Behavior: Icon gently pulses (scale 1.0 -> 1.05 -> 1.0, opacity 0.8 -> 1 -> 0.8)
  Duration: 2s loop, ease-in-out

### Animation 7: Number counter
  Type: JS animated counter (requestAnimationFrame)
  Used in: PnL formula examples, fee calculations
  Behavior: Number counts up from 0 to final value
  Duration: 1s, ease-out
