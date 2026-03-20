import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";
import { useWallet } from "../../lib/wallet-context";

const oliveDim = "#4a5340";

const navItems = [
  { path: "/dashboard", label: "Dashboard", icon: DashboardIcon },
  { path: "/trade", label: "Trade", icon: TradeIcon },
  { path: "/vault", label: "Vault", icon: VaultIcon },
  { path: "/liquidate", label: "Liquidate", icon: LiquidateIcon },
  { path: "/docs", label: "Docs", icon: DocsIcon },
];

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { connected, connect, disconnect, shortAddress, stxBalance, isDevnet, devnetWallets, devnetWallet } = useWallet();
  const [showPicker, setShowPicker] = useState(false);

  const balanceStr = connected
    ? `${(Number(stxBalance) / 1e6).toLocaleString(undefined, { maximumFractionDigits: 0 })}`
    : null;

  return (
    <div
      className="flex h-full w-12 shrink-0 flex-col items-center border-r py-3"
      style={{ borderColor: oliveDim + "30", backgroundColor: oliveDim + "08" }}
    >
      {/* Logo */}
      <button
        onClick={() => navigate("/")}
        className="mb-4 flex h-7 w-7 items-center justify-center rounded-md transition-colors"
        style={{ backgroundColor: "var(--color-brand)" }}
      >
        <span className="text-[10px] font-bold" style={{ color: "var(--color-surface)", fontFamily: "var(--font-display)" }}>P</span>
      </button>

      <div className="mb-3 h-px w-5" style={{ backgroundColor: oliveDim + "30" }} />

      {/* Nav icons */}
      <div className="flex flex-1 flex-col items-center gap-1">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className="group relative flex h-9 w-9 items-center justify-center rounded-lg transition-colors"
              style={{
                color: isActive ? "var(--color-brand)" : "var(--color-olive-dim)",
                backgroundColor: isActive ? "var(--color-brand)" + "15" : "transparent",
              }}
              title={item.label}
            >
              <item.icon />
              <span
                className="pointer-events-none absolute left-full ml-2 hidden whitespace-nowrap rounded px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider group-hover:block"
                style={{ backgroundColor: "var(--color-surface)", color: "var(--color-olive)", border: `1px solid ${oliveDim}40`, zIndex: 50 }}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Wallet at bottom */}
      <div className="relative">
        {connected ? (
          <button
            onClick={() => setShowPicker(!showPicker)}
            className="group relative flex h-9 w-9 items-center justify-center rounded-lg transition-colors"
            style={{ color: "var(--color-success)", backgroundColor: "var(--color-success)" + "15" }}
            title={`${devnetWallet?.label ?? shortAddress} | ${balanceStr} STX`}
          >
            <WalletIcon />
            <span
              className="pointer-events-none absolute left-full ml-2 hidden whitespace-nowrap rounded px-2 py-0.5 text-[9px] font-bold tracking-wider group-hover:block"
              style={{ backgroundColor: "var(--color-surface)", color: "var(--color-olive)", border: `1px solid ${oliveDim}40`, zIndex: 50 }}
            >
              {devnetWallet?.label ?? shortAddress} &middot; {balanceStr} STX
            </span>
          </button>
        ) : (
          <button
            onClick={() => isDevnet ? setShowPicker(!showPicker) : connect()}
            className="group relative flex h-9 w-9 items-center justify-center rounded-lg transition-colors"
            style={{ color: "var(--color-olive-dim)" }}
            title="Connect Wallet"
          >
            <WalletIcon />
            <span
              className="pointer-events-none absolute left-full ml-2 hidden whitespace-nowrap rounded px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider group-hover:block"
              style={{ backgroundColor: "var(--color-surface)", color: "var(--color-olive)", border: `1px solid ${oliveDim}40`, zIndex: 50 }}
            >
              Connect
            </span>
          </button>
        )}

        {/* Devnet wallet picker popup */}
        <AnimatePresence>
          {showPicker && (
            <motion.div
              initial={{ opacity: 0, x: -8, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -8, scale: 0.95 }}
              transition={{ duration: 0.15 }}
              className="absolute bottom-0 left-full z-50 ml-2 w-56 overflow-hidden rounded-xl border"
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
                {connected ? "Switch wallet" : "Select wallet"}
              </div>
              {isDevnet && devnetWallets.map((w) => (
                <button
                  key={w.stxAddress}
                  onClick={() => {
                    connect(w);
                    setShowPicker(false);
                  }}
                  className="flex w-full items-center justify-between px-3 py-2 text-left transition-colors hover:bg-white/5"
                  style={{ backgroundColor: devnetWallet?.stxAddress === w.stxAddress ? "var(--color-brand)" + "10" : undefined }}
                >
                  <span className="text-[10px] font-bold" style={{ color: devnetWallet?.stxAddress === w.stxAddress ? "var(--color-brand)" : "var(--color-olive)" }}>
                    {w.label}
                  </span>
                  <span className="text-[8px] tracking-wider" style={{ color: "var(--color-olive-dim)" }}>
                    {w.stxAddress.slice(0, 6)}...
                  </span>
                </button>
              ))}
              {connected && (
                <button
                  onClick={() => {
                    disconnect();
                    setShowPicker(false);
                  }}
                  className="w-full border-t px-3 py-2 text-left text-[10px] font-bold uppercase tracking-wider transition-colors hover:bg-white/5"
                  style={{ borderColor: `${oliveDim}30`, color: "#ef4444" }}
                >
                  Disconnect
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// Slim icons (14px)
function TradeIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <path d="M2 12L6 4L9 8L14 2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M11 2H14V5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function VaultIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <rect x="1.5" y="3" width="13" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="8" cy="8" r="2.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function LiquidateIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <path d="M8 1L3 9H7.5L6.5 15L13 7H8.5L10 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DashboardIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <rect x="1" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <rect x="9" y="1" width="6" height="3" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <rect x="9" y="6" width="6" height="9" rx="1" stroke="currentColor" strokeWidth="1.5" />
      <rect x="1" y="9" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function DocsIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <path d="M3 2H10L13 5V14H3V2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M5.5 8H10.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M5.5 10.5H9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function WalletIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
      <rect x="1" y="3.5" width="14" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M1 6.5H15" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="12" cy="9.5" r="1" fill="currentColor" />
    </svg>
  );
}
