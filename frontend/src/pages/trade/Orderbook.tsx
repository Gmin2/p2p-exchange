import { useMemo } from "react";
import { generateOrderbook } from "./mock-data";

const oliveDim = "#4a5340";

export default function Orderbook() {
  const { bids, asks, mid } = useMemo(() => generateOrderbook(), []);

  const maxTotal = Math.max(
    bids[bids.length - 1]?.total || 1,
    asks[asks.length - 1]?.total || 1,
  );

  return (
    <div className="flex h-full flex-col" style={{ fontFamily: "var(--font-mono)" }}>
      {/* Header */}
      <div className="flex items-center justify-between border-b px-3 py-2" style={{ borderColor: oliveDim + "30" }}>
        <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--color-olive)" }}>
          Order Book
        </span>
      </div>

      {/* Column labels */}
      <div className="flex justify-between px-3 py-1.5 text-[9px] uppercase tracking-wider" style={{ color: "var(--color-olive-dim)" }}>
        <span>Price</span>
        <span>Size</span>
        <span>Total</span>
      </div>

      {/* Asks (reversed so lowest ask is at bottom) */}
      <div className="flex-1 overflow-hidden">
        <div className="flex h-full flex-col justify-end">
          {[...asks].reverse().slice(0, 10).map((ask, i) => (
            <div key={i} className="relative flex items-center justify-between px-3 py-[3px] text-[10px]">
              <div
                className="absolute inset-y-0 right-0"
                style={{
                  width: `${(ask.total / maxTotal) * 100}%`,
                  backgroundColor: "#f4726010",
                }}
              />
              <span className="relative z-10" style={{ color: "var(--color-danger)" }}>
                {ask.price.toFixed(1)}
              </span>
              <span className="relative z-10" style={{ color: "var(--color-olive)" }}>
                {ask.size.toFixed(3)}
              </span>
              <span className="relative z-10" style={{ color: "var(--color-olive-dim)" }}>
                {ask.total.toFixed(2)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Mid price */}
      <div
        className="flex items-center justify-center border-y py-1.5"
        style={{ borderColor: oliveDim + "30" }}
      >
        <span className="text-sm font-bold" style={{ color: "var(--color-brand)" }}>
          {mid.toFixed(1)}
        </span>
      </div>

      {/* Bids */}
      <div className="flex-1 overflow-hidden">
        {bids.slice(0, 10).map((bid, i) => (
          <div key={i} className="relative flex items-center justify-between px-3 py-[3px] text-[10px]">
            <div
              className="absolute inset-y-0 right-0"
              style={{
                width: `${(bid.total / maxTotal) * 100}%`,
                backgroundColor: "#4ade8010",
              }}
            />
            <span className="relative z-10" style={{ color: "var(--color-success)" }}>
              {bid.price.toFixed(1)}
            </span>
            <span className="relative z-10" style={{ color: "var(--color-olive)" }}>
              {bid.size.toFixed(3)}
            </span>
            <span className="relative z-10" style={{ color: "var(--color-olive-dim)" }}>
              {bid.total.toFixed(2)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
