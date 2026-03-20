import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useUserPositions, useTradeActions } from "../../hooks/useMarket";
import { useOraclePrice } from "../../hooks/useOracle";
import { useWallet } from "../../lib/wallet-context";
import { useState } from "react";

const oliveDim = "#4a5340";

function Badge({ text, color }: { text: string; color: string }) {
  return (
    <span className="rounded px-1.5 py-0.5 text-[9px] font-bold uppercase" style={{ color, backgroundColor: color + "15" }}>
      {text}
    </span>
  );
}

export default function ActivePositions() {
  const navigate = useNavigate();
  const { connected } = useWallet();
  const { positions, refetch } = useUserPositions();
  const { closePosition, pending } = useTradeActions();
  const { data: btcPrice } = useOraclePrice(1);
  const [closingId, setClosingId] = useState<number | null>(null);

  const handleClose = async (pos: typeof positions[0]) => {
    setClosingId(pos.positionId);
    try {
      await closePosition(pos.positionId, {
        market: pos.marketId === 1 ? "BTC-USD" : "STX-USD",
        side: pos.isLong ? "Long" : "Short",
        size: Number(pos.size) / 1e6,
        entryPrice: Number(pos.entryPrice) / 1e8,
        exitPrice: currentPrice,
      });
      refetch();
    } catch (e) {
      console.error("Close failed:", e);
    } finally {
      setClosingId(null);
    }
  };

  const currentPrice = btcPrice?.priceUsd ?? 0;

  return (
    <div className="rounded-lg border" style={{ borderColor: oliveDim + "30" }}>
      <div className="flex items-center justify-between border-b px-4 py-3" style={{ borderColor: oliveDim + "20" }}>
        <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--color-brand)" }}>
          Active Positions
        </span>
        <span className="text-[9px]" style={{ color: "var(--color-olive-dim)" }}>
          {positions.length} open
        </span>
      </div>

      {!connected || positions.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-12">
          <span className="text-xs" style={{ color: "var(--color-olive-dim)" }}>
            {connected ? "No open positions" : "Connect wallet to view positions"}
          </span>
          {connected && (
            <button
              onClick={() => navigate("/trade")}
              className="rounded-lg px-4 py-2 text-[10px] font-bold uppercase tracking-wider"
              style={{ backgroundColor: "var(--color-brand)", color: "var(--color-surface)" }}
            >
              Start Trading
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-[10px]" style={{ fontFamily: "var(--font-mono)" }}>
            <thead>
              <tr style={{ color: "var(--color-olive-dim)" }}>
                <th className="px-4 py-2 text-left font-medium">Market</th>
                <th className="px-2 py-2 text-left font-medium">Side</th>
                <th className="px-2 py-2 text-right font-medium">Size</th>
                <th className="px-2 py-2 text-right font-medium">Entry</th>
                <th className="px-2 py-2 text-right font-medium">Current</th>
                <th className="px-2 py-2 text-right font-medium">Lev</th>
                <th className="px-3 py-2 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {positions.map((p, i) => {
                const sizeStx = Number(p.size) / 1e6;
                const entryUsd = Number(p.entryPrice) / 1e8;
                const leverage = Number(p.leverage) / 1e8;
                const isClosing = closingId === p.positionId;

                return (
                  <motion.tr
                    key={p.positionId}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: i * 0.05 }}
                    className="transition-colors hover:bg-[#4a534015]"
                  >
                    <td className="px-4 py-2 font-bold" style={{ color: "var(--color-olive)" }}>
                      {p.marketId === 1 ? "BTC-USD" : "STX-USD"}
                    </td>
                    <td className="px-2 py-2">
                      <Badge text={p.isLong ? "Long" : "Short"} color={p.isLong ? "var(--color-success)" : "var(--color-danger)"} />
                    </td>
                    <td className="px-2 py-2 text-right" style={{ color: "var(--color-olive)" }}>
                      ${sizeStx.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    </td>
                    <td className="px-2 py-2 text-right" style={{ color: "var(--color-olive)" }}>
                      ${entryUsd.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </td>
                    <td className="px-2 py-2 text-right" style={{ color: "var(--color-olive)" }}>
                      ${currentPrice.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                    </td>
                    <td className="px-2 py-2 text-right" style={{ color: "var(--color-olive-dim)" }}>
                      {leverage.toFixed(1)}x
                    </td>
                    <td className="px-3 py-2 text-right">
                      <button
                        onClick={() => handleClose(p)}
                        disabled={pending || isClosing}
                        className="rounded px-2 py-0.5 text-[9px] font-bold uppercase hover:text-[var(--color-brand)] disabled:opacity-50"
                        style={{ color: "var(--color-olive-dim)", backgroundColor: oliveDim + "20" }}
                      >
                        {isClosing ? "..." : "Close"}
                      </button>
                    </td>
                  </motion.tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
