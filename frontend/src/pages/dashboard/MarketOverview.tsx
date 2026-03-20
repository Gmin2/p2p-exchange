import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useOraclePrice } from "../../hooks/useOracle";
import { useMarketState } from "../../hooks/useMarket";
import { useFundingRate } from "../../hooks/useFunding";

const oliveDim = "#4a5340";

function fmt(val: bigint, decimals = 8): string {
  const n = Number(val) / 10 ** decimals;
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(1)}K`;
  return `$${n.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
}

function Badge({ text, color }: { text: string; color: string }) {
  return (
    <span className="rounded px-1.5 py-0.5 text-[9px] font-bold" style={{ color, backgroundColor: color + "15" }}>
      {text}
    </span>
  );
}

function MarketRow({ marketId, pair }: { marketId: number; pair: string }) {
  const navigate = useNavigate();
  const { data: price } = useOraclePrice(marketId);
  const { state } = useMarketState(marketId);
  const { funding } = useFundingRate(marketId);

  const priceStr = price ? `$${price.priceUsd.toLocaleString(undefined, { maximumFractionDigits: 2 })}` : "--";
  const oiLongStr = state ? fmt(state.oiLong) : "--";
  const oiShortStr = state ? fmt(state.oiShort) : "--";
  const fundingStr = funding
    ? `${funding.isPositive ? "+" : "-"}${funding.ratePercentage.toFixed(4)}%`
    : "--";
  const fundingPositive = funding?.isPositive ?? true;

  return (
    <motion.tr
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="cursor-pointer transition-colors hover:bg-[#4a534015]"
      onClick={() => navigate(`/trade?market=${pair.split("-")[0]}`)}
    >
      <td className="px-4 py-2.5">
        <div className="flex items-center gap-2">
          <div className="h-2 w-2 rounded-full" style={{ backgroundColor: "var(--color-success)" }} />
          <span className="font-bold" style={{ color: "var(--color-olive)" }}>{pair}</span>
        </div>
      </td>
      <td className="px-2 py-2.5 text-right font-bold" style={{ color: "var(--color-olive)" }}>{priceStr}</td>
      <td className="px-2 py-2.5 text-right">
        <Badge text="--" color="var(--color-olive-dim)" />
      </td>
      <td className="px-2 py-2.5 text-right" style={{ color: "var(--color-success)" }}>{oiLongStr}</td>
      <td className="px-2 py-2.5 text-right" style={{ color: "var(--color-danger)" }}>{oiShortStr}</td>
      <td className="px-3 py-2.5 text-right" style={{ color: fundingPositive ? "var(--color-success)" : "var(--color-danger)" }}>
        {fundingStr}
      </td>
    </motion.tr>
  );
}

export default function MarketOverview() {
  return (
    <div className="rounded-lg border" style={{ borderColor: oliveDim + "30" }}>
      <div className="border-b px-4 py-3" style={{ borderColor: oliveDim + "20" }}>
        <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--color-brand)" }}>
          Markets
        </span>
      </div>

      <table className="w-full text-[10px]" style={{ fontFamily: "var(--font-mono)" }}>
        <thead>
          <tr style={{ color: "var(--color-olive-dim)" }}>
            <th className="px-4 py-2 text-left font-medium">Market</th>
            <th className="px-2 py-2 text-right font-medium">Price</th>
            <th className="px-2 py-2 text-right font-medium">24h</th>
            <th className="px-2 py-2 text-right font-medium">OI Long</th>
            <th className="px-2 py-2 text-right font-medium">OI Short</th>
            <th className="px-3 py-2 text-right font-medium">Funding</th>
          </tr>
        </thead>
        <tbody>
          <MarketRow marketId={1} pair="BTC-USD" />
        </tbody>
      </table>
    </div>
  );
}
