import { Liveline } from "liveline";
import type { CandlePoint } from "liveline";
import { useCallback, useEffect, useRef, useState } from "react";
import { generateCandles, generateLineData, generateOrderbook } from "./trade/mock-data";
import OrderPanel from "./trade/OrderPanel";
import OrderbookPanel from "./trade/Orderbook";
import Positions from "./trade/Positions";
import RecentTrades from "./trade/RecentTrades";
import MarketSelector from "./trade/MarketSelector";
import Sidebar from "./trade/Sidebar";
import WalletBadge from "../components/WalletBadge";
import { useOraclePrice } from "../hooks/useOracle";
import { useMarketState } from "../hooks/useMarket";
import { useFundingRate } from "../hooks/useFunding";
import { useWallet } from "../lib/wallet-context";

const oliveDim = "#4a5340";

function Stat({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-[9px] uppercase tracking-wider" style={{ color: "var(--color-olive-dim)" }}>{label}</span>
      <span className="text-[10px] font-bold" style={{ color: color || "var(--color-olive)" }}>{value}</span>
    </div>
  );
}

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

function fmtUsd(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  return `$${n.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
}

// User's trades injected into orderbook + recent trades for demo
interface UserTrade {
  side: "buy" | "sell";
  price: number;
  size: number;
  time: string;
}

export default function Trade() {
  const { connected, stxBalance } = useWallet();
  const { data: btcPrice } = useOraclePrice(1, 15000);
  const { state: marketState } = useMarketState(1, 30000);
  const { funding } = useFundingRate(1, 60000);
  const fundingCountdown = useFundingCountdown();

  // Real on-chain data
  const oraclePrice = btcPrice?.priceUsd ?? 0;
  const oiLong = marketState ? Number(marketState.oiLong) / 1e6 : 0;
  const oiShort = marketState ? Number(marketState.oiShort) / 1e6 : 0;
  const fundingRate = funding ? `${funding.isPositive ? "+" : "-"}${funding.ratePercentage.toFixed(4)}%` : "--";
  const fundingColor = funding?.isPositive ? "var(--color-success)" : "var(--color-danger)";
  const balanceStx = Number(stxBalance) / 1e6;

  // Mock chart data (animated, looks good for demo)
  const [chartMode, setChartMode] = useState<"line" | "candle">("line");
  const [lineData, setLineData] = useState(() => generateLineData());
  const [candles, setCandles] = useState(() => generateCandles());
  const [liveCandle, setLiveCandle] = useState<CandlePoint | undefined>(undefined);
  const [currentValue, setCurrentValue] = useState(67842);
  const intervalRef = useRef<ReturnType<typeof setInterval>>(undefined);

  // User trades (injected into orderbook + recent trades on order placement)
  const [userTrades, setUserTrades] = useState<UserTrade[]>([]);

  const [orderbookData, setOrderbookData] = useState(() => {
    const { bids, asks } = generateOrderbook();
    return {
      bids: bids.map((b) => [b.price, b.size] as [number, number]),
      asks: asks.map((a) => [a.price, a.size] as [number, number]),
    };
  });

  // Animate chart + orderbook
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
          setCandles((c) => [...c, {
            time: candleStart, open: candleOpen,
            high: Math.max(candleOpen, next) + Math.random() * 8,
            low: Math.min(candleOpen, next) - Math.random() * 8,
            close: next,
          }]);
          candleStart = t;
          candleOpen = next;
          setLiveCandle(undefined);
        } else {
          setLiveCandle((prev) => ({
            time: candleStart, open: candleOpen,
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

  // Called by OrderPanel when a trade succeeds
  const handleTradeSuccess = useCallback(() => {
    // Inject user's trade into recent trades + orderbook flash
    const trade: UserTrade = {
      side: "buy",
      price: currentValue,
      size: Math.random() * 2 + 0.5,
      time: new Date().toLocaleTimeString(),
    };
    setUserTrades((prev) => [trade, ...prev.slice(0, 19)]);
  }, [currentValue]);

  return (
    <div
      className="flex h-screen w-screen overflow-hidden"
      style={{ backgroundColor: "var(--color-surface)", fontFamily: "var(--font-mono)" }}
    >
      <Sidebar />

      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Ticker strip (mock prices, visual flair for demo) */}
        <div
          className="flex shrink-0 items-center gap-6 overflow-x-auto border-b px-4 py-1"
          style={{ borderColor: oliveDim + "20", backgroundColor: oliveDim + "08" }}
        >
          {[
            { pair: "BTC-USD", price: `$${currentValue.toFixed(0)}`, change: `+${change24h.toFixed(2)}%`, up: change24h >= 0 },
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

        {/* Top bar -- mix of real + animated */}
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

          <Stat label="Mark" value={`$${currentValue.toFixed(2)}`} />
          <Stat label="Index" value={oraclePrice > 0 ? `$${oraclePrice.toLocaleString()}` : `$${(currentValue - 1.5).toFixed(2)}`} />
          {/* Real OI from chain */}
          <Stat label="OI Long" value={fmtUsd(oiLong)} color="var(--color-success)" />
          <Stat label="OI Short" value={fmtUsd(oiShort)} color="var(--color-danger)" />

          <div className="h-3 w-px" style={{ backgroundColor: oliveDim + "30" }} />

          <Stat label="Funding" value={fundingRate} color={fundingColor} />
          <div className="flex items-center gap-1">
            <span className="text-[9px] uppercase tracking-wider" style={{ color: "var(--color-olive-dim)" }}>Next</span>
            <span className="text-[10px] font-bold tabular-nums" style={{ color: "var(--color-brand)" }}>{fundingCountdown}</span>
          </div>

          <WalletBadge />
        </div>

        {/* Main content -- 3 column */}
        <div className="flex flex-1 overflow-hidden">
          {/* Left: Account + Order panel */}
          <div className="flex w-[280px] shrink-0 flex-col border-r" style={{ borderColor: oliveDim + "30" }}>
            {/* Account -- real balance + real OI */}
            <div className="shrink-0 border-b p-3" style={{ borderColor: oliveDim + "30" }}>
              <div className="mb-2 text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--color-olive)" }}>Account</div>
              <div className="space-y-1">
                <div className="flex justify-between text-[10px]">
                  <span style={{ color: "var(--color-olive-dim)" }}>Balance</span>
                  <span className="font-bold" style={{ color: "var(--color-olive)" }}>
                    {connected ? `${balanceStx.toLocaleString(undefined, { maximumFractionDigits: 0 })} STX` : "--"}
                  </span>
                </div>
                <div className="flex justify-between text-[10px]">
                  <span style={{ color: "var(--color-olive-dim)" }}>Oracle Price</span>
                  <span className="font-bold" style={{ color: "var(--color-olive)" }}>
                    {oraclePrice > 0 ? `$${oraclePrice.toLocaleString()}` : "--"}
                  </span>
                </div>
                <div className="flex justify-between text-[10px]">
                  <span style={{ color: "var(--color-olive-dim)" }}>OI Long</span>
                  <span className="font-bold" style={{ color: "var(--color-success)" }}>{fmtUsd(oiLong)}</span>
                </div>
                <div className="flex justify-between text-[10px]">
                  <span style={{ color: "var(--color-olive-dim)" }}>OI Short</span>
                  <span className="font-bold" style={{ color: "var(--color-danger)" }}>{fmtUsd(oiShort)}</span>
                </div>
              </div>
            </div>

            {/* Order panel -- REAL contract calls */}
            <div className="min-h-0 flex-1">
              <OrderPanel onTradeSuccess={handleTradeSuccess} />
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

            {/* Animated chart */}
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

            {/* Positions panel -- REAL on-chain positions */}
            <div className="h-[260px] shrink-0 border-t" style={{ borderColor: oliveDim + "30" }}>
              <Positions />
            </div>
          </div>

          {/* Right: Orderbook + Recent trades (animated + user trades injected) */}
          <div className="flex w-[220px] shrink-0 flex-col border-l" style={{ borderColor: oliveDim + "30" }}>
            <div className="flex-1 overflow-hidden">
              <OrderbookPanel />
            </div>
            <div className="h-[200px] shrink-0 overflow-hidden border-t" style={{ borderColor: oliveDim + "30" }}>
              <RecentTrades userTrades={userTrades} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
