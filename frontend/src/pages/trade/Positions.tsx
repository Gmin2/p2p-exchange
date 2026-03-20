import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import { useUserPositions, useTradeActions } from "../../hooks/useMarket";
import { useOraclePrice } from "../../hooks/useOracle";
import { useWallet } from "../../lib/wallet-context";
import { getTradeHistory, type TradeEntry } from "../../lib/trade-history";

const oliveDim = "#4a5340";

const tabs = ["Positions", "Order History", "Trades"];

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex items-center justify-center py-10">
      <span className="text-[10px]" style={{ color: "var(--color-olive-dim)" }}>{message}</span>
    </div>
  );
}

function fmtTime(ts: number) {
  return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

export default function Positions() {
  const [activeTab, setActiveTab] = useState(0);
  const { connected, stxAddress } = useWallet();
  const { positions, refetch } = useUserPositions(30000);
  const { closePosition, pending } = useTradeActions();
  const { data: btcPrice } = useOraclePrice(1, 10000);
  const [closingId, setClosingId] = useState<number | null>(null);

  const currentPrice = btcPrice?.price ?? 0n;
  const currentPriceUsd = btcPrice?.priceUsd ?? 0;

  // Trade history from localStorage
  const history = connected ? getTradeHistory(stxAddress ?? undefined) : [];
  const orderHistory = history.filter((e) => e.type === "open");
  const tradeHistory = history.filter((e) => e.type === "close");

  const handleClose = async (pos: typeof positions[0]) => {
    setClosingId(pos.positionId);
    try {
      await closePosition(pos.positionId, {
        market: pos.marketId === 1 ? "BTC-USD" : "STX-USD",
        side: pos.isLong ? "Long" : "Short",
        size: Number(pos.size) / 1e8,
        entryPrice: Number(pos.entryPrice) / 1e8,
        exitPrice: currentPriceUsd,
      });
      refetch();
    } catch (e) {
      console.error("Close failed:", e);
    } finally {
      setClosingId(null);
    }
  };

  function calcPnl(pos: typeof positions[0]) {
    if (currentPrice === 0n) return { value: 0, negative: false };
    const size = Number(pos.size); // microSTX
    const entry = Number(pos.entryPrice); // 8-dec
    const current = Number(currentPrice); // 8-dec
    if (pos.isLong) {
      const pnl = (size * (current - entry)) / entry; // result in microSTX
      return { value: Math.abs(pnl) / 1e6, negative: pnl < 0 }; // display in STX
    } else {
      const pnl = (size * (entry - current)) / entry;
      return { value: Math.abs(pnl) / 1e6, negative: pnl < 0 };
    }
  }

  const counts = [positions.length, orderHistory.length, tradeHistory.length];

  return (
    <div className="flex h-full flex-col" style={{ fontFamily: "var(--font-mono)" }}>
      {/* Tab bar */}
      <div className="flex shrink-0 overflow-x-auto border-b" style={{ borderColor: oliveDim + "30" }}>
        {tabs.map((tab, i) => (
          <button
            key={tab}
            onClick={() => setActiveTab(i)}
            className="relative shrink-0 px-3 py-2 text-[10px] font-bold uppercase tracking-wider whitespace-nowrap transition-colors"
            style={{ color: activeTab === i ? "var(--color-brand)" : "var(--color-olive-dim)" }}
          >
            {activeTab === i && (
              <motion.div
                layoutId="positions-tab"
                className="absolute inset-x-0 bottom-0 h-[2px]"
                style={{ backgroundColor: "var(--color-brand)" }}
              />
            )}
            {tab} <span style={{ color: oliveDim + "60" }}>({counts[i]})</span>
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="min-h-0 flex-1 overflow-auto">
        <AnimatePresence mode="wait">
          {/* Positions (real on-chain) */}
          {activeTab === 0 && (
            <motion.div key="pos" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {!connected ? (
                <EmptyState message="Connect wallet to view positions" />
              ) : positions.length === 0 ? (
                <EmptyState message="No open positions" />
              ) : (
                <table className="w-full text-[10px]">
                  <thead>
                    <tr style={{ color: "var(--color-olive-dim)" }}>
                      <th className="sticky top-0 px-3 py-1.5 text-left font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Market</th>
                      <th className="sticky top-0 px-2 py-1.5 text-left font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Side</th>
                      <th className="sticky top-0 px-2 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Size</th>
                      <th className="sticky top-0 px-2 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Entry</th>
                      <th className="sticky top-0 px-2 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Mark</th>
                      <th className="sticky top-0 px-2 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}>PnL</th>
                      <th className="sticky top-0 px-2 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Lev</th>
                      <th className="sticky top-0 px-3 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}></th>
                    </tr>
                  </thead>
                  <tbody>
                    {positions.map((p) => {
                      const pnl = calcPnl(p);
                      const sizeUsd = Number(p.size) / 1e6; // microSTX
                      const entryUsd = Number(p.entryPrice) / 1e8; // 8-dec oracle price
                      const lev = Number(p.leverage) / 1e8;
                      const isClosing = closingId === p.positionId;

                      return (
                        <tr key={p.positionId} className="transition-colors hover:bg-[#4a534015]">
                          <td className="px-3 py-1.5 font-bold" style={{ color: "var(--color-olive)" }}>
                            {p.marketId === 1 ? "BTC-USD" : "STX-USD"}
                          </td>
                          <td className="px-2 py-1.5">
                            <Badge text={p.isLong ? "Long" : "Short"} color={p.isLong ? "var(--color-success)" : "var(--color-danger)"} />
                          </td>
                          <td className="px-2 py-1.5 text-right" style={{ color: "var(--color-olive)" }}>
                            ${sizeUsd.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                          </td>
                          <td className="px-2 py-1.5 text-right" style={{ color: "var(--color-olive)" }}>
                            ${entryUsd.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                          </td>
                          <td className="px-2 py-1.5 text-right" style={{ color: "var(--color-olive)" }}>
                            ${currentPriceUsd.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                          </td>
                          <td className="px-2 py-1.5 text-right font-bold" style={{ color: pnl.negative ? "var(--color-danger)" : "var(--color-success)" }}>
                            {pnl.negative ? "-" : "+"}${pnl.value.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                          </td>
                          <td className="px-2 py-1.5 text-right" style={{ color: "var(--color-olive-dim)" }}>
                            {lev.toFixed(1)}x
                          </td>
                          <td className="px-3 py-1.5 text-right">
                            <button
                              onClick={() => handleClose(p)}
                              disabled={pending || isClosing}
                              className="rounded px-2 py-0.5 text-[9px] font-bold uppercase hover:text-[var(--color-brand)] disabled:opacity-50"
                              style={{ color: "var(--color-olive-dim)", backgroundColor: oliveDim + "20" }}
                            >
                              {isClosing ? "..." : "Close"}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </motion.div>
          )}

          {/* Order History (opens from localStorage) */}
          {activeTab === 1 && (
            <motion.div key="hist" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {orderHistory.length === 0 ? (
                <EmptyState message={connected ? "No order history yet" : "Connect wallet"} />
              ) : (
                <HistoryTable entries={orderHistory} showPnl={false} />
              )}
            </motion.div>
          )}

          {/* Trades (closes from localStorage) */}
          {activeTab === 2 && (
            <motion.div key="trades" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {tradeHistory.length === 0 ? (
                <EmptyState message={connected ? "No trades yet" : "Connect wallet"} />
              ) : (
                <HistoryTable entries={tradeHistory} showPnl={true} />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function HistoryTable({ entries, showPnl }: { entries: TradeEntry[]; showPnl: boolean }) {
  return (
    <table className="w-full text-[10px]">
      <thead>
        <tr style={{ color: "var(--color-olive-dim)" }}>
          <th className="sticky top-0 px-3 py-1.5 text-left font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Market</th>
          <th className="sticky top-0 px-2 py-1.5 text-left font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Type</th>
          <th className="sticky top-0 px-2 py-1.5 text-left font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Side</th>
          <th className="sticky top-0 px-2 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Size</th>
          <th className="sticky top-0 px-2 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Price</th>
          <th className="sticky top-0 px-2 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Fee</th>
          {showPnl && <th className="sticky top-0 px-2 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}>PnL</th>}
          <th className="sticky top-0 px-3 py-1.5 text-right font-medium" style={{ backgroundColor: "var(--color-surface)" }}>Time</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((e) => (
          <tr key={e.id} className="transition-colors hover:bg-[#4a534015]">
            <td className="px-3 py-1.5 font-bold" style={{ color: "var(--color-olive)" }}>{e.market}</td>
            <td className="px-2 py-1.5">
              <Badge text={e.type === "open" ? "Open" : "Close"} color={e.type === "open" ? "var(--color-brand)" : "var(--color-olive-dim)"} />
            </td>
            <td className="px-2 py-1.5">
              <Badge text={e.side} color={e.side === "Long" ? "var(--color-success)" : "var(--color-danger)"} />
            </td>
            <td className="px-2 py-1.5 text-right" style={{ color: "var(--color-olive)" }}>
              ${e.size.toLocaleString(undefined, { maximumFractionDigits: 0 })}
            </td>
            <td className="px-2 py-1.5 text-right" style={{ color: "var(--color-olive)" }}>
              ${e.price.toLocaleString(undefined, { maximumFractionDigits: 2 })}
            </td>
            <td className="px-2 py-1.5 text-right" style={{ color: "var(--color-olive-dim)" }}>
              ${e.fee.toFixed(2)}
            </td>
            {showPnl && (
              <td className="px-2 py-1.5 text-right font-bold" style={{ color: (e.pnl ?? 0) >= 0 ? "var(--color-success)" : "var(--color-danger)" }}>
                {(e.pnl ?? 0) >= 0 ? "+" : ""}${(e.pnl ?? 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </td>
            )}
            <td className="px-3 py-1.5 text-right" style={{ color: "var(--color-olive-dim)" }}>
              {fmtTime(e.time)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Badge({ text, color }: { text: string; color: string }) {
  return (
    <span className="rounded px-1 py-0.5 text-[9px] font-bold uppercase" style={{ color, backgroundColor: color + "15" }}>
      {text}
    </span>
  );
}
