import { Liveline } from "liveline";
import type { CandlePoint } from "liveline";
import { useEffect, useRef, useState } from "react";
import { generateCandles, generateLineData, generateOrderbook } from "./trade/mock-data";
import OrderPanel from "./trade/OrderPanel";
import OrderbookPanel from "./trade/Orderbook";
import Positions from "./trade/Positions";
import RecentTrades from "./trade/RecentTrades";
import MarketSelector from "./trade/MarketSelector";
import Sidebar from "./trade/Sidebar";

const oliveDim = "#4a5340";

// ─── Stat pill ───────────────────────────────────────────────────

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-[9px] uppercase tracking-wider" style={{ color: "var(--color-olive-dim)" }}>{label}</span>
      <span className="text-[10px] font-bold" style={{ color: color || "var(--color-olive)" }}>{value}</span>
    </div>
  );
}

// ─── Funding countdown ───────────────────────────────────────────

function useFundingCountdown() {
  const [secs, setSecs] = useState(0);
  useEffect(() => {
    const update = () => {
      const now = new Date();
      const nextHour = new Date(now);
      nextHour.setHours(nextHour.getHours() + 1, 0, 0, 0);
      setSecs(Math.floor((nextHour.getTime() - now.getTime()) / 1000));
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

// ─── Trade page ──────────────────────────────────────────────────

export default function Trade() {
  const [chartMode, setChartMode] = useState<"line" | "candle">("line");
  const [lineData, setLineData] = useState(() => generateLineData());
  const [candles, setCandles] = useState(() => generateCandles());
  const [liveCandle, setLiveCandle] = useState<CandlePoint | undefined>(undefined);
  const [currentValue, setCurrentValue] = useState(67842);
  const intervalRef = useRef<ReturnType<typeof setInterval>>(undefined);
  const fundingCountdown = useFundingCountdown();

  const [orderbookData, setOrderbookData] = useState(() => {
    const { bids, asks } = generateOrderbook();
    return {
      bids: bids.map((b) => [b.price, b.size] as [number, number]),
      asks: asks.map((a) => [a.price, a.size] as [number, number]),
    };
  });

  useEffect(() => {
    let candleStart = Date.now() / 1000;
    let candleOpen = currentValue;
    let tickCount = 0;

    intervalRef.current = setInterval(() => {
      setCurrentValue((prev) => {
        const next = prev + (Math.random() - 0.48) * 15;
        const t = Date.now() / 1000;
        tickCount++;

        setLineData((d) => [...d.slice(-300), { time: t, value: next }]);

        if (tickCount % 3 === 0) {
          const newBids: [number, number][] = [];
          const newAsks: [number, number][] = [];
          for (let i = 0; i < 15; i++) {
            const spread = (i + 1) * 0.8 + Math.random() * 0.3;
            newBids.push([next - spread, Math.random() * 5 + 0.1]);
            newAsks.push([next + spread, Math.random() * 5 + 0.1]);
          }
          setOrderbookData({ bids: newBids, asks: newAsks });
        }

        const elapsed = t - candleStart;
        if (elapsed >= 60) {
          setCandles((c) => [
            ...c,
            {
              time: candleStart,
              open: candleOpen,
              high: Math.max(candleOpen, next) + Math.random() * 8,
              low: Math.min(candleOpen, next) - Math.random() * 8,
              close: next,
            },
          ]);
          candleStart = t;
          candleOpen = next;
          setLiveCandle(undefined);
        } else {
          setLiveCandle((prev) => ({
            time: candleStart,
            open: candleOpen,
            high: prev ? Math.max(prev.high, next) : Math.max(candleOpen, next),
            low: prev ? Math.min(prev.low, next) : Math.min(candleOpen, next),
            close: next,
          }));
        }

        return next;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, []);

  const change24h = ((currentValue - 66200) / 66200) * 100;

  return (
    <div
      className="flex h-screen w-screen overflow-hidden"
      style={{ backgroundColor: "var(--color-surface)", fontFamily: "var(--font-mono)" }}
    >
      {/* Sidebar nav */}
      <Sidebar />

      {/* Main area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Hot markets ticker strip */}
        <div
          className="flex shrink-0 items-center gap-6 overflow-x-auto border-b px-4 py-1"
          style={{ borderColor: oliveDim + "20", backgroundColor: oliveDim + "08" }}
        >
          {[
            { pair: "BTC-USD", price: "$67,842", change: "+2.48%", up: true },
            { pair: "STX-USD", price: "$2.15", change: "-1.20%", up: false },
            { pair: "ETH-USD", price: "$3,445", change: "+0.87%", up: true },
            { pair: "SOL-USD", price: "$142.30", change: "+4.12%", up: true },
            { pair: "DOGE-USD", price: "$0.094", change: "-3.50%", up: false },
            { pair: "AR-USD", price: "$28.40", change: "+1.65%", up: true },
            { pair: "LINK-USD", price: "$14.80", change: "-0.42%", up: false },
            { pair: "AVAX-USD", price: "$35.20", change: "+2.10%", up: true },
          ].map((m) => (
            <button
              key={m.pair}
              className="flex shrink-0 items-center gap-2 text-[10px] transition-colors hover:text-[var(--color-brand)]"
              style={{ color: "var(--color-olive-dim)" }}
            >
              <span className="font-bold" style={{ color: "var(--color-olive)" }}>{m.pair}</span>
              <span>{m.price}</span>
              <span style={{ color: m.up ? "var(--color-success)" : "var(--color-danger)" }}>{m.change}</span>
            </button>
          ))}
        </div>

        {/* Top bar — market info + funding rate + stats */}
        <div
          className="flex shrink-0 items-center gap-4 border-b px-4 py-1.5"
          style={{ borderColor: oliveDim + "30" }}
        >
          <MarketSelector current="BTC-USD" />
          <span className="text-sm font-bold" style={{ color: "var(--color-olive)" }}>${currentValue.toFixed(2)}</span>
          <span className="text-[10px] font-bold" style={{ color: change24h >= 0 ? "var(--color-success)" : "var(--color-danger)" }}>
            {change24h >= 0 ? "+" : ""}{change24h.toFixed(2)}%
          </span>

          <div className="h-3 w-px" style={{ backgroundColor: oliveDim + "30" }} />

          {/* Market stats */}
          <Stat label="Mark" value={`$${currentValue.toFixed(2)}`} />
          <Stat label="Index" value={`$${(currentValue - 1.5).toFixed(2)}`} />
          <Stat label="24h Vol" value="$42.8M" />
          <Stat label="OI Long" value="$2.5M" color="var(--color-success)" />
          <Stat label="OI Short" value="$1.8M" color="var(--color-danger)" />

          <div className="h-3 w-px" style={{ backgroundColor: oliveDim + "30" }} />

          {/* Funding rate + countdown */}
          <Stat label="Funding" value="+0.0100%" color="var(--color-success)" />
          <div className="flex items-center gap-1">
            <span className="text-[9px] uppercase tracking-wider" style={{ color: "var(--color-olive-dim)" }}>Next</span>
            <span className="text-[10px] font-bold tabular-nums" style={{ color: "var(--color-brand)" }}>{fundingCountdown}</span>
          </div>

          <div className="flex-1" />
        </div>

        {/* Main content — 3 column */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left: Account summary + Order panel */}
          <div className="flex w-[280px] shrink-0 flex-col border-r" style={{ borderColor: oliveDim + "30" }}>
            {/* Account summary */}
            <div className="shrink-0 border-b p-3" style={{ borderColor: oliveDim + "30" }}>
              <div className="mb-2 text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--color-olive)" }}>Account</div>
              <div className="space-y-1">
                <div className="flex justify-between text-[10px]">
                  <span style={{ color: "var(--color-olive-dim)" }}>Total Equity</span>
                  <span className="font-bold" style={{ color: "var(--color-olive)" }}>$100,412.30</span>
                </div>
                <div className="flex justify-between text-[10px]">
                  <span style={{ color: "var(--color-olive-dim)" }}>Unrealized PnL</span>
                  <span className="font-bold" style={{ color: "var(--color-success)" }}>+$412.30</span>
                </div>
                <div className="flex justify-between text-[10px]">
                  <span style={{ color: "var(--color-olive-dim)" }}>Available Margin</span>
                  <span className="font-bold" style={{ color: "var(--color-olive)" }}>$70,000.00</span>
                </div>
                <div className="flex justify-between text-[10px]">
                  <span style={{ color: "var(--color-olive-dim)" }}>Margin Used</span>
                  <span className="font-bold" style={{ color: "var(--color-olive-dim)" }}>$30,412.30</span>
                </div>
              </div>
              {/* Margin usage bar */}
              <div className="mt-2 h-1 w-full overflow-hidden rounded-full" style={{ backgroundColor: oliveDim + "30" }}>
                <div className="h-full rounded-full" style={{ width: "30%", backgroundColor: "var(--color-brand)" }} />
              </div>
              <div className="mt-1 flex justify-between text-[9px]" style={{ color: "var(--color-olive-dim)" }}>
                <span>30% used</span>
                <span>Margin Ratio: 70%</span>
              </div>
            </div>

            {/* Order panel */}
            <div className="min-h-0 flex-1">
              <OrderPanel />
            </div>
          </div>

          {/* Center: Chart + Positions */}
          <div className="flex flex-1 flex-col overflow-hidden">
            {/* Chart toolbar */}
            <div className="flex shrink-0 items-center gap-3 border-b px-3 py-1.5" style={{ borderColor: oliveDim + "30" }}>
              <div className="flex gap-1 rounded p-0.5" style={{ backgroundColor: oliveDim + "20" }}>
                {(["line", "candle"] as const).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setChartMode(mode)}
                    className="rounded px-2 py-1 text-[9px] font-bold uppercase tracking-wider transition-colors"
                    style={{
                      color: chartMode === mode ? "var(--color-brand)" : "var(--color-olive-dim)",
                      backgroundColor: chartMode === mode ? oliveDim + "40" : "transparent",
                    }}
                  >
                    {mode}
                  </button>
                ))}
              </div>
              <div className="h-3 w-px" style={{ backgroundColor: oliveDim + "30" }} />
              {["1m", "5m", "15m", "1h", "4h", "1D"].map((tw) => (
                <button
                  key={tw}
                  className="text-[9px] font-bold uppercase tracking-wider transition-colors"
                  style={{ color: tw === "5m" ? "var(--color-brand)" : "var(--color-olive-dim)" }}
                >
                  {tw}
                </button>
              ))}
            </div>

            {/* Liveline chart */}
            <div className="relative min-h-0 flex-1 pb-20">
              <Liveline
                data={lineData}
                value={currentValue}
                color="#FC6432"
                theme="dark"
                mode={chartMode}
                candles={candles}
                liveCandle={liveCandle}
                candleWidth={60}
                orderbook={orderbookData}
                referenceLine={{ value: 67842, label: "Entry" }}
                grid
                badge
                momentum
                fill
                scrub
                showValue
                window={3600}
                windows={[
                  { label: "1m", secs: 60 },
                  { label: "5m", secs: 300 },
                  { label: "15m", secs: 900 },
                  { label: "1h", secs: 3600 },
                ]}
                formatValue={(v: number) => `$${v.toFixed(2)}`}
              />
            </div>

            {/* Positions panel */}
            <div className="h-[260px] shrink-0 border-t" style={{ borderColor: oliveDim + "30" }}>
              <Positions />
            </div>
          </div>

          {/* Right: Orderbook + Recent trades */}
          <div className="flex w-[220px] shrink-0 flex-col border-l" style={{ borderColor: oliveDim + "30" }}>
            <div className="flex-1 overflow-hidden">
              <OrderbookPanel />
            </div>
            <div className="h-[200px] shrink-0 overflow-hidden border-t" style={{ borderColor: oliveDim + "30" }}>
              <RecentTrades />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
