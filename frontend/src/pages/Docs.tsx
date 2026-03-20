import { useEffect, useMemo, useState, type ComponentType } from "react";
import {
  ReactFlow, Background, Position,
  type Node, type Edge, MarkerType,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import katex from "katex";
import "katex/dist/katex.min.css";

const oliveDim = "#4a5340";
const brand = "#FC6432";
const surface = "#0b100d";
const green = "#22c55e";
const red = "#ef4444";

function Tex({ tex }: { tex: string }) {
  const html = useMemo(() => katex.renderToString(tex, { throwOnError: false, displayMode: true }), [tex]);
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

// ─── Node/edge styles ───────────────────────────────────────────

const nBase = { background: "transparent", border: `1px solid ${oliveDim}50`, color: "#7d8b69", borderRadius: 8, padding: "8px 16px", fontSize: 10, fontFamily: "var(--font-mono)", textAlign: "center" as const };
const nCore = { ...nBase, border: `2px solid ${brand}80`, color: brand, fontWeight: 700, fontSize: 11 };
const nSmall = { ...nBase, padding: "6px 12px", fontSize: 9, borderStyle: "dashed" as const };
const nActor = { ...nBase, border: `1px solid ${oliveDim}80`, color: "#fff", fontWeight: 600 };

const eBase = { style: { stroke: oliveDim + "50", strokeDasharray: "4 4" }, markerEnd: { type: MarkerType.ArrowClosed, color: oliveDim + "60" } };
const eAnim = { ...eBase, animated: true, style: { stroke: brand + "60" }, markerEnd: { type: MarkerType.ArrowClosed, color: brand + "60" } };
const eSolid = { style: { stroke: oliveDim + "40" }, markerEnd: { type: MarkerType.ArrowClosed, color: oliveDim + "40" } };

// ─── Figures (one per chapter) ──────────────────────────────────

function OverviewFigure() {
  const nodes: Node[] = [
    { id: "btc", position: { x: 140, y: 0 }, data: { label: "Bitcoin L1" }, style: { ...nBase, color: "#f7931a" } },
    { id: "stacks", position: { x: 140, y: 80 }, data: { label: "Stacks L2\n(Clarity 4)" }, style: nCore },
    { id: "sbtc", position: { x: 0, y: 170 }, data: { label: "sBTC\nCollateral" }, style: { ...nSmall, color: "#f7931a" } },
    { id: "perp", position: { x: 140, y: 170 }, data: { label: "PerpStacks\n12 Contracts" }, style: { ...nCore, fontSize: 12 } },
    { id: "pyth", position: { x: 290, y: 170 }, data: { label: "Pyth Oracle\nPrice Feed" }, style: { ...nSmall, color: "#f4c542" } },
    { id: "trader", position: { x: 40, y: 280 }, data: { label: "Trader" }, style: nActor },
    { id: "lp", position: { x: 170, y: 280 }, data: { label: "LP" }, style: nActor },
    { id: "keeper", position: { x: 290, y: 280 }, data: { label: "Keeper" }, style: nActor },
  ];
  const edges: Edge[] = [
    { id: "e1", source: "btc", target: "stacks", ...eSolid },
    { id: "e2", source: "stacks", target: "perp", ...eAnim },
    { id: "e3", source: "sbtc", target: "perp", ...eAnim },
    { id: "e4", source: "pyth", target: "perp", ...eBase },
    { id: "e5", source: "trader", target: "perp", ...eAnim },
    { id: "e6", source: "lp", target: "perp", ...eAnim },
    { id: "e7", source: "keeper", target: "perp", ...eAnim },
  ];
  return <FlowPanel nodes={nodes} edges={edges} />;
}

function ArchitectureFigure() {
  const nodes: Node[] = [
    { id: "trader", position: { x: 0, y: 0 }, data: { label: "Trader" }, style: nActor },
    { id: "lp", position: { x: 200, y: 0 }, data: { label: "LP" }, style: nActor },
    { id: "keeper", position: { x: 400, y: 0 }, data: { label: "Keeper" }, style: nActor },
    { id: "market", position: { x: 0, y: 110 }, data: { label: "perp-market\nTrading Engine" }, style: nCore },
    { id: "vault", position: { x: 200, y: 110 }, data: { label: "perp-vault\nLP Vault" }, style: nCore },
    { id: "liq", position: { x: 400, y: 110 }, data: { label: "perp-liquidation" }, style: { ...nBase, color: red } },
    { id: "oracle", position: { x: -50, y: 240 }, data: { label: "Oracle (Pyth)" }, style: { ...nSmall, color: "#f4c542" } },
    { id: "funding", position: { x: 100, y: 240 }, data: { label: "perp-funding" }, style: nSmall },
    { id: "plp", position: { x: 250, y: 240 }, data: { label: "pLP Token\nSIP-010" }, style: nSmall },
    { id: "insurance", position: { x: 400, y: 240 }, data: { label: "Insurance Fund" }, style: nSmall },
    { id: "math", position: { x: 170, y: 330 }, data: { label: "perp-math" }, style: { ...nSmall, color: oliveDim } },
  ];
  const edges: Edge[] = [
    { id: "e1", source: "trader", target: "market", ...eAnim },
    { id: "e2", source: "lp", target: "vault", ...eAnim },
    { id: "e3", source: "keeper", target: "liq", ...eAnim },
    { id: "e4", source: "market", target: "vault", ...eAnim },
    { id: "e5", source: "market", target: "oracle", ...eBase },
    { id: "e6", source: "market", target: "funding", ...eBase },
    { id: "e7", source: "vault", target: "plp", ...eBase },
    { id: "e8", source: "liq", target: "market", ...eBase },
    { id: "e9", source: "liq", target: "insurance", ...eBase },
  ];
  return <FlowPanel nodes={nodes} edges={edges} />;
}

function TradeFigure() {
  const nodes: Node[] = [
    { id: "wallet", position: { x: 150, y: 0 }, data: { label: "1. Connect Wallet" }, style: nActor, sourcePosition: Position.Bottom },
    { id: "params", position: { x: 150, y: 80 }, data: { label: "2. Set Collateral\n+ Leverage + Side" }, style: nBase, sourcePosition: Position.Bottom, targetPosition: Position.Top },
    { id: "open", position: { x: 150, y: 170 }, data: { label: "3. open-position\n→ vault.receive-from-trader" }, style: nCore, sourcePosition: Position.Bottom, targetPosition: Position.Top },
    { id: "oracle", position: { x: 0, y: 170 }, data: { label: "Oracle\nget-price" }, style: { ...nSmall, color: "#f4c542" }, sourcePosition: Position.Right },
    { id: "position", position: { x: 150, y: 270 }, data: { label: "4. Position Created\nOI Updated" }, style: { ...nBase, color: green }, sourcePosition: Position.Bottom, targetPosition: Position.Top },
    { id: "close", position: { x: 150, y: 360 }, data: { label: "5. close-position\nPnL Settled" }, style: nCore, targetPosition: Position.Top },
  ];
  const edges: Edge[] = [
    { id: "e1", source: "wallet", target: "params", ...eSolid },
    { id: "e2", source: "params", target: "open", ...eAnim },
    { id: "e3", source: "oracle", target: "open", ...eBase },
    { id: "e4", source: "open", target: "position", ...eAnim },
    { id: "e5", source: "position", target: "close", ...eSolid },
  ];
  return <FlowPanel nodes={nodes} edges={edges} />;
}

function VaultFigure() {
  const nodes: Node[] = [
    { id: "lp", position: { x: 150, y: 0 }, data: { label: "LP deposits sBTC" }, style: nActor, sourcePosition: Position.Bottom },
    { id: "vault", position: { x: 150, y: 90 }, data: { label: "perp-vault\nTotal Deposits ++" }, style: nCore, sourcePosition: Position.Bottom, targetPosition: Position.Top },
    { id: "plp", position: { x: 0, y: 90 }, data: { label: "Mint pLP\nTokens" }, style: { ...nSmall, color: green } },
    { id: "traders", position: { x: 150, y: 190 }, data: { label: "Traders trade\nFees accumulate" }, style: { ...nBase, color: brand }, sourcePosition: Position.Bottom, targetPosition: Position.Top },
    { id: "price", position: { x: 150, y: 280 }, data: { label: "LP Price ↑\ntotal / supply" }, style: { ...nBase, color: green }, sourcePosition: Position.Bottom, targetPosition: Position.Top },
    { id: "withdraw", position: { x: 150, y: 370 }, data: { label: "LP withdraws\nBurn pLP → sBTC" }, style: nCore, targetPosition: Position.Top },
  ];
  const edges: Edge[] = [
    { id: "e1", source: "lp", target: "vault", ...eAnim },
    { id: "e2", source: "vault", target: "plp", ...eBase },
    { id: "e3", source: "vault", target: "traders", ...eAnim },
    { id: "e4", source: "traders", target: "price", ...eAnim },
    { id: "e5", source: "price", target: "withdraw", ...eSolid },
  ];
  return <FlowPanel nodes={nodes} edges={edges} />;
}

function LiquidationFigure() {
  const nodes: Node[] = [
    { id: "pos", position: { x: 150, y: 0 }, data: { label: "Position underwater\nMargin < 1%" }, style: { ...nBase, color: red }, sourcePosition: Position.Bottom },
    { id: "keeper", position: { x: 0, y: 100 }, data: { label: "Keeper detects\nis-liquidatable" }, style: nActor, sourcePosition: Position.Right },
    { id: "liq", position: { x: 150, y: 100 }, data: { label: "liquidate()\nForce close" }, style: { ...nCore, borderColor: red + "80", color: red }, sourcePosition: Position.Bottom, targetPosition: Position.Top },
    { id: "reward", position: { x: 0, y: 210 }, data: { label: "Keeper reward\n1% of collateral" }, style: { ...nSmall, color: green } },
    { id: "insurance", position: { x: 150, y: 210 }, data: { label: "Insurance fund\n5% penalty" }, style: { ...nSmall, color: brand } },
    { id: "vault", position: { x: 300, y: 210 }, data: { label: "Vault\nRemainder" }, style: nSmall },
  ];
  const edges: Edge[] = [
    { id: "e1", source: "pos", target: "liq", ...eAnim },
    { id: "e2", source: "keeper", target: "liq", ...eAnim },
    { id: "e3", source: "liq", target: "reward", ...eBase },
    { id: "e4", source: "liq", target: "insurance", ...eBase },
    { id: "e5", source: "liq", target: "vault", ...eBase },
  ];
  return <FlowPanel nodes={nodes} edges={edges} />;
}

function MathFigure() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-6 p-6">
      {[
        { t: "Long PnL", f: "PnL = \\text{size} \\times \\frac{\\text{current} - \\text{entry}}{\\text{entry}}" },
        { t: "Margin Ratio", f: "\\text{ratio} = \\frac{\\text{collateral} + PnL - \\text{fees}}{\\text{size}}" },
        { t: "Funding Rate", f: "\\text{rate} = \\frac{OI_L - OI_S}{OI_L + OI_S} \\times r_{base}" },
      ].map((eq) => (
        <div key={eq.t} className="w-full rounded-lg p-4" style={{ backgroundColor: oliveDim + "12" }}>
          <div className="mb-2 text-[10px] font-bold uppercase tracking-wider" style={{ color: brand }}>{eq.t}</div>
          <Tex tex={eq.f} />
        </div>
      ))}
    </div>
  );
}

