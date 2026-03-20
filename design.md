# Perp Exchange Frontend Design

## App Flow

```
Landing Page (/) --> Connect Wallet --> Dashboard (/dashboard)
                                           |
                    +----------------------+----------------------+
                    |                      |                      |
              Trade (/trade)        Vault (/vault)        Docs (/docs)
                    |                      |                      |
              Position Mgmt         LP Deposit/Withdraw    Architecture
              Open/Close            Stats + APR            How it works
              PnL Tracking          Cooldown Timer         Contract docs
                    |
              Liquidation (/liquidate)
              Keeper Dashboard
              One-click liquidate
```

## Pages

### 1. Landing Page (/)



### 2. Dashboard (/dashboard)

Purpose: Overview of user's positions, vault deposits, and market stats. Entry point after connecting wallet.

**Layout:**
- Top bar (persistent across all pages)
  - Logo (left)
  - Nav links: Trade | Vault | Liquidate | Docs
  - Wallet info (right): address truncated + STX balance + [Disconnect]
  - Network indicator
- Portfolio summary (horizontal cards)
  - Card: "Your Positions" -- count, total collateral, total unrealized PnL
  - Card: "Vault Deposits" -- LP tokens held, value in STX, share of pool
  - Card: "Keeper Stats" -- liquidations performed, rewards earned
- Active positions table
  - Columns: Market | Side | Size | Entry Price | Current Price | PnL | Margin | Actions
  - Side: "LONG" (green badge) or "SHORT" (red badge)
  - PnL: green if profit, red if loss, updates live from oracle
  - Margin: progress bar (green > 5%, yellow 1-5%, red < 1%)
  - Actions: [Close] button, [Add Collateral] button
  - Empty state: "No open positions. Start trading!" with [Go to Trade] link
- Market overview table
  - Columns: Market | Price | 24h Change | OI Long | OI Short | Funding Rate
  - Clickable rows -> navigate to /trade?market=BTC

**Components needed:**
- Persistent top nav bar
- Portfolio summary card
- Position row (with live PnL)
- Market row
- Margin health bar

### 3. Trade (/trade)

Purpose: Core trading interface. Open, manage, and close positions.

**Layout (two-column on desktop, stacked on mobile):**

**Left column: Trading panel**
- Market selector
  - Dropdown: BTC-USD (default), STX-USD
  - Shows current price next to selection, updating live
- Direction toggle
  - Two buttons side by side: [Long] (green) | [Short] (red)
  - Selected state: filled background
- Collateral input
  - Label: "Collateral"
  - Input field: number, placeholder "0.00"
  - Token selector to the right: dropdown [STX] (future: sBTC, USDCx)
  - Below input: "Balance: 100,000 STX" (clickable to fill max)
  - [25%] [50%] [75%] [Max] quick-fill buttons
- Leverage slider
  - Slider: 1x to 50x
  - Input field next to slider for manual entry
  - Below: "Position size: $___" (collateral * leverage, calculated live)
- Order summary box (updates live as inputs change)
  - Entry Price: $50,000.00 (from oracle)
  - Position Size: $500,000
  - Leverage: 5.0x
  - Open Fee: $50.00 (0.1%)
  - Liquidation Price: $___
  - Margin Ratio: ___%
- [Open Position] button (full width, large)
  - Disabled if: wallet not connected, insufficient balance, leverage > max
  - Loading state while tx confirms

**Right column: Market info + positions**
- Price chart placeholder
  - "BTC-USD $50,000.00" large display
  - +2.5% (24h change)
  - (Future: TradingView embed or lightweight chart)
- Market stats row
  - OI Long: $2.5M | OI Short: $1.8M | Funding Rate: +0.01%/hr
- Your positions (same table as dashboard, filtered to this market)

**Components needed:**
- Market dropdown
- Direction toggle (Long/Short)
- Collateral input with token selector
- Leverage slider + manual input
- Order summary card
- Liquidation price calculator (read-only, computed client-side)
- Submit button with loading/disabled states

