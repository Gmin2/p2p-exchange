import { motion } from "framer-motion";
import { GradientCard } from "./GradientCard";
import AnimatedNumber from "./AnimatedNumber";
import { useUserPositions } from "../../hooks/useMarket";
import { useUserVault, useVaultStats } from "../../hooks/useVault";
import { useWallet } from "../../lib/wallet-context";

const oliveDim = "#4a5340";

export default function PortfolioCards() {
  const { connected } = useWallet();
  const { positions } = useUserPositions();
  const { info: vaultInfo } = useUserVault();
  const { stats: vaultStats } = useVaultStats();

  const totalCollateral = positions.reduce((s, p) => s + p.collateralAmount, 0n);
  const totalCollateralStx = Number(totalCollateral) / 1e6;
  const lpBalance = vaultInfo ? Number(vaultInfo.lpBalance) / 1e6 : 0;
  const lpPrice = vaultStats?.lpPriceHuman ?? 1;
  const lpValue = lpBalance * lpPrice;
  const poolShare = vaultInfo?.poolShare ?? 0;

  return (
    <div className="grid gap-3 md:grid-cols-3">
      {/* Positions card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
      >
        <GradientCard>
          <div className="p-4">
            <div className="mb-1 flex items-center gap-2">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <path d="M2 12L6 4L9 8L14 2" stroke="var(--color-brand)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--color-brand)" }}>
                Positions
              </span>
            </div>
            <div className="mt-3 text-2xl" style={{ color: "var(--color-olive)" }}>
              <AnimatedNumber value={connected ? totalCollateralStx : 0} prefix="" suffix=" STX" decimals={0} className="text-2xl" />
            </div>
            <div className="mt-1 text-[10px]" style={{ color: "var(--color-olive-dim)" }}>
              {connected ? `${positions.length} open position${positions.length !== 1 ? "s" : ""}` : "Connect wallet"}
            </div>
            <div className="mt-3 flex items-center gap-3">
              <div>
                <div className="text-[9px] uppercase" style={{ color: "var(--color-olive-dim)" }}>Collateral</div>
                <div className="text-[11px] font-bold" style={{ color: "var(--color-olive)" }}>
                  {connected ? `${totalCollateralStx.toLocaleString(undefined, { maximumFractionDigits: 0 })} STX` : "--"}
                </div>
              </div>
              <div className="h-6 w-px" style={{ backgroundColor: oliveDim + "30" }} />
              <div>
                <div className="text-[9px] uppercase" style={{ color: "var(--color-olive-dim)" }}>Unrealized PnL</div>
                <div className="text-[11px] font-bold" style={{ color: "var(--color-olive-dim)" }}>--</div>
              </div>
            </div>
          </div>
        </GradientCard>
      </motion.div>

      {/* Vault card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15, duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
      >
        <GradientCard>
          <div className="p-4">
            <div className="mb-1 flex items-center gap-2">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <rect x="1.5" y="3" width="13" height="10" rx="1.5" stroke="var(--color-brand)" strokeWidth="1.5" />
                <circle cx="8" cy="8" r="2.5" stroke="var(--color-brand)" strokeWidth="1.5" />
              </svg>
              <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--color-brand)" }}>
                Vault Deposits
              </span>
            </div>
            <div className="mt-3 text-2xl" style={{ color: "var(--color-olive)" }}>
              <AnimatedNumber value={connected ? lpValue : 0} prefix="" suffix=" STX" decimals={0} className="text-2xl" />
            </div>
            <div className="mt-1 text-[10px]" style={{ color: "var(--color-olive-dim)" }}>
              {connected ? `${lpBalance.toLocaleString(undefined, { maximumFractionDigits: 0 })} pLP tokens` : "Connect wallet"}
            </div>
            <div className="mt-3 flex items-center gap-3">
              <div>
                <div className="text-[9px] uppercase" style={{ color: "var(--color-olive-dim)" }}>LP Price</div>
                <div className="text-[11px] font-bold" style={{ color: "var(--color-olive)" }}>
                  {lpPrice.toFixed(3)} STX
                </div>
              </div>
              <div className="h-6 w-px" style={{ backgroundColor: oliveDim + "30" }} />
              <div>
                <div className="text-[9px] uppercase" style={{ color: "var(--color-olive-dim)" }}>Pool Share</div>
                <div className="text-[11px] font-bold" style={{ color: "var(--color-brand)" }}>
                  {poolShare.toFixed(2)}%
                </div>
              </div>
            </div>
          </div>
        </GradientCard>
      </motion.div>

      {/* Protocol stats card */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
      >
        <GradientCard>
          <div className="p-4">
            <div className="mb-1 flex items-center gap-2">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
                <path d="M8 1L3 9H7.5L6.5 15L13 7H8.5L10 1" stroke="var(--color-brand)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--color-brand)" }}>
                Protocol
              </span>
            </div>
            <div className="mt-3 text-2xl" style={{ color: "var(--color-olive)" }}>
              <AnimatedNumber
                value={vaultStats ? Number(vaultStats.totalDeposits) / 1e6 : 0}
                prefix=""
                suffix=" STX"
                decimals={0}
                className="text-2xl"
              />
            </div>
            <div className="mt-1 text-[10px]" style={{ color: "var(--color-olive-dim)" }}>
              Total Value Locked
            </div>
            <div className="mt-3 flex items-center gap-3">
              <div>
                <div className="text-[9px] uppercase" style={{ color: "var(--color-olive-dim)" }}>Utilization</div>
                <div className="text-[11px] font-bold" style={{ color: "var(--color-olive)" }}>
                  {vaultStats ? `${vaultStats.utilizationRatio.toFixed(1)}%` : "--"}
                </div>
              </div>
              <div className="h-6 w-px" style={{ backgroundColor: oliveDim + "30" }} />
              <div>
                <div className="text-[9px] uppercase" style={{ color: "var(--color-olive-dim)" }}>Positions</div>
                <div className="text-[11px] font-bold" style={{ color: "var(--color-olive)" }}>
                  {vaultStats?.positionNonce ?? 0}
                </div>
              </div>
            </div>
          </div>
        </GradientCard>
      </motion.div>
    </div>
  );
}