function TestingFigure() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-6">
      {[
        { label: "Unit Tests", value: "64", color: green },
        { label: "Integration Tests", value: "6", color: green },
        { label: "Fuzz Suites", value: "7", color: brand },
        { label: "Fuzz Runs", value: "2,100", color: brand },
        { label: "Bugs Caught", value: "3", color: red },
      ].map((s) => (
        <div key={s.label} className="flex w-full items-center justify-between rounded-lg p-4" style={{ backgroundColor: oliveDim + "10" }}>
          <span className="text-xs" style={{ color: "var(--color-olive)" }}>{s.label}</span>
          <span className="text-2xl font-bold" style={{ color: s.color }}>{s.value}</span>
        </div>
      ))}
    </div>
  );
}

function CloseFigure() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
      <img src="/cover.png" alt="PerpStacks" className="w-full max-w-xs rounded-lg" />
      <div className="mt-4 text-3xl font-bold" style={{ color: brand, fontFamily: "var(--font-heading)" }}>PerpStacks</div>
      <div className="text-sm" style={{ color: "var(--color-olive)" }}>Perpetual futures, finally on Bitcoin.</div>
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {["12 Contracts", "64 Tests", "sBTC", "Pyth Oracle"].map((t) => (
          <span key={t} className="rounded-full border px-3 py-1 text-[9px] font-bold uppercase tracking-wider" style={{ borderColor: oliveDim + "40", color: "var(--color-olive)" }}>{t}</span>
        ))}
      </div>
    </div>
  );
}

