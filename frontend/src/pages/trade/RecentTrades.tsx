import { useMemo } from "react";
import { generateRecentTrades } from "./mock-data";

const oliveDim = "#4a5340";

interface UserTrade {
  side: "buy" | "sell";
  price: number;
  size: number;
  time: string;
}

export default function RecentTrades({ userTrades = [] }: { userTrades?: UserTrade[] }) {
  const mockTrades = useMemo(() => generateRecentTrades(), []);

  // Merge user trades at the top, then mock trades
  const allTrades = [
    ...userTrades.map((t) => ({
      price: t.price.toFixed(2),
      size: t.size.toFixed(4),
      side: t.side,
      time: t.time,
      isUser: true,
    })),
    ...mockTrades.map((t) => ({ ...t, isUser: false })),
  ];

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
        {allTrades.map((trade, i) => (
          <div
            key={i}
            className="flex items-center justify-between px-3 py-[3px] text-[10px]"
            style={trade.isUser ? { backgroundColor: "var(--color-brand)" + "08" } : undefined}
          >
            <span style={{ color: trade.side === "buy" ? "var(--color-success)" : "var(--color-danger)" }}>
              {trade.price}
            </span>
            <span style={{ color: trade.isUser ? "var(--color-brand)" : "var(--color-olive)" }}>
              {trade.size}
            </span>
            <span style={{ color: "var(--color-olive-dim)" }}>{trade.time}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