### 4. Vault (/vault)

Purpose: LP deposit/withdraw interface with vault statistics.

**Layout:**

**Top section: Vault stats (horizontal cards)**
- Total Value Locked: $___
- LP Token Price: $___
- Your LP Tokens: ___
- Your Share: ___%
- Utilization Rate: ___%
- APR Estimate: ___%

**Middle section: Deposit/Withdraw tabs**
- Tab bar: [Deposit] | [Withdraw]
- **Deposit tab:**
  - Asset selector: dropdown [STX] (future: sBTC, USDCx)
  - Amount input: number, placeholder "0.00"
  - Below: "Balance: 100,000 STX"
  - [25%] [50%] [75%] [Max] quick-fill buttons
  - Preview box:
    - You deposit: 10,000 STX
    - You receive: ~10,000 pLP
    - LP Price: 1.00 STX
  - [Deposit] button
- **Withdraw tab:**
  - Amount input: LP tokens to burn
  - Below: "LP Balance: 10,000 pLP"
  - [25%] [50%] [75%] [Max] quick-fill buttons
  - Preview box:
    - You burn: 5,000 pLP
    - You receive: ~5,050 STX (if LP price > 1.0)
  - Cooldown indicator:
    - If cooldown not met: "Cooldown: 4 min remaining" (red)
    - If cooldown met: "Ready to withdraw" (green)
  - [Withdraw] button (disabled if cooldown not met)

**Bottom section: Vault activity**
- Recent deposits/withdrawals table
  - Columns: Type | Amount | LP Tokens | Time

**Components needed:**
- Vault stat card
- Deposit/Withdraw tab switcher
- Amount input with asset selector
- Preview/summary card
- Cooldown countdown timer
- Transaction history row

### 5. Liquidation Dashboard (/liquidate)

Purpose: Keeper interface to find and liquidate underwater positions.

**Layout:**

**Top: Keeper stats**
- Your liquidations: ___
- Total rewards earned: ___ STX
- Insurance fund balance: ___ STX

**Main: At-risk positions table**
- Auto-refreshes every 10 seconds with latest oracle prices
- Columns: Position ID | Owner | Market | Side | Size | Margin Ratio | Liq. Price | Reward Est. | Action
- Margin Ratio: color-coded
  - Green (> 5%): safe, no action
  - Yellow (1-5%): approaching, watchable
  - Red (< 1%): liquidatable!
- Reward Est.: estimated keeper reward (1% of collateral)
- Action: [Liquidate] button (only enabled when red)
- Sort by: Margin Ratio ascending (most at-risk first)
- Filter: [All] [Liquidatable Only] toggle

**Components needed:**
- Keeper stat card
- At-risk position row with color-coded margin
- [Liquidate] button with reward estimate
- Auto-refresh toggle
- Filter toggle

### 6. Docs / Architecture (/docs)

Purpose: Explain the protocol, architecture, contract interactions, and risks.

**Layout: Sidebar + content (docs-style)**

**Sidebar navigation:**
- Overview
- How It Works
- Architecture
- Contracts
- Risks
- FAQ

**Content sections:**

**Overview:**
- What is Perp Exchange
- Oracle-based execution model (GMX/Jupiter style, not vAMM)
- Why Stacks: Bitcoin settlement, sBTC collateral, Clarity safety

**How It Works:**
- For Traders:
  1. Connect wallet
  2. Choose market (BTC-USD)
  3. Set collateral + leverage
  4. Open long or short
  5. Monitor PnL
  6. Close for profit/loss
- For LPs:
  1. Deposit STX into vault
  2. Receive pLP tokens
  3. Vault is counterparty to all trades
  4. Earn trading fees
  5. Withdraw after cooldown
- For Keepers:
  1. Monitor positions
  2. Liquidate underwater positions
  3. Earn 1% keeper reward

