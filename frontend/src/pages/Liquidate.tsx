import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import Sidebar from "./trade/Sidebar";
import { GradientCard } from "./dashboard/GradientCard";
import WalletBadge from "../components/WalletBadge";

const oliveDim = "#4a5340";

// ─── Mock at-risk positions ──────────────────────────────────────

const generatePositions = () => [
  { id: "POS-0042", owner: "SP2J...K4M8", market: "BTC-USD", side: "Long", size: "$45,000", collateral: "$9,000", margin: 0.6, liqPrice: "$63,200", reward: "90 STX" },
  { id: "POS-0089", owner: "SP3F...L2N9", market: "BTC-USD", side: "Short", size: "$28,000", collateral: "$5,600", margin: 0.9, liqPrice: "$71,400", reward: "56 STX" },
  { id: "POS-0103", owner: "SP1A...Q7R3", market: "STX-USD", side: "Long", size: "$12,000", collateral: "$2,400", margin: 1.8, liqPrice: "$1.92", reward: "24 STX" },
  { id: "POS-0117", owner: "SP4D...M5K1", market: "BTC-USD", side: "Long", size: "$62,000", collateral: "$12,400", margin: 2.4, liqPrice: "$61,800", reward: "124 STX" },
  { id: "POS-0128", owner: "SP2R...N8T6", market: "STX-USD", side: "Short", size: "$8,000", collateral: "$1,600", margin: 3.2, liqPrice: "$2.45", reward: "16 STX" },
  { id: "POS-0134", owner: "SP5G...P3J7", market: "BTC-USD", side: "Short", size: "$35,000", collateral: "$7,000", margin: 4.1, liqPrice: "$72,100", reward: "70 STX" },
  { id: "POS-0156", owner: "SP1K...W2X4", market: "STX-USD", side: "Long", size: "$5,500", collateral: "$1,100", margin: 5.8, liqPrice: "$1.88", reward: "11 STX" },
  { id: "POS-0171", owner: "SP3M...Y9Z2", market: "BTC-USD", side: "Long", size: "$22,000", collateral: "$4,400", margin: 7.2, liqPrice: "$59,400", reward: "44 STX" },
  { id: "POS-0189", owner: "SP6B...H4L8", market: "STX-USD", side: "Short", size: "$15,000", collateral: "$3,000", margin: 8.5, liqPrice: "$2.58", reward: "30 STX" },
];

function getMarginColor(ratio: number) {
  if (ratio < 1) return "var(--color-danger)";
  if (ratio < 5) return "var(--color-warning)";
  return "var(--color-success)";
}

function getMarginLabel(ratio: number) {
  if (ratio < 1) return "LIQUIDATABLE";
  if (ratio < 5) return "AT RISK";
  return "SAFE";
}

// ─── Liquidate page ──────────────────────────────────────────────

