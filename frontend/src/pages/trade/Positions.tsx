import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";

const oliveDim = "#4a5340";

const tabs = ["Positions", "Open Orders", "Order History", "Trades"];

const mockPositions = [
  { id: 1, market: "BTC-USD", side: "Long", size: "$25,000", entry: "$67,500", mark: "$67,842", pnl: "+$342.50", margin: "5x", liq: "$54,000" },
  { id: 2, market: "STX-USD", side: "Short", size: "$5,000", entry: "$2.15", mark: "$2.12", pnl: "+$69.80", margin: "10x", liq: "$2.37" },
];

const mockOrders = [
  { id: 1, market: "BTC-USD", type: "Limit", side: "Long", price: "$66,000", size: "$10,000", filled: "0%", time: "10:22" },
  { id: 2, market: "STX-USD", type: "Stop", side: "Short", price: "$2.30", size: "$3,000", filled: "0%", time: "10:18" },
];

const mockOrderHistory = [
  { market: "BTC-USD", type: "Market", side: "Long", size: "$25,000", price: "$67,500", status: "Filled", time: "10:15" },
  { market: "STX-USD", type: "Limit", side: "Short", size: "$5,000", price: "$2.15", status: "Filled", time: "09:42" },
  { market: "BTC-USD", type: "Limit", side: "Long", size: "$8,000", price: "$65,000", status: "Cancelled", time: "08:55" },
];