**Architecture diagram (visual):**
```
+--------+     +----------+     +-----------+
| Trader | --> |  Market   | --> |   Vault   |
+--------+     +----------+     +-----------+
                    |                 |
               +----+----+      +----+----+
               | Oracle  |      | LP Token|
               | (Pyth)  |      | (pLP)   |
               +---------+      +---------+
                    |
          +---------+---------+
          |                   |
    +-----------+      +------------+
    | Funding   |      | Liquidation|
    +-----------+      +------------+
                            |
                      +----------+
                      | Insurance|
                      +----------+
```

**Contracts reference:**
- Table: Contract | Purpose | Key Functions
- perp-math: Fixed-point math | fp-mul, fp-div, signed-sub
- perp-oracle: Price feeds | get-price
- perp-vault: LP vault | deposit, withdraw, pay-trader
- perp-market: Trading engine | open-position, close-position
- perp-funding: Funding rates | settle-funding
- perp-liquidation: Liquidations | liquidate
- perp-insurance: Bad debt | cover-bad-debt
- perp-cross-margin: Portfolio margin | enable-cross-margin

**Risk section:**
- Smart contract risk (audits pending)
- Oracle risk (Pyth staleness, confidence bands)
- Liquidity risk (vault utilization)
- Leverage risk (liquidation at 1% margin)
- Funding rate risk

**FAQ:**
- What assets can I trade?
- What's the maximum leverage?
- How are fees calculated?
- What happens if I get liquidated?
- How does the vault earn yield?
- What is the cooldown period?

**Components needed:**
- Sidebar nav with active state
- Section headings
- Architecture diagram (SVG or component)
- Contract reference table
- Collapsible FAQ items

## Shared Components

| Component | Used In | Props |
|-----------|---------|-------|
| WalletButton | All pages (nav) | connected, address, balance, onConnect, onDisconnect |
| NetworkBadge | All pages (nav) | network: devnet/testnet/mainnet |
| PriceDisplay | Trade, Dashboard | market, price, change24h, live updating |
| StatCard | Landing, Dashboard, Vault, Liquidate | label, value, icon, trend |
| AmountInput | Trade, Vault | label, balance, token, onMax, quickFills |
| MarginBar | Dashboard, Trade, Liquidate | ratio (0-100), thresholds |
| TxButton | Trade, Vault, Liquidate | label, onClick, loading, disabled, postConditions |
| PositionRow | Dashboard, Trade | position data, currentPrice, onClose |
| TabSwitcher | Vault | tabs[], activeTab, onChange |
| Tooltip | Various | content, children |

## User Flows

### Flow 1: First-time trader
```
Landing --> [Connect Wallet] --> Dashboard (empty) --> [Go to Trade]
  --> Select BTC-USD --> Enter 1000 STX collateral --> Slide to 5x
  --> Review summary --> [Open Long] --> Tx confirms
  --> Position appears in table --> Watch PnL update live
  --> [Close] --> Tx confirms --> PnL settled to wallet
```

### Flow 2: LP earning yield
```
Landing --> [Connect Wallet] --> Vault page
  --> Enter 10,000 STX --> Review pLP amount --> [Deposit] --> Tx confirms
  --> Watch TVL and APR --> Wait for cooldown
  --> Enter pLP amount --> [Withdraw] --> Receive STX + earned fees
```

### Flow 3: Keeper liquidating
```
Dashboard --> Liquidation page --> See at-risk positions (auto-refresh)
  --> Position turns red (margin < 1%) --> See reward estimate
  --> [Liquidate] --> Tx confirms --> Reward received
```

### Flow 4: Browsing docs
```
Landing --> [Read Docs] --> Docs page --> Sidebar nav
  --> Overview --> How it works --> Architecture diagram
  --> Contract reference --> FAQ
```


## Responsive Breakpoints

- Mobile: < 768px (single column, stacked layout)
- Tablet: 768-1024px (condensed two-column)
- Desktop: > 1024px (full two-column trade layout)