export default function Liquidate() {
  const [positions, setPositions] = useState(generatePositions);
  const [filter, setFilter] = useState<"all" | "liquidatable">("all");
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastRefresh, setLastRefresh] = useState(Date.now());
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [liquidating, setLiquidating] = useState<string | null>(null);

  // Auto-refresh every 10s
  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(() => {
      setPositions(generatePositions().map((p) => ({
        ...p,
        margin: Math.max(0.1, p.margin + (Math.random() - 0.5) * 0.4),
      })));
      setLastRefresh(Date.now());
    }, 10000);
    return () => clearInterval(id);
  }, [autoRefresh]);

  const filtered = filter === "liquidatable"
    ? positions.filter((p) => p.margin < 1).sort((a, b) => a.margin - b.margin)
    : [...positions].sort((a, b) => a.margin - b.margin);

  const liquidatableCount = positions.filter((p) => p.margin < 1).length;

  const handleLiquidate = (id: string) => {
    setLiquidating(id);
    setTimeout(() => {
      setPositions((prev) => prev.filter((p) => p.id !== id));
      setLiquidating(null);
      setExpandedId(null);
    }, 1500);
  };

  return (
    <div
      className="flex h-screen w-screen overflow-hidden"
      style={{ backgroundColor: "var(--color-surface)", fontFamily: "var(--font-mono)" }}
    >
      <Sidebar />

      <div className="flex min-h-0 flex-1 flex-col">
        {/* Top bar */}
        <div className="flex shrink-0 items-center justify-between border-b px-6 py-2.5" style={{ borderColor: oliveDim + "30" }}>
          <div className="flex items-center gap-4">
            <h1 className="text-sm font-bold" style={{ color: "var(--color-brand)" }}>Liquidation Keeper</h1>
            <div className="h-3 w-px" style={{ backgroundColor: oliveDim + "30" }} />
            <span className="text-[10px]" style={{ color: "var(--color-olive-dim)" }}>Monitor & Liquidate</span>
          </div>
          <div className="flex items-center gap-3">
            {/* Auto refresh toggle */}
            <button
              onClick={() => setAutoRefresh(!autoRefresh)}
              className="flex items-center gap-2 rounded-lg px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider transition-colors"
              style={{
                backgroundColor: autoRefresh ? "var(--color-success)" + "15" : oliveDim + "15",
                color: autoRefresh ? "var(--color-success)" : "var(--color-olive-dim)",
              }}
            >
              <div className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: autoRefresh ? "var(--color-success)" : "var(--color-olive-dim)" }} />
              {autoRefresh ? "Live" : "Paused"}
            </button>
            <span className="text-[9px]" style={{ color: "var(--color-olive-dim)" }}>
              Last: {new Date(lastRefresh).toLocaleTimeString()}
            </span>
            <div className="h-3 w-px" style={{ backgroundColor: oliveDim + "30" }} />
            <WalletBadge />
          </div>
        </div>

        {/* Content */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-6xl space-y-4 p-5 pb-10">

            {/* Keeper stats */}
            <div className="grid gap-3 md:grid-cols-4">
              <GradientCard>
                <div className="p-4">
                  <div className="text-[9px] uppercase tracking-wider" style={{ color: "var(--color-olive-dim)" }}>Your Liquidations</div>
                  <div className="mt-1 text-2xl font-bold" style={{ color: "var(--color-olive)" }}>7</div>
                </div>
              </GradientCard>
              <GradientCard>
                <div className="p-4">
                  <div className="text-[9px] uppercase tracking-wider" style={{ color: "var(--color-olive-dim)" }}>Total Rewards</div>
                  <div className="mt-1 text-2xl font-bold" style={{ color: "var(--color-success)" }}>142 STX</div>
                </div>
              </GradientCard>
              <GradientCard>
                <div className="p-4">
                  <div className="text-[9px] uppercase tracking-wider" style={{ color: "var(--color-olive-dim)" }}>Insurance Fund</div>
                  <div className="mt-1 text-2xl font-bold" style={{ color: "var(--color-olive)" }}>$124,500</div>
                </div>
              </GradientCard>
              <GradientCard>
                <div className="p-4">
                  <div className="text-[9px] uppercase tracking-wider" style={{ color: "var(--color-olive-dim)" }}>Liquidatable Now</div>
                  <div className="mt-1 text-2xl font-bold" style={{ color: liquidatableCount > 0 ? "var(--color-danger)" : "var(--color-olive-dim)" }}>
                    {liquidatableCount}
                  </div>
                  {liquidatableCount > 0 && (
                    <motion.div
                      className="mt-1 h-1 w-8 rounded-full"
                      style={{ backgroundColor: "var(--color-danger)" }}
                      animate={{ opacity: [1, 0.3, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    />
                  )}
                </div>
              </GradientCard>
            </div>

            {/* Filter bar */}
            <div className="flex items-center justify-between">
              <div className="flex gap-1 rounded-xl p-0.5" style={{ backgroundColor: oliveDim + "20" }}>
                {(["all", "liquidatable"] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className="relative rounded-lg px-5 py-2 text-[10px] font-bold uppercase tracking-wider"
                    style={{ color: filter === f ? "var(--color-brand)" : "var(--color-olive-dim)" }}
                  >
                    {filter === f && (
                      <motion.div layoutId="liq-filter" className="absolute inset-0 rounded-lg" style={{ backgroundColor: oliveDim + "50" }} />
                    )}
                    <span className="relative z-10">
                      {f === "all" ? `All (${positions.length})` : `Liquidatable (${liquidatableCount})`}
                    </span>
                  </button>
                ))}
              </div>
              <span className="text-[9px]" style={{ color: "var(--color-olive-dim)" }}>
                Sorted by margin ratio (lowest first)
              </span>
            </div>

            {/* Positions list — expandable cards */}
            <div className="space-y-2">
              <AnimatePresence>
                {filtered.map((pos) => {
                  const isExpanded = expandedId === pos.id;
                  const isLiquidatable = pos.margin < 1;
                  const color = getMarginColor(pos.margin);
                  const label = getMarginLabel(pos.margin);

                  return (
                    <motion.div
                      key={pos.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -50, transition: { duration: 0.3 } }}
                      className="overflow-hidden rounded-xl border"
                      style={{ borderColor: isLiquidatable ? "var(--color-danger)" + "60" : oliveDim + "50" }}
                    >
                      {/* Row — click to expand */}
                      <button
                        onClick={() => setExpandedId(isExpanded ? null : pos.id)}
                        className="flex w-full items-center gap-4 px-5 py-3 text-left transition-colors"
                        style={{ backgroundColor: isLiquidatable ? "var(--color-danger)" + "05" : "transparent" }}
                      >
                        {/* Status indicator */}
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" style={{ backgroundColor: color + "15" }}>
                          <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
                        </div>

                        {/* Info */}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-bold" style={{ color: "var(--color-olive)" }}>{pos.id}</span>
                            <span className="rounded px-1.5 py-0.5 text-[9px] font-bold uppercase" style={{
                              color: pos.side === "Long" ? "var(--color-success)" : "var(--color-danger)",
                              backgroundColor: (pos.side === "Long" ? "var(--color-success)" : "var(--color-danger)") + "15",
                            }}>{pos.side}</span>
                            <span className="text-[10px]" style={{ color: "var(--color-olive-dim)" }}>{pos.market}</span>
                          </div>
                          <div className="mt-0.5 flex items-center gap-4 text-[10px]" style={{ color: "var(--color-olive-dim)" }}>
                            <span>Size: {pos.size}</span>
                            <span>Owner: {pos.owner}</span>
                          </div>
                        </div>

                        {/* Margin + label */}
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <div className="text-xs font-bold tabular-nums" style={{ color }}>{pos.margin.toFixed(1)}%</div>
                            <div className="text-[8px] font-bold uppercase tracking-wider" style={{ color }}>{label}</div>
                          </div>
                          {/* Margin bar */}
                          <div className="h-8 w-1 overflow-hidden rounded-full" style={{ backgroundColor: oliveDim + "30" }}>
                            <div className="w-full rounded-full" style={{ height: `${Math.min(pos.margin * 10, 100)}%`, backgroundColor: color, transition: "height 0.5s" }} />
                          </div>
                        </div>

                        {/* Chevron */}
                        <motion.svg
                          width="14" height="14" viewBox="0 0 16 16" fill="none"
                          style={{ color: "var(--color-olive-dim)" }}
                          animate={{ rotate: isExpanded ? 180 : 0 }}
                        >
                          <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </motion.svg>
                      </button>

                      {/* Expanded details */}
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25, ease: [0.23, 1, 0.32, 1] }}
                            className="overflow-hidden"
                          >
                            <div className="border-t px-5 py-4" style={{ borderColor: oliveDim + "20" }}>
                              <div className="grid gap-3 md:grid-cols-3">
                                {/* Position details */}
                                <div className="rounded-lg border p-3" style={{ borderColor: oliveDim + "50" }}>
                                  <div className="mb-2 text-[9px] font-bold uppercase tracking-wider" style={{ color: "var(--color-brand)" }}>Position Details</div>
                                  <div className="space-y-1.5">
                                    {[
                                      { l: "Position ID", v: pos.id },
                                      { l: "Owner", v: pos.owner },
                                      { l: "Market", v: pos.market },
                                      { l: "Side", v: pos.side },
                                      { l: "Size", v: pos.size },
                                      { l: "Collateral", v: pos.collateral },
                                    ].map((r) => (
                                      <div key={r.l} className="flex justify-between text-[10px]">
                                        <span style={{ color: "var(--color-olive-dim)" }}>{r.l}</span>
                                        <span className="font-bold" style={{ color: "var(--color-olive)" }}>{r.v}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                {/* Risk metrics */}
                                <div className="rounded-lg border p-3" style={{ borderColor: oliveDim + "50" }}>
                                  <div className="mb-2 text-[9px] font-bold uppercase tracking-wider" style={{ color: "var(--color-brand)" }}>Risk Metrics</div>
                                  <div className="space-y-1.5">
                                    {[
                                      { l: "Margin Ratio", v: `${pos.margin.toFixed(2)}%`, c: color },
                                      { l: "Liq. Price", v: pos.liqPrice, c: "var(--color-olive)" },
                                      { l: "Status", v: label, c: color },
                                    ].map((r) => (
                                      <div key={r.l} className="flex justify-between text-[10px]">
                                        <span style={{ color: "var(--color-olive-dim)" }}>{r.l}</span>
                                        <span className="font-bold" style={{ color: r.c }}>{r.v}</span>
                                      </div>
                                    ))}
                                  </div>
                                  {/* Margin visual */}
                                  <div className="mt-3 h-2 w-full overflow-hidden rounded-full" style={{ backgroundColor: oliveDim + "30" }}>
                                    <motion.div
                                      className="h-full rounded-full"
                                      style={{ backgroundColor: color }}
                                      initial={{ width: 0 }}
                                      animate={{ width: `${Math.min(pos.margin * 10, 100)}%` }}
                                    />
                                  </div>
                                </div>

                                {/* Action */}
                                <div className="flex flex-col rounded-lg border p-3" style={{ borderColor: oliveDim + "50" }}>
                                  <div className="flex-1">
                                    <div className="text-[9px] font-bold uppercase tracking-wider" style={{ color: "var(--color-brand)" }}>Keeper Reward</div>
                                    <div className="mt-1 text-xl font-bold" style={{ color: "var(--color-success)" }}>{pos.reward}</div>
                                    <div className="text-[9px]" style={{ color: "var(--color-olive-dim)" }}>1% of collateral</div>
                                  </div>

                                  <motion.button
                                    onClick={() => handleLiquidate(pos.id)}
                                    disabled={!isLiquidatable || liquidating === pos.id}
                                    className="mt-3 w-full rounded-xl py-3 text-xs font-bold uppercase tracking-wider"
                                    style={{
                                      backgroundColor: isLiquidatable ? "var(--color-danger)" : oliveDim + "25",
                                      color: isLiquidatable ? "white" : "var(--color-olive-dim)",
                                      cursor: isLiquidatable ? "pointer" : "not-allowed",
                                    }}
                                    whileTap={isLiquidatable ? { scale: 0.97 } : {}}
                                  >
                                    {liquidating === pos.id ? (
                                      <motion.span
                                        animate={{ opacity: [1, 0.4, 1] }}
                                        transition={{ duration: 0.8, repeat: Infinity }}
                                      >
                                        Liquidating...
                                      </motion.span>
                                    ) : isLiquidatable ? (
                                      "Liquidate Position"
                                    ) : (
                                      "Not Liquidatable"
                                    )}
                                  </motion.button>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}
              </AnimatePresence>

              {filtered.length === 0 && (
                <div className="flex flex-col items-center gap-2 py-12">
                  <svg width="24" height="24" viewBox="0 0 16 16" fill="none" style={{ color: "var(--color-olive-dim)" }}>
                    <path d="M8 1L3 9H7.5L6.5 15L13 7H8.5L10 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span className="text-xs" style={{ color: "var(--color-olive-dim)" }}>No positions match the filter</span>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
