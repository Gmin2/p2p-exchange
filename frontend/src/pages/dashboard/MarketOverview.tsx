import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

const oliveDim = "#4a5340";

const markets = [
  { pair: "BTC-USD", price: "$67,842", change: "+2.48%", up: true, oiLong: "$2.5M", oiShort: "$1.8M", funding: "+0.0100%" },
  { pair: "STX-USD", price: "$2.15", change: "-1.20%", up: false, oiLong: "$420K", oiShort: "$380K", funding: "-0.0050%" },
];

function Badge({ text, color }: { text: string; color: string }) {
  return (
    <span className="rounded px-1.5 py-0.5 text-[9px] font-bold" style={{ color, backgroundColor: color + "15" }}>
      {text}
    </span>
  );
}

export default function MarketOverview() {
  const navigate = useNavigate();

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
          {markets.map((m, i) => (
            <motion.tr
              key={m.pair}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.05 }}
              className="cursor-pointer transition-colors hover:bg-[#4a534015]"
              onClick={() => navigate(`/trade?market=${m.pair.split("-")[0]}`)}
            >
              <td className="px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full" style={{ backgroundColor: m.up ? "var(--color-success)" : "var(--color-danger)" }} />
                  <span className="font-bold" style={{ color: "var(--color-olive)" }}>{m.pair}</span>
                </div>
              </td>
              <td className="px-2 py-2.5 text-right font-bold" style={{ color: "var(--color-olive)" }}>{m.price}</td>
              <td className="px-2 py-2.5 text-right">
                <Badge text={m.change} color={m.up ? "var(--color-success)" : "var(--color-danger)"} />
              </td>
              <td className="px-2 py-2.5 text-right" style={{ color: "var(--color-success)" }}>{m.oiLong}</td>
              <td className="px-2 py-2.5 text-right" style={{ color: "var(--color-danger)" }}>{m.oiShort}</td>
              <td className="px-3 py-2.5 text-right" style={{ color: m.funding.startsWith("+") ? "var(--color-success)" : "var(--color-danger)" }}>
                {m.funding}
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
