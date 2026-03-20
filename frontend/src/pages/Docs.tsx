import {
  AnimatePresence, motion, useDragControls, useMotionValue, useScroll, useTransform,
} from "framer-motion";
import katex from "katex";
import "katex/dist/katex.min.css";
import { useEffect, useMemo, useRef, useState } from "react";
import useMeasure from "react-use-measure";
import {
  ReactFlow, Background,
  type Node, type Edge, MarkerType,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import Sidebar from "./trade/Sidebar";
import {
  DocSection, SectionTitle, SectionLabel, Paragraph, FeatureCard,
  ComparisonTable, RiskCard, FaqItem, ContractRow, StepCard, Callout, StatCard,
} from "./docs/sections";

const oliveDim = "#4a5340";

// ─── Math renderer ───────────────────────────────────────────────

function Tex({ tex, display = false }: { tex: string; display?: boolean }) {
  const html = useMemo(() => katex.renderToString(tex, { throwOnError: false, displayMode: display }), [tex, display]);
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

// ─── ReactFlow architecture diagram ──────────────────────────────

// Minimal clean nodes — like Soroban Decompiler style
const nodeBase = { background: "transparent", border: `1px solid ${oliveDim}50`, color: "#7d8b69", borderRadius: 8, padding: "10px 20px", fontSize: 11, fontFamily: "var(--font-mono)", textAlign: "center" as const };
const nodeCore = { ...nodeBase, border: `1px solid ${oliveDim}80`, color: "#FC6432", fontWeight: 700, fontSize: 12 };
const nodeSmall = { ...nodeBase, padding: "6px 14px", fontSize: 10, borderStyle: "dashed" as const };

const rfNodes: Node[] = [
  // Row 0 — Actors
  { id: "trader", position: { x: 0, y: 0 }, data: { label: "Trader" }, style: nodeBase },
  { id: "lp", position: { x: 200, y: 0 }, data: { label: "LP" }, style: nodeBase },
  { id: "keeper", position: { x: 400, y: 0 }, data: { label: "Keeper" }, style: nodeBase },
  // Row 1 — Core
  { id: "market", position: { x: 0, y: 120 }, data: { label: "perp-market\nTrading Engine" }, style: nodeCore },
  { id: "vault", position: { x: 200, y: 120 }, data: { label: "perp-vault\nLP Vault" }, style: nodeCore },
  { id: "liquidation", position: { x: 400, y: 120 }, data: { label: "perp-liquidation" }, style: { ...nodeBase, color: "#f47260" } },
  // Row 2 — Supporting
  { id: "oracle", position: { x: -60, y: 260 }, data: { label: "Oracle (Pyth)" }, style: { ...nodeSmall, color: "#f4c542" } },
  { id: "funding", position: { x: 110, y: 260 }, data: { label: "perp-funding" }, style: nodeSmall },
  { id: "plp", position: { x: 260, y: 260 }, data: { label: "pLP Token\nSIP-010" }, style: nodeSmall },
  { id: "insurance", position: { x: 400, y: 260 }, data: { label: "Insurance Fund" }, style: nodeSmall },
  // Row 3 — Utility
  { id: "math", position: { x: 180, y: 360 }, data: { label: "perp-math" }, style: { ...nodeSmall, borderColor: oliveDim + "30", color: oliveDim } },
];

const edgeBase = { style: { stroke: oliveDim + "60", strokeDasharray: "4 4" }, markerEnd: { type: MarkerType.ArrowClosed, color: oliveDim + "60" } };
const edgeAnimated = { ...edgeBase, animated: true, style: { stroke: oliveDim + "80" }, markerEnd: { type: MarkerType.ArrowClosed, color: oliveDim + "80" } };

const rfEdges: Edge[] = [
  { id: "e1", source: "trader", target: "market", ...edgeAnimated },
  { id: "e2", source: "lp", target: "vault", ...edgeAnimated },
  { id: "e3", source: "keeper", target: "liquidation", ...edgeAnimated },
  { id: "e4", source: "market", target: "vault", ...edgeAnimated },
  { id: "e5", source: "market", target: "oracle", ...edgeBase },
  { id: "e6", source: "market", target: "funding", ...edgeBase },
  { id: "e7", source: "vault", target: "plp", ...edgeBase },
  { id: "e8", source: "liquidation", target: "market", ...edgeBase },
  { id: "e9", source: "liquidation", target: "insurance", ...edgeBase },
  { id: "e10", source: "math", target: "market", ...edgeBase, style: { stroke: oliveDim + "25", strokeDasharray: "2 4" } },
];

// ─── Section nav for horizontal scrollbar card ───────────────────

const sectionNav = [
  { id: "overview", title: "Overview", showCard: true },
  { id: "architecture", title: "Architecture", showCard: true },
  { id: "trade-flow", title: "Trade Flow", showCard: true },
  { id: "vault-flow", title: "Vault Flow", showCard: true },
  { id: "liquidation-flow", title: "Liquidation Flow", showCard: true },
  { id: "contracts", title: "Contracts", showCard: true },
  { id: "math-fees", title: "Math & Fees", showCard: true },
  { id: "risks", title: "Risks", showCard: true },
  { id: "faq", title: "FAQ", showCard: true },
];

// ─── Horizontal scrollbar (Skiper1 inspired) ─────────────────────

function DocsScrollBar({ activeSection }: { activeSection: number }) {
  const { scrollYProgress } = useScroll();
  const [barRef, bounds] = useMeasure();
  const translateX = useTransform(scrollYProgress, [0, 1], [0, bounds.width - 1.5]);
  const [isDragging, setIsDragging] = useState(false);
  const [ghost, setGhost] = useState(-20);
  const [hovering, setHovering] = useState(false);
  const trackRef = useRef<HTMLDivElement>(null);
  const dragControls = useDragControls();
  const handleX = useMotionValue(0);

  useEffect(() => {
    if (!isDragging) {
      const unsub = translateX.on("change", (v) => handleX.set(v));
      return () => unsub();
    }
  }, [isDragging, translateX, handleX]);

  const onBarClick = (e: React.MouseEvent) => {
    if (!trackRef.current || isDragging) return;
    const pos = Math.max(0, Math.min(1, (e.clientX - bounds.left) / bounds.width));
    window.scrollTo({ top: (document.documentElement.scrollHeight - window.innerHeight) * pos, behavior: "instant" });
  };

  const onDrag = (_: MouseEvent, info: { point: { x: number } }) => {
    if (!trackRef.current) return;
    const x = Math.max(0, Math.min(info.point.x - bounds.left, bounds.width));
    handleX.set(x);
    window.scrollTo({ top: (document.documentElement.scrollHeight - window.innerHeight) * (x / bounds.width), behavior: "instant" });
  };

  const bars = useMemo(() => [...Array(40)].map((_, i) => (
    <motion.div
      key={i}
      initial={{ opacity: 0.15 }}
      animate={{ opacity: i % 5 === 0 ? 0.6 : 0.15 }}
      transition={{ duration: 0.2, delay: i % 5 === 0 ? (i / 5) * 0.05 : 0 }}
      className="h-[15px] w-[1px]"
      style={{ backgroundColor: "var(--color-olive)" }}
    />
  )), []);

  return (
    <div className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2">
      {/* Section label card */}
      <AnimatePresence mode="popLayout">
        <motion.div
          key={activeSection}
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "100%", opacity: 0 }}
          transition={{ duration: 0.4, bounce: 0, type: "spring" }}
          className="mb-2 rounded-xl px-4 py-2"
          style={{ backgroundColor: "var(--color-surface)", border: `1px solid ${oliveDim}30` }}
        >
          <span className="text-[9px] uppercase tracking-wider" style={{ color: oliveDim }}>
            {String(activeSection + 1).padStart(2, "0")} //
          </span>{" "}
          <span className="text-[10px] font-bold" style={{ color: "var(--color-brand)" }}>
            {sectionNav[activeSection]?.title}
          </span>
        </motion.div>
      </AnimatePresence>

      {/* Track */}
      <div className="cursor-grab rounded-xl px-4" style={{ backgroundColor: "var(--color-surface)", border: `1px solid ${oliveDim}25` }}>
        <div ref={barRef}>
          <div
            ref={trackRef}
            className="relative flex h-10 items-center justify-center gap-1.5 overflow-hidden"
            onClick={onBarClick}
            onMouseEnter={() => setHovering(true)}
            onMouseLeave={() => setHovering(false)}
            onMouseMove={(e) => !isDragging && setGhost(Math.max(0, Math.min(e.clientX - bounds.left, bounds.width - 6)))}
          >
            {bars}
            {hovering && !isDragging && (
              <div className="absolute h-6 w-1.5 rounded-full" style={{ left: ghost, backgroundColor: "var(--color-brand)", opacity: 0.25 }} />
            )}
            <motion.div
              layout drag="x" dragControls={dragControls} dragConstraints={trackRef} dragElastic={0} dragMomentum={false}
              onDragStart={() => setIsDragging(true)} onDrag={onDrag} onDragEnd={() => setIsDragging(false)}
              className="absolute left-0 h-6 w-1.5 cursor-grab rounded-full active:cursor-grabbing"
              style={{ x: handleX, backgroundColor: "var(--color-brand)" }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Grouped sidebar nav ─────────────────────────────────────────

const navGroups = [
  { group: "Overview", items: [{ id: "overview", label: "Overview", idx: 0 }] },
  { group: "How It Works", items: [
    { id: "architecture", label: "Architecture", idx: 1 },
    { id: "trade-flow", label: "Trade Flow", idx: 2 },
    { id: "vault-flow", label: "Vault Flow", idx: 3 },
    { id: "liquidation-flow", label: "Liquidation Flow", idx: 4 },
  ]},
  { group: "Reference", items: [
    { id: "contracts", label: "Contracts", idx: 5 },
    { id: "math-fees", label: "Math & Fees", idx: 6 },
  ]},
  { group: "Safety", items: [
    { id: "risks", label: "Risks", idx: 7 },
    { id: "faq", label: "FAQ", idx: 8 },
  ]},
];

// ─── Docs page ───────────────────────────────────────────────────

export default function Docs() {
  const [active, setActive] = useState(0);

  return (
    <div className="flex min-h-screen w-screen" style={{ backgroundColor: "var(--color-surface)", fontFamily: "var(--font-mono)" }}>
      {/* Trade sidebar */}
      <div className="sticky top-0 h-screen">
        <Sidebar />
      </div>

      {/* Docs sidebar (sticky nav) */}
      <aside className="sticky top-0 hidden h-screen w-56 shrink-0 flex-col overflow-y-auto border-r py-6 pl-5 pr-3 md:flex" style={{ borderColor: oliveDim + "25" }}>
        <div className="mb-8">
          <div className="text-xs font-bold uppercase tracking-[0.15em]" style={{ color: "var(--color-brand)", fontFamily: "var(--font-display)" }}>PerpStacks</div>
          <div className="mt-0.5 text-[9px] uppercase tracking-wider" style={{ color: oliveDim }}>Documentation</div>
        </div>

        <nav className="border-l" style={{ borderColor: oliveDim + "15" }}>
          {navGroups.map((group) => (
            <div key={group.group} className="mb-4">
              <div className="mb-1.5 pl-4 text-[8px] font-bold uppercase tracking-[0.3em]" style={{ color: oliveDim }}>{group.group}</div>
              <ul className="space-y-0.5">
                {group.items.map((item) => (
                  <li key={item.id} className="relative">
                    <a href={`#${item.id}`} className="flex items-center gap-2 py-1 pl-4 text-[11px] transition-opacity" style={{ color: active === item.idx ? "var(--color-olive)" : oliveDim, opacity: active === item.idx ? 1 : 0.5 }}>
                      {active === item.idx && (
                        <motion.span layoutId="docs-active" className="absolute -left-px top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full" style={{ backgroundColor: "var(--color-brand)" }} transition={{ type: "spring", stiffness: 400, damping: 30 }} />
                      )}
                      <span className="text-[9px] tabular-nums" style={{ color: active === item.idx ? "var(--color-brand)" : oliveDim + "50" }}>{String(item.idx + 1).padStart(2, "0")}</span>
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </aside>

      {/* Main content */}
      <main className="min-w-0 flex-1 pb-24">
        <div className="mx-auto max-w-3xl space-y-24 px-8 py-12 pb-[50vh]">

          {/* 1. Overview */}
          <DocSection id="overview" index={0} setActive={setActive}>
            <SectionLabel>01 // Overview</SectionLabel>
            <SectionTitle>What is PerpStacks?</SectionTitle>
            <Paragraph>PerpStacks is a decentralized perpetual futures exchange built on Stacks, the Bitcoin L2. Trade BTC with up to 50x leverage using oracle-based execution at real-time Pyth prices. No orderbook, no slippage up to OI caps — the vault is your counterparty.</Paragraph>
            <div className="mt-8 flex rounded-xl border" style={{ borderColor: oliveDim + "35" }}>
              <StatCard value="50x" label="Max Leverage" /><StatCard value="0.1%" label="Trading Fee" /><StatCard value="12" label="Contracts" /><StatCard value="64" label="Unit Tests" /><StatCard value="0" label="Server Trips" />
            </div>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              <FeatureCard icon={<svg width="24" height="24" viewBox="0 0 16 16" fill="none"><rect x="2" y="7" width="12" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.5" /><path d="M5 7V5a3 3 0 0 1 6 0v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>} title="Bitcoin-Secured" body="Settled on Bitcoin via Stacks. Your positions are as secure as Bitcoin itself." />
              <FeatureCard icon={<svg width="24" height="24" viewBox="0 0 16 16" fill="none"><path d="M8 1L3 9H7.5L6.5 15L13 7H8.5L10 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>} title="Oracle Execution" body="Trades execute at Pyth oracle prices. Zero price impact, zero slippage." />
              <FeatureCard icon={<svg width="24" height="24" viewBox="0 0 16 16" fill="none"><rect x="3" y="3" width="10" height="3" rx="0.5" stroke="currentColor" strokeWidth="1.5" /><rect x="3" y="8" width="10" height="3" rx="0.5" stroke="currentColor" strokeWidth="1.5" /><path d="M7 13h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>} title="Clarity Smart Contracts" body="Written in Clarity 4 — decidable, no reentrancy, no runtime surprises." />
            </div>
            <div className="mt-10">
              <h3 className="mb-4 text-lg font-bold" style={{ color: "var(--color-olive)" }}>Why oracle-based, not vAMM?</h3>
              <ComparisonTable headers={["Aspect", "vAMM (Perp v1)", "Oracle-based (us)"]} rows={[["Price source", "x*y=k curve", "Pyth oracle"], ["Slippage", "High on large trades", "Zero up to OI cap"], ["Math complexity", "Overflow-prone", "Simple fixed-point"], ["Price impact", "Proportional to size", "None"], ["Implementation", "Abandoned", "Used by GMX, Jupiter"]]} />
            </div>
          </DocSection>

          {/* 2. Architecture — ReactFlow */}
          <DocSection id="architecture" index={1} setActive={setActive}>
            <SectionLabel>02 // Architecture</SectionLabel>
            <SectionTitle>System Architecture</SectionTitle>
            <Paragraph>12 Clarity smart contracts. Three actors: Traders, LPs, Keepers. Click nodes to explore.</Paragraph>
            <div className="mt-6 overflow-hidden rounded-xl border" style={{ borderColor: oliveDim + "35", height: 460 }}>
              <ReactFlow
                nodes={rfNodes}
                edges={rfEdges}
                fitView
                fitViewOptions={{ padding: 0.3 }}
                proOptions={{ hideAttribution: true }}
                nodesDraggable={false}
                nodesConnectable={false}
                panOnDrag
                zoomOnScroll={false}
                style={{ background: "#0b100d" }}
              >
                <Background color={oliveDim + "10"} gap={24} size={1} />
              </ReactFlow>
            </div>
          </DocSection>

          {/* 3-5. Flows */}
          {[
            { id: "trade-flow", idx: 2, label: "03 // Trade Flow", title: "How Trading Works", color: "var(--color-brand)", steps: [
              { t: "Connect Wallet", d: "Connect Leather or Xverse via @stacks/connect." },
              { t: "Select Market", d: "Choose BTC-USD. Set collateral, leverage, direction." },
              { t: "Submit Transaction", d: "open-position called. Collateral transferred to vault." },
              { t: "Position Created", d: "Stored on-chain. OI increases. Vault reserves liquidity." },
              { t: "Price Moves", d: "PnL calculated in real-time from oracle prices." },
              { t: "Close Position", d: "PnL settled. Fees deducted. Vault pays trader." },
              { t: "Done", d: "Funds returned to wallet. Net profit after all fees." },
            ]},
            { id: "vault-flow", idx: 3, label: "04 // Vault Flow", title: "How the Vault Works", color: "var(--color-success)", callout: true, steps: [
              { t: "LP Deposits", d: "Deposit STX. Receive pLP tokens at current LP price." },
              { t: "Vault is Counterparty", d: "Trader collateral flows into vault. TVL increases." },
              { t: "Fees Accumulate", d: "0.1% open/close fees. 70% to LPs, 30% to protocol." },
              { t: "LP Token Appreciates", d: "LP price = total_deposits / total_supply." },
              { t: "LP Withdraws", d: "After cooldown, burn pLP for STX at current price." },
            ]},
            { id: "liquidation-flow", idx: 4, label: "05 // Liquidation Flow", title: "How Liquidation Works", color: "var(--color-danger)", steps: [
              { t: "Position Opens", d: "50x long. Collateral: $100, Size: $5,000." },
              { t: "Price Drops", d: "Margin ratio drops below 1% maintenance." },
              { t: "Keeper Detects", d: "Calls is-liquidatable. Estimates keeper reward." },
              { t: "Liquidation Executes", d: "Reward to keeper, penalty to insurance, position deleted." },
              { t: "Rewards Distributed", d: "Keeper + insurance fund receive their shares." },
            ]},
          ].map((flow) => (
            <DocSection key={flow.id} id={flow.id} index={flow.idx} setActive={setActive}>
              <SectionLabel>{flow.label}</SectionLabel>
              <SectionTitle>{flow.title}</SectionTitle>
              <div className="space-y-3">
                {flow.steps.map((s, i) => <StepCard key={i} step={i + 1} title={s.t} desc={s.d} color={flow.color} />)}
              </div>
              {"callout" in flow && flow.callout && (
                <div className="mt-4"><Callout color="var(--color-danger)" label="LP Risk">The vault is counterparty to ALL trades. If traders are net profitable, LP token value decreases.</Callout></div>
              )}
            </DocSection>
          ))}

          {/* 6. Contracts */}
          <DocSection id="contracts" index={5} setActive={setActive}>
            <SectionLabel>06 // Contracts</SectionLabel>
            <SectionTitle>Smart Contracts Reference</SectionTitle>
            <div className="mt-6 rounded-xl border" style={{ borderColor: oliveDim + "35" }}>
              <div className="flex gap-4 px-5 py-3 text-[9px] font-bold uppercase tracking-wider" style={{ color: oliveDim, backgroundColor: oliveDim + "08" }}>
                <span className="w-40 shrink-0">Contract</span><span className="flex-1">Purpose</span>
              </div>
              {[
                { n: "perp-math", p: "Fixed-point arithmetic", f: "fp-mul, fp-div, signed-sub", d: "none" },
                { n: "perp-oracle", p: "Oracle wrapper", f: "get-price, is-price-fresh", d: "mock-oracle" },
                { n: "perp-vault-token", p: "SIP-010 LP token", f: "mint, burn, transfer", d: "none" },
                { n: "perp-vault", p: "GMX-style LP vault", f: "deposit, withdraw, pay-trader", d: "perp-vault-token" },
                { n: "perp-market", p: "Core trading engine", f: "open-position, close-position", d: "oracle, vault, fees" },
                { n: "perp-funding", p: "OI-skew funding", f: "settle-funding, get-rate", d: "perp-market" },
                { n: "perp-liquidation", p: "Liquidation engine", f: "liquidate, check-liquidatable", d: "market, vault" },
                { n: "perp-insurance", p: "Bad debt coverage", f: "receive-penalty, cover-bad-debt", d: "perp-vault" },
              ].map((c) => <ContractRow key={c.n} name={c.n} purpose={c.p} functions={c.f} deps={c.d} />)}
            </div>
          </DocSection>

          {/* 7. Math & Fees — with KaTeX */}
          <DocSection id="math-fees" index={6} setActive={setActive}>
            <SectionLabel>07 // Math & Fees</SectionLabel>
            <SectionTitle>Formulas & Fee Structure</SectionTitle>
            <Paragraph>All values use 8-decimal fixed-point (SCALE = 100,000,000).</Paragraph>

            <div className="mt-8 grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border p-5" style={{ borderColor: oliveDim + "35" }}>
                <div className="mb-3 text-sm font-bold" style={{ color: "var(--color-brand)" }}>Long PnL</div>
                <div className="overflow-x-auto rounded-lg px-4 py-3" style={{ backgroundColor: oliveDim + "12" }}>
                  <Tex tex="PnL = \text{size} \times \frac{\text{current} - \text{entry}}{\text{entry}}" display />
                </div>
              </div>
              <div className="rounded-xl border p-5" style={{ borderColor: oliveDim + "35" }}>
                <div className="mb-3 text-sm font-bold" style={{ color: "var(--color-brand)" }}>Short PnL</div>
                <div className="overflow-x-auto rounded-lg px-4 py-3" style={{ backgroundColor: oliveDim + "12" }}>
                  <Tex tex="PnL = \text{size} \times \frac{\text{entry} - \text{current}}{\text{entry}}" display />
                </div>
              </div>
            </div>

            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div className="rounded-xl border p-5" style={{ borderColor: oliveDim + "35" }}>
                <div className="mb-3 text-sm font-bold" style={{ color: "var(--color-brand)" }}>Margin Ratio</div>
                <div className="overflow-x-auto rounded-lg px-4 py-3" style={{ backgroundColor: oliveDim + "12" }}>
                  <Tex tex="\text{ratio} = \frac{\text{collateral} + PnL - \text{fees}}{\text{size}}" display />
                </div>
              </div>
              <div className="rounded-xl border p-5" style={{ borderColor: oliveDim + "35" }}>
                <div className="mb-3 text-sm font-bold" style={{ color: "var(--color-brand)" }}>Funding Rate</div>
                <div className="overflow-x-auto rounded-lg px-4 py-3" style={{ backgroundColor: oliveDim + "12" }}>
                  <Tex tex="\text{rate} = \frac{OI_{\text{long}} - OI_{\text{short}}}{OI_{\text{long}} + OI_{\text{short}}} \times r_{\text{base}}" display />
                </div>
              </div>
            </div>

            <div className="mt-8">
              <h3 className="mb-4 text-lg font-bold" style={{ color: "var(--color-olive)" }}>Fee Schedule</h3>
              <ComparisonTable headers={["Fee", "Rate", "When", "Example ($1M)"]} rows={[
                ["Open fee", "0.1%", "Opening", "$1,000"],
                ["Close fee", "0.1%", "Closing", "$1,000"],
                ["Borrow fee", "0.01%/block", "Per block", "$100/block"],
                ["Liq. penalty", "5%", "Liquidation", "$5,000"],
                ["Keeper reward", "1%", "Liquidation", "$1,000"],
                ["Protocol", "30% of fees", "Always", "70% to LPs"],
              ]} />
            </div>
          </DocSection>

          {/* 8. Risks */}
          <DocSection id="risks" index={7} setActive={setActive}>
            <SectionLabel>08 // Risks</SectionLabel>
            <SectionTitle>Risk Disclosures</SectionTitle>
            <div className="grid gap-4 md:grid-cols-2">
              <RiskCard severity="yellow" title="Smart Contract Risk" body="Unaudited. 64 unit tests + 7 fuzz suites, but undiscovered vulnerabilities may exist." />
              <RiskCard severity="yellow" title="Oracle Risk" body="Pyth prices. Stale/manipulated data could cause incorrect execution." />
              <RiskCard severity="orange" title="Liquidity Risk" body="Vault may lack liquidity. Utilization >90% restricts positions." />
              <RiskCard severity="red" title="Leverage Risk" body="50x = 2% move wipes position. Automatic, irreversible liquidation." />
              <RiskCard severity="orange" title="LP Risk" body="LPs are counterparty. Net profitable traders = LP losses." />
              <RiskCard severity="yellow" title="Funding Risk" body="OI imbalance causes significant funding payments on long-held positions." />
            </div>
          </DocSection>

          {/* 9. FAQ */}
          <DocSection id="faq" index={8} setActive={setActive}>
            <SectionLabel>09 // FAQ</SectionLabel>
            <SectionTitle>Frequently Asked Questions</SectionTitle>
            <FaqItem q="What assets can I trade?" a="Currently BTC-USD. STX-USD is built but not activated." />
            <FaqItem q="Maximum leverage?" a="50x. A 2% adverse move at 50x = 100% loss. Start with 2-5x." />
            <FaqItem q="How are fees calculated?" a="0.1% of notional on open and close. Borrow fee 0.01%/block." />
            <FaqItem q="What happens if I get liquidated?" a="Below 1% margin, any keeper liquidates. You lose collateral minus rewards." />
            <FaqItem q="How does the vault earn?" a="70% of all trading fees. Volume = APR." />
            <FaqItem q="Cooldown period?" a="72 blocks (~6 min). Prevents flash-loan attacks." />
            <FaqItem q="Is this audited?" a="No. 64 unit tests, 7 fuzz suites. No external audit yet." />
            <FaqItem q="Insurance fund?" a="5% of liquidation collateral. Covers bad debt." />
            <FaqItem q="Funding rate?" a="Periodic longs/shorts payment. ~1 hour intervals, capped 0.1%." />
            <FaqItem q="Multiple positions?" a="Up to 5 per wallet across all markets." />
          </DocSection>

        </div>
      </main>

      {/* Horizontal scrollbar at bottom */}
      <DocsScrollBar activeSection={active} />
    </div>
  );
}
