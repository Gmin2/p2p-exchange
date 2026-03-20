import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const oliveDim = "#4a5340";

const markets = [
  { pair: "BTC-USD", icon: BtcIcon, price: "$67,842.00", change: "+2.48%", up: true, vol: "$42.8M" },
  { pair: "STX-USD", icon: StxIcon, price: "$2.15", change: "-1.20%", up: false, vol: "$8.2M" },
  { pair: "ETH-USD", icon: EthIcon, price: "$3,445.86", change: "+0.87%", up: true, vol: "$31.5M" },
  { pair: "SOL-USD", icon: SolIcon, price: "$142.30", change: "+4.12%", up: true, vol: "$18.4M" },
  { pair: "DOGE-USD", icon: GenericIcon, price: "$0.094", change: "-3.50%", up: false, vol: "$5.1M" },
  { pair: "AR-USD", icon: GenericIcon, price: "$28.40", change: "+1.65%", up: true, vol: "$2.3M" },
  { pair: "LINK-USD", icon: GenericIcon, price: "$14.80", change: "-0.42%", up: false, vol: "$6.7M" },
  { pair: "AVAX-USD", icon: GenericIcon, price: "$35.20", change: "+2.10%", up: true, vol: "$4.9M" },
];

export default function MarketSelector({ current = "BTC-USD" }: { current?: string }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = markets.filter((m) =>
    m.pair.toLowerCase().includes(search.toLowerCase()),
  );

  // Close on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Focus search on open
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  const currentMarket = markets.find((m) => m.pair === current) || markets[0];

  return (
    <div ref={ref} className="relative">
      {/* Trigger */}
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-lg px-2 py-1 transition-colors"
        style={{ backgroundColor: open ? oliveDim + "20" : "transparent" }}
      >
        <currentMarket.icon />
        <span className="text-sm font-bold" style={{ color: "var(--color-brand)" }}>{current}</span>
        <div className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: "var(--color-success)" }} />
        <svg width="10" height="10" viewBox="0 0 10 10" fill="none" style={{ color: "var(--color-olive-dim)" }}>
          <path d="M2 4L5 7L8 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {/* Dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.15, ease: [0.23, 1, 0.32, 1] }}
            className="absolute top-full left-0 z-50 mt-1 w-[320px] overflow-hidden rounded-xl border"
            style={{
              borderColor: oliveDim + "40",
              backgroundColor: "var(--color-surface)",
              boxShadow: "0 8px 32px rgba(0,0,0,0.5)",
            }}
          >
            {/* Search */}
            <div className="border-b p-2" style={{ borderColor: oliveDim + "30" }}>
              <div
                className="flex items-center gap-2 rounded-lg px-3 py-2"
                style={{ backgroundColor: oliveDim + "15" }}
              >
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none" style={{ color: "var(--color-olive-dim)" }}>
                  <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.5" />
                  <path d="M11 11L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Search markets..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-transparent text-xs outline-none"
                  style={{ color: "var(--color-olive)", fontFamily: "var(--font-mono)" }}
                />
              </div>
            </div>

            {/* Column header */}
            <div className="flex items-center px-3 py-1.5 text-[9px] uppercase tracking-wider" style={{ color: "var(--color-olive-dim)" }}>
              <span className="flex-1">Market</span>
              <span className="w-24 text-right">Price</span>
              <span className="w-16 text-right">24h %</span>
              <span className="w-16 text-right">Volume</span>
            </div>

            {/* Markets list */}
            <div className="max-h-[280px] overflow-y-auto">
              {filtered.length === 0 && (
                <div className="py-6 text-center text-[10px]" style={{ color: "var(--color-olive-dim)" }}>
                  No markets found
                </div>
              )}
              {filtered.map((m, i) => (
                <motion.button
                  key={m.pair}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.02 }}
                  onClick={() => { setOpen(false); setSearch(""); }}
                  className="flex w-full items-center px-3 py-2 text-[10px] transition-colors"
                  style={{ backgroundColor: m.pair === current ? oliveDim + "15" : "transparent" }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = oliveDim + "15")}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = m.pair === current ? oliveDim + "15" : "transparent")}
                >
                  <div className="flex flex-1 items-center gap-2">
                    <m.icon />
                    <span className="font-bold" style={{ color: m.pair === current ? "var(--color-brand)" : "var(--color-olive)" }}>
                      {m.pair}
                    </span>
                  </div>
                  <span className="w-24 text-right" style={{ color: "var(--color-olive)" }}>{m.price}</span>
                  <span className="w-16 text-right font-bold" style={{ color: m.up ? "var(--color-success)" : "var(--color-danger)" }}>
                    {m.change}
                  </span>
                  <span className="w-16 text-right" style={{ color: "var(--color-olive-dim)" }}>{m.vol}</span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Token icons (16px) ──────────────────────────────────────────

function BtcIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 18 18" fill="none">
      <circle cx="9" cy="9" r="9" fill="#F7931A" />
      <path d="M12.6 7.8c.17-1.15-.7-1.77-1.9-2.18l.39-1.56-.95-.24-.38 1.52c-.25-.06-.5-.12-.77-.18l.38-1.53-.95-.24-.39 1.56c-.2-.05-.41-.1-.6-.14l-1.32-.33-.25 1.02s.7.16.69.17c.38.1.45.35.44.55l-.44 1.78c.03.01.06.02.1.03l-.1-.02-.62 2.5c-.05.12-.17.29-.44.22.01.01-.69-.17-.69-.17l-.47 1.09 1.24.31c.23.06.46.12.68.18l-.39 1.58.95.24.39-1.57c.26.07.51.14.76.2l-.39 1.55.95.24.39-1.58c1.62.31 2.84.18 3.35-1.28.42-1.18-.02-1.86-.87-2.31.62-.14 1.09-.55 1.21-1.39zm-2.16 3.04c-.3 1.18-2.29.54-2.94.38l.52-2.1c.65.16 2.73.48 2.42 1.72zm.3-3.06c-.27 1.08-1.93.53-2.47.4l.48-1.9c.54.13 2.28.38 1.99 1.5z" fill="white" />
    </svg>
  );
}

function StxIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 18 18" fill="none">
      <circle cx="9" cy="9" r="9" fill="#FC6432" />
      <path d="M11.5 7.6L13 5.5H11.3L9.7 7.6H8.3L6.7 5.5H5L6.5 7.6H4.5V8.6H13.5V7.6H11.5ZM8.3 10.4L6.7 12.5H5L6.5 10.4H4.5V9.4H13.5V10.4H11.5L13 12.5H11.3L9.7 10.4H8.3Z" fill="white" />
    </svg>
  );
}

function EthIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 18 18" fill="none">
      <circle cx="9" cy="9" r="9" fill="#627EEA" />
      <path d="M9 3L5.5 9.2L9 7.5L12.5 9.2L9 3Z" fill="white" fillOpacity="0.6" />
      <path d="M9 7.5L5.5 9.2L9 11.5L12.5 9.2L9 7.5Z" fill="white" />
      <path d="M5.5 9.8L9 15L12.5 9.8L9 12.1L5.5 9.8Z" fill="white" fillOpacity="0.6" />
    </svg>
  );
}

function SolIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 18 18" fill="none">
      <circle cx="9" cy="9" r="9" fill="#14F195" />
      <path d="M5 11.5L7 9.5H13L11 11.5H5Z" fill="#0b100d" />
      <path d="M5 6.5L7 8.5H13L11 6.5H5Z" fill="#0b100d" />
      <path d="M5 9L7 7H13L11 9H5Z" fill="#0b100d" />
    </svg>
  );
}

function GenericIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 18 18" fill="none">
      <circle cx="9" cy="9" r="9" fill="#4a5340" />
      <circle cx="9" cy="9" r="4" stroke="white" strokeWidth="1.5" fill="none" />
    </svg>
  );
}
