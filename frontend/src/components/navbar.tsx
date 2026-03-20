import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { type ReactNode, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useWallet } from "../lib/wallet-context";


// Hex values only for alpha-suffix patterns (e.g. `${oliveDim}40`)
const oliveDim = "#4a5340";


function DashboardIcon({ size = 16, filled = false }: { size?: number; filled?: boolean }) {
  return filled ? (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="1" y="1" width="6" height="6" rx="1" fill="currentColor" />
      <rect x="9" y="1" width="6" height="3" rx="1" fill="currentColor" />
      <rect x="9" y="6" width="6" height="9" rx="1" fill="currentColor" />
      <rect x="1" y="9" width="6" height="6" rx="1" fill="currentColor" />
    </svg>
  ) : (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="1" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <rect x="9" y="1" width="6" height="3" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <rect x="9" y="6" width="6" height="9" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <rect x="1" y="9" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function HomeIcon({ size = 16, filled = false }: { size?: number; filled?: boolean }) {
  return filled ? (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M2 8L8 2L14 8V13.5C14 14 13.5 14 13 14H10V10.5H6V14H3C2.5 14 2 14 2 13.5V8Z" fill="currentColor" />
    </svg>
  ) : (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M2 8L8 2L14 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3.5 9V13.5H6.5V10.5H9.5V13.5H12.5V9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function TradeIcon({ size = 16, filled = false }: { size?: number; filled?: boolean }) {
  return filled ? (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M2 12L6 4L9 8L14 2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M11 2H14V5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="currentColor" />
      <path d="M2 14H14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  ) : (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M2 12L6 4L9 8L14 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M11 2H14V5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M2 14H14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function VaultIcon({ size = 16, filled = false }: { size?: number; filled?: boolean }) {
  return filled ? (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="1.5" y="3" width="13" height="10" rx="1.5" fill="currentColor" />
      <circle cx="8" cy="8" r="2.5" fill="var(--color-surface)" />
      <circle cx="8" cy="8" r="1" fill="currentColor" />
    </svg>
  ) : (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="1.5" y="3" width="13" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="8" cy="8" r="2.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 5.5V4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M8 12V10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function LiquidateIcon({ size = 16, filled = false }: { size?: number; filled?: boolean }) {
  return filled ? (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M8 1L3 9H7.5L6.5 15L13 7H8.5L10 1Z" fill="currentColor" />
    </svg>
  ) : (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M8 1L3 9H7.5L6.5 15L13 7H8.5L10 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DocsIcon({ size = 16, filled = false }: { size?: number; filled?: boolean }) {
  return filled ? (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M3 2H10L13 5V14H3V2Z" fill="currentColor" />
      <path d="M5.5 8H10.5" stroke="var(--color-surface)" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M5.5 10.5H9" stroke="var(--color-surface)" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  ) : (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M3 2H10L13 5V14H3V2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M10 2V5H13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5.5 8H10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M5.5 10.5H9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function WalletIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="1" y="3.5" width="14" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M1 6.5H15" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="9.5" r="1" fill="currentColor" />
      <path d="M3.5 3.5V2.5C3.5 2 4 1.5 4.5 1.5H12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}


interface Tab {
  title: string;
  icon: ({ size, filled }: { size?: number; filled?: boolean }) => ReactNode;
}

const tabs: (Tab & { gap?: number; path: string })[] = [
  { title: "Home", icon: HomeIcon, path: "/" },
  { title: "Dashboard", icon: DashboardIcon, path: "/dashboard" },
  { title: "Trade", icon: TradeIcon, gap: 18, path: "/trade" },
  { title: "Vault", icon: VaultIcon, gap: 18, path: "/vault" },
  { title: "Liquidate", icon: LiquidateIcon, path: "/liquidate" },
  { title: "Docs", icon: DocsIcon, path: "/docs" },
];

const spring = { type: "spring" as const, bounce: 0, duration: 0.45 };


const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const selected = tabs.findIndex((t) => t.path === location.pathname);
  const [hovered, setHovered] = useState<number | null>(null);
  const { connected, connect, disconnect, shortAddress, stxBalance, isDevnet, devnetWallets, devnetWallet } = useWallet();
  const [showWalletPicker, setShowWalletPicker] = useState(false);

  const formattedBalance = connected
    ? `${(Number(stxBalance) / 1_000_000).toLocaleString(undefined, { maximumFractionDigits: 0 })} STX`
    : null;

  return (
    <MotionConfig transition={spring}>
      <nav
        className="fixed top-4 left-0 z-50 flex w-full items-center justify-center gap-3 px-5 md:justify-between md:px-8"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        {/* Tabs */}
        <motion.div
          className="flex items-center gap-1 rounded-2xl border px-2 py-1.5"
          style={{
            borderColor: "var(--color-brand)",
            backgroundColor: "#000000e6",
            backdropFilter: "blur(16px)",
            WebkitBackdropFilter: "blur(16px)",
          }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
        >
          {tabs.map((tab, index) => {
            const isSelected = selected === index;
            const isHovered = hovered === index && !isSelected;
            return (
              <motion.button
                key={tab.title}
                onClick={() => navigate(tab.path)}
                onMouseEnter={() => setHovered(index)}
                onMouseLeave={() => setHovered(null)}
                className="relative flex h-8 items-center justify-center rounded-xl"
                initial={false}
                animate={{
                  paddingLeft: isSelected ? 14 : 10,
                  paddingRight: isSelected ? 14 : 10,
                  color: isSelected ? "var(--color-brand)" : isHovered ? "var(--color-olive)" : "var(--color-olive-dim)",
                }}
                transition={spring}
              >
                {/* Selected bg pill */}
                {isSelected && (
                  <motion.div
                    layoutId="nav-active"
                    className="absolute inset-0 rounded-xl"
                    style={{
                      backgroundColor: "var(--color-brand)",
                    }}
                    transition={spring}
                  />
                )}

                <span className="relative z-10 flex items-center" style={{ color: isSelected ? "var(--color-surface)" : undefined }}>
                  <tab.icon size={14} filled={isSelected} />
                </span>

                {/* Selected: spacer + inline label */}
                <AnimatePresence initial={false}>
                  {isSelected && (
                    <>
                      <motion.span
                        initial={{ width: 0 }}
                        animate={{ width: tab.gap ?? 10 }}
                        exit={{ width: 0 }}
                        transition={spring}
                        className="relative z-10 shrink-0"
                        aria-hidden="true"
                      />
                      <motion.span
                        initial={{ width: 0, opacity: 0 }}
                        animate={{ width: "auto", opacity: 1 }}
                        exit={{ width: 0, opacity: 0 }}
                        transition={spring}
                        className="relative z-10 overflow-hidden whitespace-nowrap font-bold uppercase tracking-[0.15em]"
                        style={{ fontSize: 10, color: "var(--color-surface)" }}
                      >
                        {tab.title}
                      </motion.span>
                    </>
                  )}
                </AnimatePresence>

                {/* Hovered (not selected): floating label below */}
                <AnimatePresence>
                  {isHovered && (
                    <motion.span
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.15, ease: [0.23, 1, 0.32, 1] }}
                      className="pointer-events-none absolute top-full left-1/2 mt-2 -translate-x-1/2 whitespace-nowrap rounded px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.2em]"
                      style={{
                        backgroundColor: "#000",
                        color: "var(--color-olive)",
                        border: `1px solid ${oliveDim}40`,
                      }}
                    >
                      {tab.title}
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            );
          })}
        </motion.div>

        {/* Right side -- wallet */}
        {connected ? (
          <motion.div
            className="flex items-center gap-2 rounded-2xl border px-2 py-1.5"
            style={{
              borderColor: "var(--color-brand)",
              backgroundColor: "#000000e6",
              backdropFilter: "blur(16px)",
              fontFamily: "var(--font-mono)",
            }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
          >
            {isDevnet && devnetWallet && (
              <span
                className="hidden px-2 text-[10px] font-bold tracking-wider sm:inline"
                style={{ color: "#22c55e" }}
              >
                {devnetWallet.label}
              </span>
            )}
            {formattedBalance && (
              <span
                className="hidden px-2 text-[10px] font-bold tracking-wider sm:inline"
                style={{ color: "var(--color-olive)" }}
              >
                {formattedBalance}
              </span>
            )}
            <span
              className="rounded-lg px-2.5 py-1.5 text-[10px] font-bold tracking-wider"
              style={{
                backgroundColor: "var(--color-brand)",
                color: "var(--color-surface)",
              }}
            >
              {shortAddress}
            </span>
            <motion.button
              onClick={disconnect}
              className="rounded-lg px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider"
              style={{ color: "var(--color-olive-dim)" }}
              whileHover={{ color: "#ef4444" }}
            >
              &times;
            </motion.button>
          </motion.div>
        ) : (
          <div className="relative">
            <motion.button
              onClick={() => isDevnet ? setShowWalletPicker(!showWalletPicker) : connect()}
              className="flex items-center gap-2 rounded-2xl border px-5 py-2 text-xs font-bold uppercase tracking-[0.15em] transition-[transform,background-color,color] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.97]"
              style={{
                borderColor: "var(--color-brand)",
                color: "var(--color-surface)",
                backgroundColor: "var(--color-brand)",
                fontFamily: "var(--font-mono)",
                outlineColor: "var(--color-brand)",
              }}
              whileHover={{ backgroundColor: "#FF8A5C" }}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
            >
              <WalletIcon size={14} />
              <span className="hidden sm:inline">{isDevnet ? "Devnet" : "Connect"}</span>
            </motion.button>

            {/* Devnet wallet picker dropdown */}
            <AnimatePresence>
              {showWalletPicker && isDevnet && (
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-full mt-2 w-64 overflow-hidden rounded-xl border"
                  style={{
                    borderColor: `${oliveDim}60`,
                    backgroundColor: "#0b100de6",
                    backdropFilter: "blur(16px)",
                    fontFamily: "var(--font-mono)",
                  }}
                >
                  <div
                    className="px-3 py-2 text-[9px] font-bold uppercase tracking-[0.2em]"
                    style={{ color: "var(--color-olive-dim)", borderBottom: `1px solid ${oliveDim}30` }}
                  >
                    Select devnet wallet
                  </div>
                  {devnetWallets.map((w) => (
                    <button
                      key={w.stxAddress}
                      onClick={() => {
                        connect(w);
                        setShowWalletPicker(false);
                      }}
                      className="flex w-full items-center justify-between px-3 py-2.5 text-left transition-colors hover:bg-white/5"
                    >
                      <span className="text-[11px] font-bold" style={{ color: "var(--color-olive)" }}>
                        {w.label}
                      </span>
                      <span className="text-[9px] tracking-wider" style={{ color: "var(--color-olive-dim)" }}>
                        {w.stxAddress.slice(0, 8)}...
                      </span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </nav>
    </MotionConfig>
  );
};

export { Navbar };