const mockTrades = Array.from({ length: 32 }, (_, i) => ({
  market: i % 3 === 0 ? "STX" : "BTC",
  side: i % 2 === 0 ? "Long" : "Short",
  size: `$${(Math.random() * 20000 + 1000).toFixed(0)}`,
  price: i % 3 === 0 ? `$${(2 + Math.random() * 0.3).toFixed(2)}` : `$${(67000 + Math.random() * 1000).toFixed(0)}`,
  fee: `$${(Math.random() * 10 + 0.5).toFixed(2)}`,
  time: new Date(Date.now() - i * 180000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
}));

function Badge({ text, color }: { text: string; color: string }) {
  return (
    <span className="rounded px-1 py-0.5 text-[9px] font-bold uppercase" style={{ color, backgroundColor: color + "15" }}>
      {text}
    </span>
  );
}

export default function Positions() {
  const [activeTab, setActiveTab] = useState(0);
  const counts = [mockPositions.length, mockOrders.length, mockOrderHistory.length, mockTrades.length];

  return (
    <div className="flex h-full flex-col" style={{ fontFamily: "var(--font-mono)" }}>
      {/* Tab bar */}
      <div className="flex shrink-0 overflow-x-auto border-b" style={{ borderColor: oliveDim + "30" }}>
        {tabs.map((tab, i) => (
          <button
            key={tab}
            onClick={() => setActiveTab(i)}
            className="relative shrink-0 px-3 py-2 text-[10px] font-bold uppercase tracking-wider whitespace-nowrap transition-colors"
            style={{ color: activeTab === i ? "var(--color-brand)" : "var(--color-olive-dim)" }}
          >
            {activeTab === i && (
              <motion.div
                layoutId="positions-tab"
                className="absolute inset-x-0 bottom-0 h-[2px]"
                style={{ backgroundColor: "var(--color-brand)" }}
              />
            )}
            {tab} <span style={{ color: oliveDim + "60" }}>({counts[i]})</span>
          </button>
        ))}
      </div>

      {/* Scrollable table content */}
      <div className="min-h-0 flex-1 overflow-auto">
        <AnimatePresence mode="wait">
          {/* ── Positions ── */}
          {activeTab === 0 && (
            <motion.table key="pos" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full text-[10px]">
              <thead>
                <tr style={{ color: "var(--color-olive-dim)" }}>
                  <th className="sticky top-0 px-3 py-1.5 text-left font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Market</th>
                  <th className="sticky top-0 px-2 py-1.5 text-left font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Side</th>
                  <th className="sticky top-0 px-2 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Size</th>
                  <th className="sticky top-0 px-2 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Entry</th>
                  <th className="sticky top-0 px-2 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Mark</th>
                  <th className="sticky top-0 px-2 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}>PnL</th>
                  <th className="sticky top-0 px-2 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Lev</th>
                  <th className="sticky top-0 px-2 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Liq</th>
                  <th className="sticky top-0 px-3 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}></th>
                </tr>
              </thead>
              <tbody>
                {mockPositions.map((p) => (
                  <tr key={p.id} className="transition-colors hover:bg-[#4a534015]">
                    <td className="px-3 py-1.5 font-bold" style={{ color: "var(--color-olive)" }}>{p.market}</td>
                    <td className="px-2 py-1.5"><Badge text={p.side} color={p.side === "Long" ? "var(--color-success)" : "var(--color-danger)"} /></td>
                    <td className="px-2 py-1.5 text-right" style={{ color: "var(--color-olive)" }}>{p.size}</td>
                    <td className="px-2 py-1.5 text-right" style={{ color: "var(--color-olive)" }}>{p.entry}</td>
                    <td className="px-2 py-1.5 text-right" style={{ color: "var(--color-olive)" }}>{p.mark}</td>
                    <td className="px-2 py-1.5 text-right font-bold" style={{ color: p.pnl.startsWith("+") ? "var(--color-success)" : "var(--color-danger)" }}>{p.pnl}</td>
                    <td className="px-2 py-1.5 text-right" style={{ color: "var(--color-olive-dim)" }}>{p.margin}</td>
                    <td className="px-2 py-1.5 text-right" style={{ color: "var(--color-olive-dim)" }}>{p.liq}</td>
                    <td className="px-3 py-1.5 text-right">
                      <button className="rounded px-2 py-0.5 text-[9px] font-bold uppercase hover:text-[var(--color-brand)]" style={{ color: "var(--color-olive-dim)", backgroundColor: oliveDim + "20" }}>Close</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </motion.table>
          )}

          {/* ── Open Orders ── */}
          {activeTab === 1 && (
            <motion.table key="orders" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full text-[10px]">
              <thead>
                <tr style={{ color: "var(--color-olive-dim)" }}>
                  <th className="sticky top-0 px-3 py-1.5 text-left font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Market</th>
                  <th className="sticky top-0 px-2 py-1.5 text-left font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Type</th>
                  <th className="sticky top-0 px-2 py-1.5 text-left font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Side</th>
                  <th className="sticky top-0 px-2 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Price</th>
                  <th className="sticky top-0 px-2 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Size</th>
                  <th className="sticky top-0 px-2 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Filled</th>
                  <th className="sticky top-0 px-2 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Time</th>
                  <th className="sticky top-0 px-3 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}></th>
                </tr>
              </thead>
              <tbody>
                {mockOrders.map((o) => (
                  <tr key={o.id} className="transition-colors hover:bg-[#4a534015]">
                    <td className="px-3 py-1.5 font-bold" style={{ color: "var(--color-olive)" }}>{o.market}</td>
                    <td className="px-2 py-1.5" style={{ color: "var(--color-olive-dim)" }}>{o.type}</td>
                    <td className="px-2 py-1.5"><Badge text={o.side} color={o.side === "Long" ? "var(--color-success)" : "var(--color-danger)"} /></td>
                    <td className="px-2 py-1.5 text-right" style={{ color: "var(--color-olive)" }}>{o.price}</td>
                    <td className="px-2 py-1.5 text-right" style={{ color: "var(--color-olive)" }}>{o.size}</td>
                    <td className="px-2 py-1.5 text-right" style={{ color: "var(--color-olive-dim)" }}>{o.filled}</td>
                    <td className="px-2 py-1.5 text-right" style={{ color: "var(--color-olive-dim)" }}>{o.time}</td>
                    <td className="px-3 py-1.5 text-right">
                      <button className="rounded px-2 py-0.5 text-[9px] font-bold uppercase hover:text-[var(--color-danger)]" style={{ color: "var(--color-olive-dim)", backgroundColor: oliveDim + "20" }}>Cancel</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </motion.table>
          )}

          {/* ── Order History ── */}
          {activeTab === 2 && (
            <motion.table key="hist" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full text-[10px]">
              <thead>
                <tr style={{ color: "var(--color-olive-dim)" }}>
                  <th className="sticky top-0 px-3 py-1.5 text-left font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Market</th>
                  <th className="sticky top-0 px-2 py-1.5 text-left font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Type</th>
                  <th className="sticky top-0 px-2 py-1.5 text-left font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Side</th>
                  <th className="sticky top-0 px-2 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Size</th>
                  <th className="sticky top-0 px-2 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Price</th>
                  <th className="sticky top-0 px-2 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Status</th>
                  <th className="sticky top-0 px-3 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Time</th>
                </tr>
              </thead>
              <tbody>
                {mockOrderHistory.map((h, i) => (
                  <tr key={i} className="transition-colors hover:bg-[#4a534015]">
                    <td className="px-3 py-1.5 font-bold" style={{ color: "var(--color-olive)" }}>{h.market}</td>
                    <td className="px-2 py-1.5" style={{ color: "var(--color-olive-dim)" }}>{h.type}</td>
                    <td className="px-2 py-1.5"><Badge text={h.side} color={h.side === "Long" ? "var(--color-success)" : "var(--color-danger)"} /></td>
                    <td className="px-2 py-1.5 text-right" style={{ color: "var(--color-olive)" }}>{h.size}</td>
                    <td className="px-2 py-1.5 text-right" style={{ color: "var(--color-olive)" }}>{h.price}</td>
                    <td className="px-2 py-1.5 text-right"><Badge text={h.status} color={h.status === "Filled" ? "var(--color-success)" : "var(--color-olive-dim)"} /></td>
                    <td className="px-3 py-1.5 text-right" style={{ color: "var(--color-olive-dim)" }}>{h.time}</td>
                  </tr>
                ))}
              </tbody>
            </motion.table>
          )}

          {/* ── Trade History ── */}
          {activeTab === 3 && (
            <motion.table key="trades" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="w-full text-[10px]">
              <thead>
                <tr style={{ color: "var(--color-olive-dim)" }}>
                  <th className="sticky top-0 px-3 py-1.5 text-left font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Market</th>
                  <th className="sticky top-0 px-2 py-1.5 text-left font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Side</th>
                  <th className="sticky top-0 px-2 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Size</th>
                  <th className="sticky top-0 px-2 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Price</th>
                  <th className="sticky top-0 px-2 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Fee</th>
                  <th className="sticky top-0 px-3 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Time</th>
                </tr>
              </thead>
              <tbody>
                {mockTrades.map((t, i) => (
                  <tr key={i} className="transition-colors hover:bg-[#4a534015]">
                    <td className="px-3 py-1.5 font-bold" style={{ color: "var(--color-olive)" }}>{t.market}</td>
                    <td className="px-2 py-1.5"><Badge text={t.side} color={t.side === "Long" ? "var(--color-success)" : "var(--color-danger)"} /></td>
                    <td className="px-2 py-1.5 text-right" style={{ color: "var(--color-olive)" }}>{t.size}</td>
                    <td className="px-2 py-1.5 text-right" style={{ color: "var(--color-olive)" }}>{t.price}</td>
                    <td className="px-2 py-1.5 text-right" style={{ color: "var(--color-olive-dim)" }}>{t.fee}</td>
                    <td className="px-3 py-1.5 text-right" style={{ color: "var(--color-olive-dim)" }}>{t.time}</td>
                  </tr>
                ))}
              </tbody>
            </motion.table>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