// ─── Shared ReactFlow wrapper ───────────────────────────────────

function FlowPanel({ nodes, edges }: { nodes: Node[]; edges: Edge[] }) {
  return (
    <ReactFlow
      nodes={nodes} edges={edges} fitView fitViewOptions={{ padding: 0.35 }}
      proOptions={{ hideAttribution: true }} nodesDraggable={false} nodesConnectable={false}
      panOnDrag zoomOnScroll={false} style={{ background: surface }}
    >
      <Background color={oliveDim + "10"} gap={20} size={1} />
    </ReactFlow>
  );
}

// ─── Chapter definitions ────────────────────────────────────────

interface Chapter {
  id: string;
  index: string;
  group: string;
  title: string;
  subtitle: string;
  Figure: ComponentType;
  docs: React.ReactNode;
}

const chapters: Chapter[] = [
  {
    id: "overview", index: "01", group: "Overview", title: "What is PerpStacks?", subtitle: "sBTC-native perp exchange",
    Figure: OverviewFigure,
    docs: (
      <>
        <p>PerpStacks is the first decentralized perpetual futures exchange built natively on Bitcoin, powered by Stacks. The entire system runs on sBTC &mdash; traders deposit sBTC as collateral, the vault holds sBTC, PnL settles in sBTC. You never leave Bitcoin.</p>
        <div className="doc-grid">
          <div className="doc-card"><h5>For Traders</h5><p>Open long/short positions with up to 50x leverage at Pyth oracle prices. Zero slippage, zero price impact.</p></div>
          <div className="doc-card"><h5>For LPs</h5><p>Deposit sBTC into the vault, earn 70% of all trading fees. The vault is counterparty to every trade.</p></div>
          <div className="doc-card"><h5>For Keepers</h5><p>Monitor positions, liquidate underwater ones, earn 1% of collateral as reward.</p></div>
        </div>
        <div className="doc-stats">
          {[["50x", "Max Leverage"], ["0.1%", "Trading Fee"], ["12", "Contracts"], ["64", "Unit Tests"], ["7", "Fuzz Suites"]].map(([v, l]) => (
            <div key={l}><span className="doc-stat-value">{v}</span><span className="doc-stat-label">{l}</span></div>
          ))}
        </div>
      </>
    ),
  },
  {
    id: "problem", index: "02", group: "Overview", title: "The Problem", subtitle: "No perps on Bitcoin",
    Figure: OverviewFigure,
    docs: (
      <>
        <p>Perpetual futures are the #1 DeFi primitive by volume &mdash; over $100 billion daily across dYdX, GMX, and Jupiter. But they all live on Ethereum, Arbitrum, or Solana.</p>
        <p>If you hold Bitcoin and want to trade leverage, you have to bridge out &mdash; losing Bitcoin settlement guarantees. There is no native perpetual futures exchange on the Bitcoin ecosystem.</p>
        <div className="doc-compare">
          <div className="doc-compare-col doc-compare-col--good"><h5>Ethereum</h5><p>dYdX $1.2B/day</p><p>GMX $500M/day</p><p>Vertex $300M/day</p></div>
          <div className="doc-compare-col doc-compare-col--good"><h5>Solana</h5><p>Jupiter $800M/day</p><p>Drift $200M/day</p></div>
          <div className="doc-compare-col doc-compare-col--bad"><h5>Bitcoin</h5><p>No perp exchange</p><p>$0 volume</p></div>
        </div>
      </>
    ),
  },
  {
    id: "architecture", index: "03", group: "How It Works", title: "System Architecture", subtitle: "12 Clarity 4 contracts",
    Figure: ArchitectureFigure,
    docs: (
      <>
        <p>12 smart contracts written in Clarity 4, using the latest Stacks features: <code>as-contract?</code> with explicit asset allowances, <code>current-contract</code> keyword, and SIP-010 token standard.</p>
        <div className="doc-type-grid">
          {[
            ["perp-math", "Fixed-point arithmetic (8-decimal scale)"],
            ["perp-oracle", "Pyth primary, DIA fallback, staleness checks"],
            ["perp-vault + pLP", "GMX-style LP vault with SIP-010 token"],
            ["perp-market", "Core engine: open/close, PnL, OI tracking"],
            ["perp-funding", "OI-skew based funding rate mechanism"],
            ["perp-liquidation", "Keeper incentives, partial liquidation"],
            ["perp-insurance", "Bad debt coverage fund"],
            ["perp-cross-margin", "Portfolio-level margin management"],
          ].map(([name, desc]) => (
            <div key={name}><code>{name}</code><span>{desc}</span></div>
          ))}
        </div>
      </>
    ),
  },
  {
    id: "trade-flow", index: "04", group: "How It Works", title: "How Trading Works", subtitle: "Open → PnL → Close",
    Figure: TradeFigure,
    docs: (
      <>
        <p>Trades execute at Pyth oracle prices with zero slippage. The entire flow is on-chain &mdash; collateral flows through the vault, positions are stored as map entries, PnL is calculated from price ratios.</p>
        <div className="doc-stages">
          {[
            ["1", "Connect Wallet", "Leather or Xverse via @stacks/connect. On devnet, select from pre-funded wallets."],
            ["2", "Set Parameters", "Choose BTC-USD. Enter sBTC collateral, leverage (1-50x), direction (Long/Short)."],
            ["3", "Open Position", "open-position called. sBTC collateral flows to vault via receive-from-trader. Position created at oracle price."],
            ["4", "Price Moves", "PnL = size × (current - entry) / entry. Updated in real-time from Pyth."],
            ["5", "Close Position", "close-position settles PnL. Fees deducted. Vault pays trader or keeps loss."],
          ].map(([n, t, d]) => (
            <div key={n} className="doc-stage"><span className="doc-stage-num">{n}</span><div><h5>{t}</h5><p>{d}</p></div></div>
          ))}
        </div>
      </>
    ),
  },
  {
    id: "vault-flow", index: "05", group: "How It Works", title: "How the Vault Works", subtitle: "LP deposits → Fee yield",
    Figure: VaultFigure,
    docs: (
      <>
        <p>The vault is the counterparty to every trade. LPs deposit sBTC, receive pLP tokens, and earn fees from all trading activity.</p>
        <div className="doc-stages">
          {[
            ["1", "LP Deposits sBTC", "Receive pLP tokens at current LP price. First deposit: 1:1 ratio."],
            ["2", "Traders Trade", "Collateral flows into vault. Fees accumulate (0.1% per open/close)."],
            ["3", "pLP Appreciates", "LP price = total_deposits / total_supply. Increases with every fee."],
            ["4", "LP Withdraws", "After 72-block cooldown. Burn pLP, receive sBTC at current LP price."],
          ].map(([n, t, d]) => (
            <div key={n} className="doc-stage"><span className="doc-stage-num">{n}</span><div><h5>{t}</h5><p>{d}</p></div></div>
          ))}
        </div>
        <p className="doc-note" style={{ borderLeftColor: red }}>LP Risk: The vault is counterparty to ALL trades. If traders are net profitable, LP token value decreases.</p>
      </>
    ),
  },
  {
    id: "liquidation", index: "06", group: "How It Works", title: "How Liquidation Works", subtitle: "Keeper incentives",
    Figure: LiquidationFigure,
    docs: (
      <>
        <p>When a position&apos;s margin ratio drops below 1%, any keeper can liquidate it for a reward. This protects the vault from bad debt.</p>
        <div className="doc-stages">
          {[
            ["1", "Position Goes Underwater", "50x long with $100 collateral. BTC drops 1.8%. Loss = $90. Margin: 0.2%."],
            ["2", "Keeper Detects", "Calls is-liquidatable read-only. Estimates reward: 1% of $100 = $1."],
            ["3", "Liquidation Executes", "Keeper calls liquidate(). Position force-closed. OI updated."],
            ["4", "Rewards Distributed", "Keeper: 1% collateral. Insurance fund: 5%. Rest to vault."],
          ].map(([n, t, d]) => (
            <div key={n} className="doc-stage"><span className="doc-stage-num">{n}</span><div><h5>{t}</h5><p>{d}</p></div></div>
          ))}
        </div>
      </>
    ),
  },
  {
    id: "math", index: "07", group: "Reference", title: "Math & Fees", subtitle: "Fixed-point formulas",
    Figure: MathFigure,
    docs: (
      <>
        <p>All values use 8-decimal fixed-point (SCALE = 100,000,000). Matches sBTC&apos;s native decimals and Pyth&apos;s exponents.</p>
        <h4>Fee Schedule</h4>
        <div className="doc-type-grid">
          {[
            ["Open fee", "0.1% of notional"],
            ["Close fee", "0.1% of notional"],
            ["Borrow fee", "0.01% per block held"],
            ["Liquidation penalty", "5% of collateral → insurance"],
            ["Keeper reward", "1% of collateral"],
            ["Protocol share", "30% of fees (70% to LPs)"],
          ].map(([name, desc]) => (
            <div key={name}><code>{name}</code><span>{desc}</span></div>
          ))}
        </div>
        <h4>Why oracle-based, not vAMM?</h4>
        <p>Clarity&apos;s uint128 makes vAMM x*y=k math overflow-prone. Perp Protocol v1 abandoned vAMM for the same reason. Oracle execution = zero slippage, same model as GMX ($200B+ volume).</p>
      </>
    ),
  },
  {
    id: "testing", index: "08", group: "Reference", title: "Testing & Security", subtitle: "Fuzzer caught 3 bugs",
    Figure: TestingFigure,
    docs: (
      <>
        <p>64 unit tests, 7 Rendezvous fuzz suites (2,100 runs), and 6 full lifecycle integration tests. The fuzzer automatically discovered 3 real bugs:</p>
        <div className="doc-stages">
          {[
            ["1", "Precision Truncation", "fp-mul of sub-scale values truncated to 0. Fixed with minimum value bounds in the roundtrip property test."],
            ["2", "Division by Zero", "Vault withdraw when LP supply = 0. Eagerly evaluated in let bindings before the guard. Fixed by moving guard before division."],
            ["3", "Arithmetic Underflow", "pay-trader when reserved > total deposits. Fixed with safe subtraction guard."],
          ].map(([n, t, d]) => (
            <div key={n} className="doc-stage"><span className="doc-stage-num" style={{ backgroundColor: red }}>{n}</span><div><h5>{t}</h5><p>{d}</p></div></div>
          ))}
        </div>
        <h4>Integration Tests</h4>
        <p>Full lifecycle: LP deposit → open long → price change → close with profit → LP withdraw with earned fees. Also: liquidation scenario, multi-position long + short, losing trade vault gains.</p>
      </>
    ),
  },
  {
    id: "close", index: "09", group: "Reference", title: "PerpStacks", subtitle: "Perpetual futures on Bitcoin",
    Figure: CloseFigure,
    docs: (
      <>
        <p>12 Clarity 4 smart contracts. 64 unit tests. 7 fuzz suites. Full trading frontend. sBTC collateral, oracle execution, Bitcoin settlement.</p>
        <h4>Stacks-Native Innovation</h4>
        <div className="doc-type-grid">
          {[
            ["SIP-033 (Clarity 4)", "as-contract? with asset allowances, current-contract keyword"],
            ["SIP-010", "pLP fungible token standard for vault shares"],
            ["sBTC", "Native Bitcoin collateral, 8-decimal precision throughout"],
            ["Pyth Oracle", "Pull-model price feeds with staleness + confidence checks"],
            ["Rendezvous", "Stacks-native fuzzer with custom manifests for complex deps"],
          ].map(([name, desc]) => (
            <div key={name}><code>{name}</code><span>{desc}</span></div>
          ))}
        </div>
        <p className="doc-note" style={{ borderLeftColor: brand }}>Perpetual futures, finally on Bitcoin.</p>
      </>
    ),
  },
];

