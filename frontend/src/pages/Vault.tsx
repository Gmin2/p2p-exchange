import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import Sidebar from "./trade/Sidebar";
import { GradientCard } from "./dashboard/GradientCard";

const oliveDim = "#4a5340";

// ─── Asset selector ──────────────────────────────────────────────

const assets = [
  { symbol: "STX", name: "Stacks", balance: 100000, icon: StxIcon },
  { symbol: "sBTC", name: "Stacked BTC", balance: 0.42, icon: SbtcIcon },
  { symbol: "USDCx", name: "USDC (bridged)", balance: 5200, icon: UsdcIcon },
];

function AssetSelector({ selected, onSelect }: { selected: string; onSelect: (s: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const current = assets.find((a) => a.symbol === selected) || assets[0];

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-lg px-3 py-1.5 transition-colors"
        style={{ backgroundColor: oliveDim + "20" }}
      >
        <current.icon />
        <span className="text-[10px] font-bold" style={{ color: "var(--color-olive)" }}>{current.symbol}</span>
        <svg width="8" height="8" viewBox="0 0 10 10" fill="none" style={{ color: "var(--color-olive-dim)" }}>
          <path d="M2 4L5 7L8 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.12 }}
            className="absolute top-full left-0 z-50 mt-1 w-52 overflow-hidden rounded-lg border"
            style={{ borderColor: oliveDim + "40", backgroundColor: "var(--color-surface)", boxShadow: "0 8px 24px rgba(0,0,0,0.5)" }}
          >
            {assets.map((a) => (
              <button
                key={a.symbol}
                onClick={() => { onSelect(a.symbol); setOpen(false); }}
                className="flex w-full items-center gap-3 px-3 py-2.5 text-[10px] transition-colors"
                style={{ backgroundColor: a.symbol === selected ? oliveDim + "15" : "transparent" }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = oliveDim + "15")}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = a.symbol === selected ? oliveDim + "15" : "transparent")}
              >
                <a.icon />
                <div className="flex-1 text-left">
                  <div className="font-bold" style={{ color: "var(--color-olive)" }}>{a.symbol}</div>
                  <div className="text-[9px]" style={{ color: "var(--color-olive-dim)" }}>{a.name}</div>
                </div>
                <span style={{ color: "var(--color-olive-dim)" }}>{a.balance.toLocaleString()}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Cooldown ────────────────────────────────────────────────────

function useCooldown(totalSecs = 240) {
  const [remaining, setRemaining] = useState(totalSecs);
  useEffect(() => {
    if (remaining <= 0) return;
    const id = setInterval(() => setRemaining((r) => Math.max(0, r - 1)), 1000);
    return () => clearInterval(id);
  }, [remaining]);
  const m = Math.floor(remaining / 60);
  const s = remaining % 60;
  return { remaining, display: `${m}:${String(s).padStart(2, "0")}`, ready: remaining === 0 };
}

// ─── Mock activity ───────────────────────────────────────────────

const mockActivity = [
  { type: "Deposit", amount: "10,000 STX", lp: "9,670 pLP", time: "1h ago" },
  { type: "Withdraw", amount: "5,170 STX", lp: "5,000 pLP", time: "8h ago" },
  { type: "Deposit", amount: "5,000 STX", lp: "4,835 pLP", time: "1d ago" },
  { type: "Deposit", amount: "25,000 STX", lp: "24,150 pLP", time: "2d ago" },
  { type: "Withdraw", amount: "2,060 STX", lp: "2,000 pLP", time: "3d ago" },
  { type: "Deposit", amount: "8,000 STX", lp: "7,736 pLP", time: "5d ago" },
  { type: "Deposit", amount: "15,000 STX", lp: "14,500 pLP", time: "7d ago" },
  { type: "Withdraw", amount: "3,100 STX", lp: "3,000 pLP", time: "10d ago" },
];

// ─── Vault page ──────────────────────────────────────────────────

export default function Vault() {
  const [tab, setTab] = useState<"deposit" | "withdraw">("deposit");
  const [asset, setAsset] = useState("STX");
  const [amount, setAmount] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const cooldown = useCooldown(240);

  const amountNum = parseFloat(amount) || 0;
  const lpPrice = 1.034;
  const currentAsset = assets.find((a) => a.symbol === asset) || assets[0];
  const lpBalance = 10000;

  const depositReceive = amountNum / lpPrice;
  const withdrawReceive = amountNum * lpPrice;

  const quickFills = [25, 50, 75, 100];
  const maxAmount = tab === "deposit" ? currentAsset.balance : lpBalance;

  return (
    <MotionConfig transition={{ type: "spring", stiffness: 400, damping: 35 }}>
      <div
        className="flex h-screen w-screen overflow-hidden"
        style={{ backgroundColor: "var(--color-surface)", fontFamily: "var(--font-mono)" }}
      >
        <Sidebar />

        <div className="flex min-h-0 flex-1 flex-col">
          {/* Top bar */}
          <div className="flex shrink-0 items-center justify-between border-b px-6 py-2.5" style={{ borderColor: oliveDim + "30" }}>
            <div className="flex items-center gap-4">
              <h1 className="text-sm font-bold" style={{ color: "var(--color-brand)" }}>Vault</h1>
              <div className="h-3 w-px" style={{ backgroundColor: oliveDim + "30" }} />
              <span className="text-[10px]" style={{ color: "var(--color-olive-dim)" }}>LP Deposit & Withdraw</span>
            </div>
            <div className="flex items-center gap-2 rounded-lg px-3 py-1.5" style={{ backgroundColor: oliveDim + "15" }}>
              <span className="text-[10px] font-bold" style={{ color: "var(--color-olive)" }}>SP2J...K4M8</span>
              <div className="h-3 w-px" style={{ backgroundColor: oliveDim + "30" }} />
              <span className="text-[9px]" style={{ color: "var(--color-olive-dim)" }}>100,000 STX</span>
            </div>
          </div>

          {/* Scrollable content */}
          <div className="min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto max-w-5xl space-y-4 p-5 pb-10">

            {/* Vault stats */}
            <div className="grid grid-cols-3 gap-2 lg:grid-cols-6">
              {[
                { label: "TVL", value: "$4.2M" },
                { label: "LP Price", value: "1.034 STX" },
                { label: "Your LP", value: "10,000 pLP" },
                { label: "Your Share", value: "0.42%" },
                { label: "Utilization", value: "68%" },
                { label: "APR", value: "12.4%" },
              ].map((s) => (
                <GradientCard key={s.label}>
                  <div className="px-4 py-3 text-center">
                    <div className="text-[9px] uppercase tracking-wider" style={{ color: "var(--color-olive-dim)" }}>{s.label}</div>
                    <div className="mt-1 text-base font-bold" style={{ color: "var(--color-olive)" }}>{s.value}</div>
                  </div>
                </GradientCard>
              ))}
            </div>

            {/* Main content */}
            <div className="grid gap-4 lg:grid-cols-5">

              {/* Deposit/Withdraw swap-style panel — 3 cols */}
              <div className="flex flex-col items-center gap-3 lg:col-span-3">
                {/* Tabs */}
                <div className="flex gap-1 rounded-xl p-0.5" style={{ backgroundColor: oliveDim + "20" }}>
                  {(["deposit", "withdraw"] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => { setTab(t); setAmount(""); }}
                      className="relative rounded-lg px-6 py-2 text-[10px] font-bold uppercase tracking-wider transition-colors"
                      style={{ color: tab === t ? "var(--color-brand)" : "var(--color-olive-dim)" }}
                    >
                      {tab === t && (
                        <motion.div layoutId="vault-tab" className="absolute inset-0 rounded-lg" style={{ backgroundColor: oliveDim + "50" }} />
                      )}
                      <span className="relative z-10">{t}</span>
                    </button>
                  ))}
                </div>

                {/* Input card (top) */}
                <div className="relative w-full rounded-2xl border p-5" style={{ borderColor: oliveDim + "30", backgroundColor: oliveDim + "08" }}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {tab === "deposit" ? (
                        <AssetSelector selected={asset} onSelect={setAsset} />
                      ) : (
                        <div className="flex items-center gap-2 rounded-lg px-3 py-1.5" style={{ backgroundColor: oliveDim + "20" }}>
                          <svg width="16" height="16" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="9" fill="#FC6432" /><path d="M11.5 7.6L13 5.5H11.3L9.7 7.6H8.3L6.7 5.5H5L6.5 7.6H4.5V8.6H13.5V7.6H11.5ZM8.3 10.4L6.7 12.5H5L6.5 10.4H4.5V9.4H13.5V10.4H11.5L13 12.5H11.3L9.7 10.4H8.3Z" fill="white" /></svg>
                          <span className="text-[10px] font-bold" style={{ color: "var(--color-olive)" }}>pLP</span>
                        </div>
                      )}
                      <div>
                        <div className="text-xs font-bold" style={{ color: "var(--color-olive)" }}>
                          {tab === "deposit" ? currentAsset.name : "PerpStacks LP"}
                        </div>
                        <button
                          onClick={() => setAmount(String(maxAmount))}
                          className="text-[9px] transition-colors hover:text-[var(--color-brand)]"
                          style={{ color: "var(--color-olive-dim)" }}
                        >
                          {tab === "deposit" ? `${currentAsset.balance.toLocaleString()} ${asset}` : `${lpBalance.toLocaleString()} pLP`}
                        </button>
                      </div>
                    </div>
                    <button
                      onClick={() => setAmount(String(maxAmount))}
                      className="flex items-center gap-1 rounded-full px-3 py-1 text-[10px] font-bold transition-colors"
                      style={{ backgroundColor: oliveDim + "25", color: "var(--color-olive-dim)" }}
                    >
                      <AnimatePresence mode="popLayout">
                        {amountNum >= maxAmount ? (
                          <motion.span key="using" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>Using </motion.span>
                        ) : (
                          <motion.span key="use" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>Use </motion.span>
                        )}
                      </AnimatePresence>
                      Max
                    </button>
                  </div>

                  <div className="my-4 border-t" style={{ borderColor: oliveDim + "20" }} />

                  {/* Animated number input */}
                  <div className="relative overflow-hidden text-center">
                    <input
                      ref={inputRef}
                      type="text"
                      placeholder="0"
                      value={amount}
                      onChange={(e) => { if (/^[0-9]*\.?[0-9]*$/.test(e.target.value)) setAmount(e.target.value); }}
                      className="w-full bg-transparent text-center text-5xl font-bold tracking-tight text-transparent caret-[var(--color-brand)] outline-none"
                      style={{ caretColor: amount ? "var(--color-brand)" : "transparent" }}
                    />
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <AnimatePresence initial={false} mode="popLayout">
                        {(amount || "0").split("").map((digit, index) => (
                          <motion.span
                            key={`${digit}-${index}`}
                            className="text-5xl font-bold tracking-tight"
                            style={{ color: "var(--color-olive)" }}
                            initial={{ y: "100%", opacity: 0 }}
                            animate={{ y: "0%", opacity: 1 }}
                            exit={{ y: "100%", opacity: 0 }}
                          >
                            {digit}
                          </motion.span>
                        ))}
                      </AnimatePresence>
                    </div>
                  </div>

                  {/* Quick fills */}
                  <div className="mt-4 flex gap-2">
                    {quickFills.map((pct) => (
                      <button
                        key={pct}
                        onClick={() => setAmount(String((maxAmount * pct) / 100))}
                        className="flex-1 rounded-lg py-1.5 text-[10px] font-bold uppercase transition-colors hover:text-[var(--color-brand)]"
                        style={{ backgroundColor: oliveDim + "20", color: "var(--color-olive-dim)" }}
                      >
                        {pct}%
                      </button>
                    ))}
                  </div>

                  {/* Chevron connector */}
                  <div className="absolute -bottom-5 left-1/2 z-10 -translate-x-1/2 rounded-full border p-1.5" style={{ borderColor: oliveDim + "30", backgroundColor: "var(--color-surface)" }}>
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" style={{ color: "var(--color-olive-dim)" }}>
                      <path d="M8 3V13M8 13L4 9M8 13L12 9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                </div>

                {/* Output card (bottom) */}
                <div className="w-full rounded-2xl border p-5" style={{ borderColor: oliveDim + "30", backgroundColor: oliveDim + "08" }}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {tab === "deposit" ? (
                        <div className="flex items-center gap-2 rounded-lg px-3 py-1.5" style={{ backgroundColor: oliveDim + "20" }}>
                          <svg width="16" height="16" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="9" fill="#FC6432" /><path d="M11.5 7.6L13 5.5H11.3L9.7 7.6H8.3L6.7 5.5H5L6.5 7.6H4.5V8.6H13.5V7.6H11.5ZM8.3 10.4L6.7 12.5H5L6.5 10.4H4.5V9.4H13.5V10.4H11.5L13 12.5H11.3L9.7 10.4H8.3Z" fill="white" /></svg>
                          <span className="text-[10px] font-bold" style={{ color: "var(--color-olive)" }}>pLP</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 rounded-lg px-3 py-1.5" style={{ backgroundColor: oliveDim + "20" }}>
                          <StxIcon />
                          <span className="text-[10px] font-bold" style={{ color: "var(--color-olive)" }}>STX</span>
                        </div>
                      )}
                      <div>
                        <div className="text-xs font-bold" style={{ color: "var(--color-olive)" }}>
                          {tab === "deposit" ? "Receive pLP" : "Receive STX"}
                        </div>
                        <div className="text-[9px]" style={{ color: "var(--color-olive-dim)" }}>
                          LP Price: {lpPrice} STX
                        </div>
                      </div>
                    </div>
                    <span className="text-xl font-bold tabular-nums" style={{ color: "var(--color-success)" }}>
                      {amountNum > 0 ? (tab === "deposit" ? `~${depositReceive.toFixed(2)}` : `~${withdrawReceive.toFixed(2)}`) : "0"}
                    </span>
                  </div>
                </div>

                {/* Cooldown (withdraw only) */}
                {tab === "withdraw" && (
                  <div className="flex w-full items-center gap-2 rounded-xl p-3" style={{ backgroundColor: cooldown.ready ? "var(--color-success)" + "10" : "var(--color-danger)" + "10" }}>
                    <div className="h-2 w-2 rounded-full" style={{ backgroundColor: cooldown.ready ? "var(--color-success)" : "var(--color-danger)" }} />
                    <span className="text-[10px] font-bold" style={{ color: cooldown.ready ? "var(--color-success)" : "var(--color-danger)" }}>
                      {cooldown.ready ? "Ready to withdraw" : `Cooldown: ${cooldown.display} remaining`}
                    </span>
                  </div>
                )}

                {/* Insufficient check */}
                <AnimatePresence>
                  {amountNum > maxAmount && (
                    <motion.p
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1, x: [0, -4, 4, -3, 3, 0] }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ x: { delay: 0.1 } }}
                      className="text-[10px] font-bold"
                      style={{ color: "var(--color-danger)" }}
                    >
                      Insufficient {tab === "deposit" ? asset : "pLP"} balance
                    </motion.p>
                  )}
                </AnimatePresence>

                {/* Submit */}
                <motion.button
                  className="w-full rounded-xl py-3.5 text-xs font-bold uppercase tracking-wider"
                  style={{
                    backgroundColor: amountNum > maxAmount || (tab === "withdraw" && !cooldown.ready) ? oliveDim + "30" : "var(--color-brand)",
                    color: amountNum > maxAmount || (tab === "withdraw" && !cooldown.ready) ? "var(--color-olive-dim)" : "var(--color-surface)",
                    cursor: amountNum > maxAmount || (tab === "withdraw" && !cooldown.ready) ? "not-allowed" : "pointer",
                  }}
                  whileTap={amountNum <= maxAmount && (tab === "deposit" || cooldown.ready) ? { scale: 0.97 } : {}}
                >
                  {tab === "deposit" ? "Deposit" : "Withdraw"}
                </motion.button>
              </div>

              {/* Right side — vault info panels — 2 cols */}
              <div className="flex flex-col gap-4 lg:col-span-2">
                {/* Your position */}
                <GradientCard>
                  <div className="p-4">
                    <div className="mb-3 text-xs font-bold uppercase tracking-wider" style={{ color: "var(--color-brand)" }}>Your Position</div>
                    <div className="space-y-2.5">
                      {[
                        { label: "LP Tokens", value: "10,000 pLP", color: "var(--color-olive)" },
                        { label: "Value", value: "10,340 STX", color: "var(--color-olive)" },
                        { label: "Earnings", value: "+340 STX", color: "var(--color-success)" },
                        { label: "Pool Share", value: "0.42%", color: "var(--color-brand)" },
                      ].map((r) => (
                        <div key={r.label} className="flex justify-between text-xs">
                          <span style={{ color: "var(--color-olive-dim)" }}>{r.label}</span>
                          <span className="font-bold" style={{ color: r.color }}>{r.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </GradientCard>

                {/* Utilization */}
                <GradientCard>
                  <div className="p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--color-brand)" }}>Utilization</span>
                      <span className="text-base font-bold" style={{ color: "var(--color-olive)" }}>68%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: oliveDim + "30" }}>
                      <div className="h-full rounded-full" style={{ width: "68%", backgroundColor: "var(--color-brand)" }} />
                    </div>
                    <div className="mt-2 flex items-end gap-0.5">
                      {Array.from({ length: 20 }, (_, i) => (
                        <div key={i} className="flex-1 rounded-sm" style={{ height: 12 + Math.sin(i * 0.5) * 8 + Math.random() * 5, backgroundColor: "var(--color-brand)", opacity: 0.2 + (i / 20) * 0.6 }} />
                      ))}
                    </div>
                  </div>
                </GradientCard>

                {/* Insurance */}
                <GradientCard>
                  <div className="p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--color-brand)" }}>Insurance Fund</span>
                      <span className="text-base font-bold" style={{ color: "var(--color-olive)" }}>$124.5K</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ backgroundColor: oliveDim + "30" }}>
                      <div className="h-full rounded-full" style={{ width: "62%", backgroundColor: "var(--color-success)" }} />
                    </div>
                    <div className="mt-1 flex justify-between text-[8px]" style={{ color: "var(--color-olive-dim)" }}>
                      <span>62% funded</span><span>Target: $200K</span>
                    </div>
                  </div>
                </GradientCard>
              </div>
            </div>

            {/* Activity table */}
            <div className="rounded-lg border" style={{ borderColor: oliveDim + "30" }}>
              <div className="flex items-center justify-between border-b px-5 py-3" style={{ borderColor: oliveDim + "20" }}>
                <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--color-brand)" }}>Vault Activity</span>
                <span className="text-[9px]" style={{ color: "var(--color-olive-dim)" }}>{mockActivity.length} transactions</span>
              </div>
              <div>
                <table className="w-full text-xs">
                  <thead>
                    <tr style={{ color: "var(--color-olive-dim)" }}>
                      <th className="sticky top-0 px-4 py-1.5 text-left font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Type</th>
                      <th className="sticky top-0 px-2 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Amount</th>
                      <th className="sticky top-0 px-2 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}>LP Tokens</th>
                      <th className="sticky top-0 px-4 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mockActivity.map((a, i) => (
                      <tr key={i} className="transition-colors hover:bg-[#4a534015]">
                        <td className="px-4 py-1.5">
                          <span className="rounded px-1.5 py-0.5 text-[9px] font-bold uppercase" style={{
                            color: a.type === "Deposit" ? "var(--color-success)" : "var(--color-brand)",
                            backgroundColor: (a.type === "Deposit" ? "var(--color-success)" : "var(--color-brand)") + "15",
                          }}>{a.type}</span>
                        </td>
                        <td className="px-2 py-1.5 text-right font-bold" style={{ color: "var(--color-olive)" }}>{a.amount}</td>
                        <td className="px-2 py-1.5 text-right" style={{ color: "var(--color-olive-dim)" }}>{a.lp}</td>
                        <td className="px-4 py-1.5 text-right" style={{ color: "var(--color-olive-dim)" }}>{a.time}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            </div>
          </div>
        </div>
      </div>
    </MotionConfig>
  );
}

