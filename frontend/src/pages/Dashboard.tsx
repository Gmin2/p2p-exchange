import { Liveline } from "liveline";
import { useEffect, useRef, useState } from "react";
import Sidebar from "./trade/Sidebar";
import PortfolioCards from "./dashboard/PortfolioCards";
import ActivePositions from "./dashboard/ActivePositions";
import MarketOverview from "./dashboard/MarketOverview";
import { GradientCard } from "./dashboard/GradientCard";

const oliveDim = "#4a5340";

function generatePortfolioData(count = 200) {
  const t = Date.now() / 1000;
  const points = [];
  let balance = 100000;
  for (let i = 0; i < count; i++) {
    balance += (Math.random() - 0.47) * 80;
    points.push({ time: t - (count - i), value: balance });
  }
  return points;
}

export default function Dashboard() {
  const [lineData, setLineData] = useState(() => generatePortfolioData());
  const [currentValue, setCurrentValue] = useState(100412.3);
  const intervalRef = useRef<ReturnType<typeof setInterval>>(undefined);

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setCurrentValue((prev) => {
        const next = prev + (Math.random() - 0.47) * 30;
        setLineData((d: { time: number; value: number }[]) => [...d.slice(-300), { time: Date.now() / 1000, value: next }]);
        return next;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, []);

  const portfolioChange = ((currentValue - 100000) / 100000) * 100;

  return (
    <div
      className="flex h-screen w-screen overflow-hidden"
      style={{ backgroundColor: "var(--color-surface)", fontFamily: "var(--font-mono)" }}
    >
      <Sidebar />

      <div className="flex min-h-0 flex-1 flex-col">
        {/* Top bar */}
        <div className="flex shrink-0 items-center justify-between border-b px-6 py-3" style={{ borderColor: oliveDim + "30" }}>
          <div className="flex items-center gap-4">
            <h1 className="text-sm font-bold" style={{ color: "var(--color-brand)" }}>Dashboard</h1>
            <div className="h-3 w-px" style={{ backgroundColor: oliveDim + "30" }} />
            <span className="text-[10px]" style={{ color: "var(--color-olive-dim)" }}>Portfolio Overview</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="h-2 w-2 rounded-full" style={{ backgroundColor: "var(--color-success)" }} />
              <span className="text-[10px]" style={{ color: "var(--color-olive-dim)" }}>Devnet</span>
            </div>
            <div className="flex items-center gap-2 rounded-lg px-3 py-1.5" style={{ backgroundColor: oliveDim + "15" }}>
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
                <rect x="1" y="3.5" width="14" height="10" rx="1.5" stroke="var(--color-olive)" strokeWidth="1.5" />
                <path d="M1 6.5H15" stroke="var(--color-olive)" strokeWidth="1.5" />
                <circle cx="12" cy="9.5" r="1" fill="var(--color-olive)" />
              </svg>
              <span className="text-[10px] font-bold" style={{ color: "var(--color-olive)" }}>SP2J...K4M8</span>
              <div className="h-3 w-px" style={{ backgroundColor: oliveDim + "30" }} />
              <span className="text-[9px]" style={{ color: "var(--color-olive-dim)" }}>100,000 STX</span>
            </div>
          </div>
        </div>

        {/* Scrollable content */}
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="space-y-2 p-3 pb-4">

            {/* Portfolio summary cards */}
            <PortfolioCards />

            {/* Chart + Account side by side */}
            <div className="grid gap-3 lg:grid-cols-3">
              {/* Chart — 2 cols */}
              <div className="lg:col-span-2">
                <GradientCard>
                  <div className="flex items-center justify-between border-b px-4 py-3" style={{ borderColor: oliveDim + "20" }}>
                    <div className="flex items-center gap-3">
                      <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                        <path d="M2 12L6 4L9 8L14 2" stroke="var(--color-brand)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--color-brand)" }}>Portfolio Balance</span>
                      <span className="text-xs font-bold" style={{ color: "var(--color-olive)" }}>${currentValue.toFixed(2)}</span>
                      <span className="text-[10px] font-bold" style={{ color: portfolioChange >= 0 ? "var(--color-success)" : "var(--color-danger)" }}>
                        {portfolioChange >= 0 ? "+" : ""}{portfolioChange.toFixed(2)}%
                      </span>
                    </div>
                    <div className="flex gap-2">
                      {["1h", "4h", "1D", "1W"].map((tw) => (
                        <button key={tw} className="text-[9px] font-bold uppercase tracking-wider" style={{ color: tw === "1D" ? "var(--color-brand)" : "var(--color-olive-dim)" }}>
                          {tw}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div style={{ height: 180 }}>
                    <Liveline
                      data={lineData}
                      value={currentValue}
                      color="#FC6432"
                      theme="dark"
                      grid
                      badge
                      momentum
                      fill
                      scrub
                      window={200}
                      formatValue={(v: number) => `$${v.toFixed(2)}`}
                    />
                  </div>
                </GradientCard>
              </div>

              {/* Account summary — 1 col */}
              <GradientCard>
                <div className="flex h-full flex-col p-4">
                  <div className="mb-4 flex items-center gap-2">
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                      <rect x="1" y="3.5" width="14" height="10" rx="1.5" stroke="var(--color-brand)" strokeWidth="1.5" />
                      <path d="M1 6.5H15" stroke="var(--color-brand)" strokeWidth="1.5" />
                      <circle cx="12" cy="9.5" r="1" fill="var(--color-brand)" />
                    </svg>
                    <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--color-brand)" }}>Account</span>
                  </div>

                  <div className="mb-2 text-2xl font-bold" style={{ color: "var(--color-olive)" }}>$100,412.30</div>
                  <div className="text-[10px]" style={{ color: "var(--color-olive-dim)" }}>Total Equity</div>

                  <div className="mt-4 space-y-3">
                    {[
                      { label: "Unrealized PnL", value: "+$412.30", color: "var(--color-success)" },
                      { label: "Available Margin", value: "$70,000.00", color: "var(--color-olive)" },
                      { label: "Margin Used", value: "$30,412.30", color: "var(--color-olive-dim)" },
                      { label: "Margin Ratio", value: "70%", color: "var(--color-brand)" },
                    ].map((row) => (
                      <div key={row.label} className="flex items-center justify-between text-[10px]">
                        <span style={{ color: "var(--color-olive-dim)" }}>{row.label}</span>
                        <span className="font-bold" style={{ color: row.color }}>{row.value}</span>
                      </div>
                    ))}
                  </div>

                  {/* Margin bar */}
                  <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: oliveDim + "30" }}>
                    <div className="h-full rounded-full" style={{ width: "30%", backgroundColor: "var(--color-brand)" }} />
                  </div>
                  <div className="mt-1 flex justify-between text-[9px]" style={{ color: "var(--color-olive-dim)" }}>
                    <span>30% used</span>
                    <span>Healthy</span>
                  </div>

                  {/* Quick actions */}
                  <div className="mt-auto flex gap-2 pt-4">
                    <button className="flex-1 rounded-lg py-2 text-[10px] font-bold uppercase tracking-wider" style={{ backgroundColor: "var(--color-brand)", color: "var(--color-surface)" }}>
                      Deposit
                    </button>
                    <button className="flex-1 rounded-lg py-2 text-[10px] font-bold uppercase tracking-wider" style={{ backgroundColor: oliveDim + "25", color: "var(--color-olive)" }}>
                      Withdraw
                    </button>
                  </div>
                </div>
              </GradientCard>
            </div>

            {/* Positions + Markets side by side */}
            <div className="grid gap-3 lg:grid-cols-3">
              <div className="lg:col-span-2">
                <ActivePositions />
              </div>
              <MarketOverview />
            </div>

            {/* Protocol stats strip */}
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {[
                { label: "Total Value Locked", value: "$4.2M", icon: (
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                    <rect x="2" y="7" width="12" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M5 7V5a3 3 0 0 1 6 0v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                )},
                { label: "24h Volume", value: "$42.8M", icon: (
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                    <path d="M2 12V8M5.5 12V5M9 12V7M12.5 12V3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                )},
                { label: "Total Traders", value: "1,247", icon: (
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                    <circle cx="6" cy="5" r="2.5" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M1 14c0-2.5 2-4.5 5-4.5s5 2 5 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    <circle cx="12" cy="5.5" r="1.5" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M13 9.5c1.5.5 2.5 1.8 2.5 3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                )},
                { label: "Protocol Fees (24h)", value: "$12,840", icon: (
                  <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                    <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.5" />
                    <path d="M10 6.5H7a1.5 1.5 0 0 0 0 3h2a1.5 1.5 0 0 1 0 3H6M8 4v1.5M8 10.5V13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                )},
              ].map((stat) => (
                <GradientCard key={stat.label}>
                  <div className="flex items-center gap-3 p-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg" style={{ backgroundColor: oliveDim + "20", color: "var(--color-brand)" }}>
                      {stat.icon}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-[9px] uppercase tracking-wider" style={{ color: "var(--color-olive-dim)" }}>{stat.label}</div>
                      <div className="text-sm font-bold" style={{ color: "var(--color-olive)" }}>{stat.value}</div>
                    </div>
                  </div>
                </GradientCard>
              ))}
            </div>

            {/* Insurance fund + Vault utilization */}
            <div className="grid gap-3 md:grid-cols-2">
              <GradientCard>
                <div className="p-4">
                  <div className="mb-3 text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--color-brand)" }}>Insurance Fund</div>
                  <div className="text-xl font-bold" style={{ color: "var(--color-olive)" }}>$124,500</div>
                  <div className="mt-1 text-[9px]" style={{ color: "var(--color-olive-dim)" }}>Covers bad debt from liquidations</div>
                  <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: oliveDim + "30" }}>
                    <div className="h-full rounded-full" style={{ width: "65%", backgroundColor: "var(--color-success)" }} />
                  </div>
                  <div className="mt-1 flex justify-between text-[9px]" style={{ color: "var(--color-olive-dim)" }}>
                    <span>65% funded</span>
                    <span>Target: $200K</span>
                  </div>
                </div>
              </GradientCard>
              <GradientCard>
                <div className="p-4">
                  <div className="mb-3 text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--color-brand)" }}>Vault Utilization</div>
                  <div className="text-xl font-bold" style={{ color: "var(--color-olive)" }}>68%</div>
                  <div className="mt-1 text-[9px]" style={{ color: "var(--color-olive-dim)" }}>$2.86M of $4.2M TVL in use by traders</div>
                  <div className="mt-4 flex items-end gap-0.5">
                    {Array.from({ length: 30 }, (_, i) => {
                      const h = 40 + Math.sin(i * 0.4) * 20 + Math.random() * 10;
                      return (
                        <div
                          key={i}
                          className="flex-1 rounded-sm"
                          style={{ height: h, backgroundColor: "var(--color-brand)", opacity: 0.2 + (i / 30) * 0.6 }}
                        />
                      );
                    })}
                  </div>
                  <div className="mt-1 flex justify-between text-[9px]" style={{ color: "var(--color-olive-dim)" }}>
                    <span>30d ago</span>
                    <span>Now</span>
                  </div>
                </div>
              </GradientCard>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