const chapterGroups = Array.from(
  chapters.reduce((map, ch) => {
    const list = map.get(ch.group) ?? [];
    list.push(ch);
    map.set(ch.group, list);
    return map;
  }, new Map<string, Chapter[]>())
);

// ─── Docs page (archi-style) ────────────────────────────────────

export default function Docs() {
  const [activeId, setActiveId] = useState("overview");

  useEffect(() => {
    const ids = chapters.map((ch) => ch.id);
    const elements = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => Boolean(el));
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-15% 0px -35% 0px", threshold: [0.15, 0.4, 0.65] }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const activeChapter = chapters.find((ch) => ch.id === activeId);
  const ActiveFigure = activeChapter?.Figure ?? OverviewFigure;
  const activeIndex = chapters.findIndex((ch) => ch.id === activeId);

  return (
    <div className="relative min-h-screen" style={{ backgroundColor: surface, color: "var(--color-olive)", fontFamily: "var(--font-mono)" }}>
      {/* Background grid */}
      <div className="pointer-events-none fixed inset-0 opacity-20" style={{
        backgroundImage: `linear-gradient(to right, ${oliveDim}15 1px, transparent 1px), linear-gradient(to bottom, ${oliveDim}15 1px, transparent 1px)`,
        backgroundSize: "4rem 4rem",
        maskImage: "linear-gradient(180deg, rgba(0,0,0,0.4), transparent 90%)",
      }} />

      {/* Sidebar */}
      <nav className="fixed left-0 top-0 z-30 hidden h-screen w-52 flex-col justify-center gap-3 border-r py-8 pl-5 pr-3 md:flex" style={{ borderColor: oliveDim + "15" }}>
        <div className="absolute left-[1.15rem] top-[10%] bottom-[10%] w-0.5 rounded" style={{ backgroundColor: oliveDim + "15" }}>
          <div className="w-full rounded transition-all" style={{ backgroundColor: brand + "60", height: `${((Math.max(activeIndex, 0) + 0.5) / chapters.length) * 100}%` }} />
        </div>

        {chapterGroups.map(([group, items]) => (
          <div key={group} className="grid gap-0.5">
            <span className="pl-5 text-[8px] font-bold uppercase tracking-[0.25em] mb-1" style={{ color: oliveDim }}>{group}</span>
            {items.map((ch) => {
              const isActive = ch.id === activeId;
              const isPast = activeIndex >= 0 && chapters.indexOf(ch) < activeIndex;
              return (
                <a key={ch.id} href={`#${ch.id}`} className="relative flex items-center gap-2 rounded py-1 pl-5 pr-2 transition-all" style={{ opacity: isActive ? 1 : isPast ? 0.6 : 0.35 }}>
                  <span className="absolute left-0 h-2 w-2 rounded-full border transition-all" style={{
                    borderColor: isActive ? brand : isPast ? brand + "60" : oliveDim + "30",
                    backgroundColor: isActive ? brand : isPast ? brand + "40" : "transparent",
                    boxShadow: isActive ? `0 0 8px ${brand}40` : "none",
                  }} />
                  <span className="text-[9px] tabular-nums" style={{ color: isActive ? brand : oliveDim }}>{ch.index}</span>
                  <span className="text-[10px]" style={{ color: isActive ? "#fff" : "var(--color-olive)" }}>{ch.title}</span>
                </a>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Main: scrollable left + sticky right */}
      <main className="md:ml-52" style={{ padding: "0 2rem 4rem 3rem" }}>
        <div className="grid gap-8" style={{ gridTemplateColumns: "minmax(0, 1.1fr) minmax(0, 1fr)" }}>

          {/* Left: scrollable chapters */}
          <div className="min-w-0">
            {/* Header */}
            <header className="pb-8 pt-12">
              <div className="text-sm font-bold uppercase tracking-[0.2em]" style={{ color: brand, fontFamily: "var(--font-heading)" }}>PerpStacks</div>
              <div className="text-[9px] uppercase tracking-wider" style={{ color: oliveDim }}>Architecture &amp; Documentation</div>
            </header>

            {/* Chapters */}
            {chapters.map((ch) => (
              <section key={ch.id} id={ch.id} className="scroll-mt-8 pb-20">
                <div className="mb-6">
                  <span className="text-[9px] font-bold uppercase tracking-[0.3em]" style={{ color: oliveDim }}>{ch.index} // {ch.subtitle}</span>
                  <h2 className="mt-2 text-2xl font-bold tracking-tight" style={{ color: brand, fontFamily: "var(--font-heading)" }}>{ch.title}</h2>
                </div>
                <div className="docs-content">{ch.docs}</div>
              </section>
            ))}

            <footer className="flex gap-4 border-t py-6 text-[9px]" style={{ borderColor: oliveDim + "20", color: oliveDim }}>
              <span>PerpStacks</span>
              <span>12 Clarity 4 Contracts</span>
              <span>Built on Stacks</span>
            </footer>
          </div>

          {/* Right: sticky figure panel */}
          <aside className="sticky top-6 hidden h-[calc(100vh-3rem)] max-h-[52rem] md:block">
            <div className="flex h-full flex-col overflow-hidden rounded-lg border" style={{ borderColor: oliveDim + "20", backgroundColor: oliveDim + "05" }}>
              <div className="flex items-center justify-between border-b px-4 py-2" style={{ borderColor: oliveDim + "15" }}>
                <span className="text-[9px] font-bold uppercase tracking-[0.2em]" style={{ color: brand }}>{activeChapter?.index ?? "01"}</span>
                <span className="text-[9px] uppercase tracking-wider" style={{ color: oliveDim }}>{activeChapter?.subtitle ?? "Overview"}</span>
              </div>
              <div className="relative m-1 flex-1 overflow-hidden rounded" style={{ backgroundColor: surface }}>
                <ActiveFigure />
              </div>
            </div>
          </aside>

        </div>
      </main>

      {/* Global styles for docs content */}
      <style>{`
        .docs-content p { max-width: 38rem; line-height: 1.8; margin-bottom: 1rem; font-size: 0.85rem; color: ${oliveDim}; }
        .docs-content p code { background: ${oliveDim}15; padding: 0.15rem 0.4rem; border-radius: 4px; font-size: 0.75rem; color: var(--color-olive); }
        .docs-content h4 { font-size: 0.9rem; font-weight: 700; color: var(--color-olive); margin: 1.5rem 0 0.75rem; }
        .doc-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.75rem; margin: 1.2rem 0; }
        .doc-card { border: 1px solid ${oliveDim}30; border-radius: 8px; padding: 1rem; }
        .doc-card h5 { font-size: 0.75rem; font-weight: 700; color: ${brand}; margin-bottom: 0.4rem; }
        .doc-card p { font-size: 0.7rem; margin: 0; line-height: 1.5; }
        .doc-stats { display: flex; gap: 0; border: 1px solid ${oliveDim}30; border-radius: 8px; overflow: hidden; margin-top: 1.2rem; }
        .doc-stats > div { flex: 1; padding: 0.75rem 1rem; border-right: 1px solid ${oliveDim}20; text-align: center; }
        .doc-stats > div:last-child { border-right: none; }
        .doc-stat-value { display: block; font-size: 1.2rem; font-weight: 700; color: var(--color-olive); }
        .doc-stat-label { display: block; font-size: 0.55rem; text-transform: uppercase; letter-spacing: 0.15em; color: ${oliveDim}; margin-top: 0.2rem; }
        .doc-compare { display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.75rem; margin: 1.2rem 0; }
        .doc-compare-col { border: 1px solid ${oliveDim}30; border-radius: 8px; padding: 1rem; }
        .doc-compare-col h5 { font-size: 0.8rem; font-weight: 700; margin-bottom: 0.5rem; }
        .doc-compare-col p { font-size: 0.7rem; margin: 0.2rem 0; }
        .doc-compare-col--good { border-color: ${green}40; }
        .doc-compare-col--good h5 { color: ${green}; }
        .doc-compare-col--bad { border-color: ${red}40; border-style: dashed; }
        .doc-compare-col--bad h5 { color: ${red}; }
        .doc-compare-col--bad p { color: ${red}; }
        .doc-type-grid { display: grid; gap: 0.4rem; margin: 0.75rem 0; }
        .doc-type-grid > div { display: flex; align-items: baseline; gap: 0.75rem; padding: 0.5rem 0; border-bottom: 1px solid ${oliveDim}12; }
        .doc-type-grid code { font-size: 0.7rem; color: ${brand}; white-space: nowrap; min-width: 10rem; }
        .doc-type-grid span { font-size: 0.7rem; color: ${oliveDim}; }
        .doc-stages { display: grid; gap: 0.5rem; margin: 0.75rem 0; }
        .doc-stage { display: flex; align-items: flex-start; gap: 0.75rem; }
        .doc-stage-num { display: flex; align-items: center; justify-content: center; width: 1.5rem; height: 1.5rem; border-radius: 6px; background: ${brand}; color: ${surface}; font-size: 0.65rem; font-weight: 700; flex-shrink: 0; margin-top: 0.1rem; }
        .doc-stage h5 { font-size: 0.8rem; font-weight: 700; color: #fff; margin: 0 0 0.2rem; }
        .doc-stage p { font-size: 0.7rem; margin: 0; line-height: 1.5; }
        .doc-note { border-left: 2px solid ${brand}; padding: 0.6rem 1rem; margin: 1rem 0; font-size: 0.75rem; font-weight: 600; }
      `}</style>
    </div>
  );
}
