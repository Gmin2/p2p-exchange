import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

const oliveDim = "#4a5340";

const positions = [
  { id: 1, market: "BTC-USD", side: "Long", size: "$25,000", entry: "$67,500", current: "$67,842", pnl: "+$342.50", pnlPct: "+1.37%", margin: 8.2, lev: "5x" },
  { id: 2, market: "STX-USD", side: "Short", size: "$5,000", entry: "$2.15", current: "$2.12", pnl: "+$69.80", pnlPct: "+1.40%", margin: 4.1, lev: "10x" },
];

function MarginBar({ ratio }: { ratio: number }) {
  const color = ratio > 5 ? "var(--color-success)" : ratio > 1 ? "var(--color-warning)" : "var(--color-danger)";
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 w-16 overflow-hidden rounded-full" style={{ backgroundColor: oliveDim + "30" }}>
        <div className="h-full rounded-full" style={{ width: `${Math.min(ratio * 10, 100)}%`, backgroundColor: color }} />
      </div>
      <span className="text-[9px] font-bold" style={{ color }}>{ratio.toFixed(1)}%</span>
    </div>
  );
}

function Badge({ text, color }: { text: string; color: string }) {
  return (
    <span className="rounded px-1.5 py-0.5 text-[9px] font-bold uppercase" style={{ color, backgroundColor: color + "15" }}>
      {text}
    </span>
  );
}

export default function ActivePositions() {
  const navigate = useNavigate();

  return (
    <div className="rounded-lg border" style={{ borderColor: oliveDim + "30" }}>
      <div className="flex items-center justify-between border-b px-4 py-3" style={{ borderColor: oliveDim + "20" }}>
        <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--color-brand)" }}>
          Active Positions
        </span>
        <span className="text-[9px]" style={{ color: "var(--color-olive-dim)" }}>
          {positions.length} open
        </span>
      </div>

      {positions.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-12">
          <span className="text-xs" style={{ color: "var(--color-olive-dim)" }}>No open positions</span>
          <button
            onClick={() => navigate("/trade")}
            className="rounded-lg px-4 py-2 text-[10px] font-bold uppercase tracking-wider"
            style={{ backgroundColor: "var(--color-brand)", color: "var(--color-surface)" }}
          >
            Start Trading
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-[10px]" style={{ fontFamily: "var(--font-mono)" }}>
            <thead>
              <tr style={{ color: "var(--color-olive-dim)" }}>
                <th className="px-4 py-2 text-left font-medium">Market</th>
                <th className="px-2 py-2 text-left font-medium">Side</th>
                <th className="px-2 py-2 text-right font-medium">Size</th>
                <th className="px-2 py-2 text-right font-medium">Entry</th>
                <th className="px-2 py-2 text-right font-medium">Current</th>
                <th className="px-2 py-2 text-right font-medium">PnL</th>
                <th className="px-2 py-2 text-right font-medium">Margin</th>
                <th className="px-2 py-2 text-right font-medium">Lev</th>
                <th className="px-3 py-2 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {positions.map((p, i) => (
                <motion.tr
                  key={p.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="transition-colors hover:bg-[#4a534015]"
                >
                  <td className="px-4 py-2 font-bold" style={{ color: "var(--color-olive)" }}>{p.market}</td>
                  <td className="px-2 py-2"><Badge text={p.side} color={p.side === "Long" ? "var(--color-success)" : "var(--color-danger)"} /></td>
                  <td className="px-2 py-2 text-right" style={{ color: "var(--color-olive)" }}>{p.size}</td>
                  <td className="px-2 py-2 text-right" style={{ color: "var(--color-olive)" }}>{p.entry}</td>
                  <td className="px-2 py-2 text-right" style={{ color: "var(--color-olive)" }}>{p.current}</td>
                  <td className="px-2 py-2 text-right">
                    <span className="font-bold" style={{ color: p.pnl.startsWith("+") ? "var(--color-success)" : "var(--color-danger)" }}>{p.pnl}</span>
                    <span className="ml-1 text-[9px]" style={{ color: p.pnl.startsWith("+") ? "var(--color-success)" : "var(--color-danger)" }}>{p.pnlPct}</span>
                  </td>
                  <td className="px-2 py-2 text-right"><MarginBar ratio={p.margin} /></td>
                  <td className="px-2 py-2 text-right" style={{ color: "var(--color-olive-dim)" }}>{p.lev}</td>
                  <td className="px-3 py-2 text-right">
                    <div className="flex justify-end gap-1">
                      <button className="rounded px-2 py-0.5 text-[9px] font-bold uppercase hover:text-[var(--color-brand)]" style={{ color: "var(--color-olive-dim)", backgroundColor: oliveDim + "20" }}>Close</button>
                      <button className="rounded px-2 py-0.5 text-[9px] font-bold uppercase hover:text-[var(--color-brand)]" style={{ color: "var(--color-olive-dim)", backgroundColor: oliveDim + "20" }}>+Col</button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
