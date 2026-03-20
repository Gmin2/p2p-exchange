import { useMemo } from "react";
import { generateRecentTrades } from "./mock-data";

const oliveDim = "#4a5340";

export default function RecentTrades() {
  const trades = useMemo(() => generateRecentTrades(), []);

  return (
    <div className="flex h-full flex-col" style={{ fontFamily: "var(--font-mono)" }}>
      <div className="border-b px-3 py-2" style={{ borderColor: oliveDim + "30" }}>
        <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--color-olive)" }}>
          Recent Trades
        </span>
      </div>

      <div className="flex justify-between px-3 py-1.5 text-[9px] uppercase tracking-wider" style={{ color: "var(--color-olive-dim)" }}>
        <span>Price</span>
        <span>Size</span>
        <span>Time</span>
      </div>

      <div className="flex-1 overflow-y-auto">
        {trades.map((trade, i) => (
          <div
            key={i}
            className="flex items-center justify-between px-3 py-[3px] text-[10px]"
          >
            <span style={{ color: trade.side === "buy" ? "var(--color-success)" : "var(--color-danger)" }}>
              {trade.price}
            </span>
            <span style={{ color: "var(--color-olive)" }}>{trade.size}</span>
            <span style={{ color: "var(--color-olive-dim)" }}>{trade.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