// ─── Helpers ─────────────────────────────────────────────────────


// ─── Token icons ─────────────────────────────────────────────────

function StxIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 18 18" fill="none">
      <circle cx="9" cy="9" r="9" fill="#FC6432" />
      <path d="M11.5 7.6L13 5.5H11.3L9.7 7.6H8.3L6.7 5.5H5L6.5 7.6H4.5V8.6H13.5V7.6H11.5ZM8.3 10.4L6.7 12.5H5L6.5 10.4H4.5V9.4H13.5V10.4H11.5L13 12.5H11.3L9.7 10.4H8.3Z" fill="white" />
    </svg>
  );
}

function SbtcIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 18 18" fill="none">
      <circle cx="9" cy="9" r="9" fill="#F7931A" />
      <path d="M12.6 7.8c.17-1.15-.7-1.77-1.9-2.18l.39-1.56-.95-.24-.38 1.52c-.25-.06-.5-.12-.77-.18l.38-1.53-.95-.24-.39 1.56c-.2-.05-.41-.1-.6-.14l-1.32-.33-.25 1.02s.7.16.69.17c.38.1.45.35.44.55l-.44 1.78c.03.01.06.02.1.03l-.1-.02-.62 2.5c-.05.12-.17.29-.44.22.01.01-.69-.17-.69-.17l-.47 1.09 1.24.31c.23.06.46.12.68.18l-.39 1.58.95.24.39-1.57c.26.07.51.14.76.2l-.39 1.55.95.24.39-1.58c1.62.31 2.84.18 3.35-1.28.42-1.18-.02-1.86-.87-2.31.62-.14 1.09-.55 1.21-1.39zm-2.16 3.04c-.3 1.18-2.29.54-2.94.38l.52-2.1c.65.16 2.73.48 2.42 1.72zm.3-3.06c-.27 1.08-1.93.53-2.47.4l.48-1.9c.54.13 2.28.38 1.99 1.5z" fill="white" />
    </svg>
  );
}

function UsdcIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 18 18" fill="none">
      <circle cx="9" cy="9" r="9" fill="#2775CA" />
      <path d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zm0 1a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9z" fill="white" fillOpacity="0.3" />
      <path d="M10.5 10.2c0-.8-.5-1.1-1.5-1.2-.7-.1-1-.3-1-.7 0-.3.3-.6.8-.6.5 0 .8.2.9.5h.7c-.1-.6-.5-1-.9-1.1V6.5h-.8v.6c-.7.1-1.1.6-1.1 1.2 0 .7.4 1 1.4 1.2.6.1 1 .3 1 .7 0 .4-.4.7-.9.7-.6 0-.9-.3-1-.6h-.7c.1.5.5 1 1.2 1.1v.6h.8v-.6c.7-.1 1.1-.6 1.1-1.2z" fill="white" />
    </svg>
  );
}
