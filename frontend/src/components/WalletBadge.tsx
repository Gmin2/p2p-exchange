import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useWallet } from "../lib/wallet-context";

const oliveDim = "#4a5340";

export default function WalletBadge() {
  const { connected, connect, disconnect, shortAddress, stxBalance, isDevnet, devnetWallets, devnetWallet } = useWallet();
  const [showPicker, setShowPicker] = useState(false);

  const balanceStr = connected
    ? `${(Number(stxBalance) / 1e6).toLocaleString(undefined, { maximumFractionDigits: 0 })} STX`
    : null;

  if (connected) {
    return (
      <div className="ml-auto flex items-center gap-2">
        {devnetWallet && (
          <span className="text-[9px] font-bold tracking-wider" style={{ color: "#22c55e" }}>
            {devnetWallet.label}
          </span>
        )}
        {balanceStr && (
          <span className="text-[9px] font-bold tracking-wider" style={{ color: "var(--color-olive-dim)" }}>
            {balanceStr}
          </span>
        )}
        <span
          className="rounded px-2 py-0.5 text-[9px] font-bold tracking-wider"
          style={{ backgroundColor: "var(--color-brand)", color: "var(--color-surface)" }}
        >
          {shortAddress}
        </span>

        {/* Switch wallet */}
        <div className="relative">
          <button
            onClick={() => setShowPicker(!showPicker)}
            className="flex h-5 w-5 items-center justify-center rounded transition-colors hover:bg-white/10"
            title="Switch wallet"
          >
            <svg width="10" height="10" viewBox="0 0 16 16" fill="none">
              <path d="M11 1L15 5L11 9" stroke="var(--color-olive-dim)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M15 5H5C2.8 5 1 6.8 1 9" stroke="var(--color-olive-dim)" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M5 15L1 11L5 7" stroke="var(--color-olive-dim)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M1 11H11C13.2 11 15 9.2 15 7" stroke="var(--color-olive-dim)" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>

          <AnimatePresence>
            {showPicker && (
              <motion.div
                initial={{ opacity: 0, y: -4, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.95 }}
                transition={{ duration: 0.12 }}
                className="absolute right-0 top-full z-50 mt-1.5 w-52 overflow-hidden rounded-lg border"
                style={{
                  borderColor: `${oliveDim}60`,
                  backgroundColor: "#0b100df0",
                  backdropFilter: "blur(12px)",
                  fontFamily: "var(--font-mono)",
                }}
              >
                {isDevnet && devnetWallets.map((w) => (
                  <button
                    key={w.stxAddress}
                    onClick={() => { connect(w); setShowPicker(false); }}
                    className="flex w-full items-center justify-between px-3 py-2 text-left transition-colors hover:bg-white/5"
                    style={{ backgroundColor: devnetWallet?.stxAddress === w.stxAddress ? "var(--color-brand)" + "10" : undefined }}
                  >
                    <span className="text-[10px] font-bold" style={{ color: devnetWallet?.stxAddress === w.stxAddress ? "var(--color-brand)" : "var(--color-olive)" }}>
                      {w.label}
                    </span>
                    <span className="text-[8px] tracking-wider" style={{ color: "var(--color-olive-dim)" }}>{w.stxAddress.slice(0, 6)}...</span>
                  </button>
                ))}
                <button
                  onClick={() => { disconnect(); setShowPicker(false); }}
                  className="flex w-full items-center gap-2 border-t px-3 py-2 text-left text-[10px] font-bold uppercase tracking-wider transition-colors hover:bg-white/5"
                  style={{ borderColor: `${oliveDim}30`, color: "#ef4444" }}
                >
                  <svg width="10" height="10" viewBox="0 0 16 16" fill="none">
                    <path d="M6 2H3C2 2 1 3 1 4V12C1 13 2 14 3 14H6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                    <path d="M10 11L14 8L10 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M14 8H6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                  Disconnect
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    );
  }

  return (
    <div className="relative ml-auto">
      <button
        onClick={() => isDevnet ? setShowPicker(!showPicker) : connect()}
        className="rounded px-3 py-1 text-[10px] font-bold uppercase tracking-wider"
        style={{ backgroundColor: "var(--color-brand)", color: "var(--color-surface)" }}
      >
        Connect
      </button>
      <AnimatePresence>
        {showPicker && isDevnet && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.95 }}
            transition={{ duration: 0.12 }}
            className="absolute right-0 top-full z-50 mt-1.5 w-52 overflow-hidden rounded-lg border"
            style={{
              borderColor: `${oliveDim}60`,
              backgroundColor: "#0b100df0",
              backdropFilter: "blur(12px)",
              fontFamily: "var(--font-mono)",
            }}
          >
            {devnetWallets.map((w) => (
              <button
                key={w.stxAddress}
                onClick={() => { connect(w); setShowPicker(false); }}
                className="flex w-full items-center justify-between px-3 py-2 text-left transition-colors hover:bg-white/5"
              >
                <span className="text-[10px] font-bold" style={{ color: "var(--color-olive)" }}>{w.label}</span>
                <span className="text-[8px] tracking-wider" style={{ color: "var(--color-olive-dim)" }}>{w.stxAddress.slice(0, 6)}...</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
