import { motion, useScroll, useTransform } from "framer-motion";
import { useEffect, useRef, useState } from "react";

// ─── Config ──────────────────────────────────────────────────────

const olive = "#7d8b69";
const oliveDim = "#4a5340";
const orange = "#FC6432";

const HATCH_TILE = `url("data:image/svg+xml,%3Csvg width='8' height='8' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M-1,1 l2,-2 M0,8 l8,-8 M7,9 l2,-2' stroke='%237d8b69' stroke-width='0.8'/%3E%3C/svg%3E")`;

// ─── Feature data ────────────────────────────────────────────────

const features = [
  {
    title: "Trade Perpetuals",
    subtitle: "01 // Trading Engine",
    description: "Open long or short positions on BTC-USD and STX-USD with up to 50x leverage. Oracle-powered execution — no slippage, no order books.",
    stats: [
      { label: "Max Leverage", value: "50x" },
      { label: "Markets", value: "BTC · STX" },
      { label: "Execution", value: "Oracle" },
    ],
    visual: TradeVisual,
  },
  {
    title: "LP Vault",
    subtitle: "02 // Liquidity",
    description: "Deposit STX into the vault. Earn trading fees as the counterparty to all positions. Withdraw anytime after a short cooldown.",
    stats: [
      { label: "Asset", value: "STX" },
      { label: "Token", value: "pLP" },
      { label: "Cooldown", value: "10 min" },
    ],
    visual: VaultVisual,
  },
  {
    title: "Liquidation Keeper",
    subtitle: "03 // Risk Engine",
    description: "Monitor underwater positions and liquidate them with one click. Earn 1% of the collateral as a keeper reward. Protect the protocol.",
    stats: [
      { label: "Threshold", value: "1%" },
      { label: "Reward", value: "1% col." },
      { label: "Refresh", value: "10s" },
    ],
    visual: LiquidateVisual,
  },
  {
    title: "On-Chain Architecture",
    subtitle: "04 // Smart Contracts",
    description: "Seven Clarity contracts working together — math, oracle, vault, market, funding, liquidation, and insurance. All on Stacks, settled on Bitcoin.",
    stats: [
      { label: "Contracts", value: "7" },
      { label: "Language", value: "Clarity" },
      { label: "Settlement", value: "Bitcoin" },
    ],
    visual: ArchVisual,
  },
  {
    title: "Cross-Margin",
    subtitle: "05 // Portfolio Risk",
    description: "Enable cross-margin to share collateral across positions. Lower liquidation risk, higher capital efficiency. One account, multiple markets.",
    stats: [
      { label: "Mode", value: "Cross" },
      { label: "Markets", value: "All" },
      { label: "Efficiency", value: "↑ 3x" },
    ],
    visual: CrossMarginVisual,
  },
];

// ─── HUD-style visuals for each feature ──────────────────────────

function TradeVisual() {
  return (
    <div className="flex h-full flex-col justify-center gap-3 p-6">
      {/* Candlestick-like bars */}
      <div className="flex items-end gap-1.5">
        {[60, 45, 70, 35, 80, 55, 90, 40, 75, 65, 85, 50, 95, 60, 70].map((h, i) => (
          <motion.div
            key={i}
            className="w-2 rounded-sm"
            style={{ backgroundColor: i % 3 === 0 ? "var(--color-brand)" : "var(--color-olive)", opacity: 0.6 }}
            initial={{ height: 0 }}
            whileInView={{ height: h }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.03, duration: 0.5, ease: [0.23, 1, 0.32, 1] }}
          />
        ))}
      </div>
      {/* Price line */}
      <div className="flex items-center gap-2">
        <span className="text-[10px] uppercase tracking-wider" style={{ color: "var(--color-olive-dim)" }}>BTC-USD</span>
        <span className="text-lg font-bold" style={{ color: "var(--color-brand)", fontFamily: "var(--font-mono)" }}>$67,842</span>
        <span className="text-[10px]" style={{ color: "#4ade80" }}>+2.4%</span>
      </div>
      {/* Long/Short toggle mock */}
      <div className="flex gap-2">
        <div className="rounded px-3 py-1 text-[10px] font-bold uppercase" style={{ backgroundColor: "#4ade8020", color: "#4ade80" }}>Long</div>
        <div className="rounded px-3 py-1 text-[10px] font-bold uppercase" style={{ backgroundColor: "#f4726020", color: "#f47260" }}>Short</div>
      </div>
    </div>
  );
}

function VaultVisual() {
  return (
    <div className="flex h-full flex-col justify-center gap-4 p-6">
      {/* TVL bar */}
      <div>
        <div className="mb-1 flex justify-between text-[10px] uppercase tracking-wider" style={{ color: "var(--color-olive-dim)" }}>
          <span>Total Value Locked</span>
          <span style={{ color: "var(--color-olive)" }}>$2.4M</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full" style={{ backgroundColor: oliveDim + "30" }}>
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: "var(--color-brand)" }}
            initial={{ width: 0 }}
            whileInView={{ width: "72%" }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, ease: [0.23, 1, 0.32, 1] }}
          />
        </div>
      </div>
      {/* Utilization */}
      <div>
        <div className="mb-1 flex justify-between text-[10px] uppercase tracking-wider" style={{ color: "var(--color-olive-dim)" }}>
          <span>Utilization</span>
          <span style={{ color: "var(--color-olive)" }}>68%</span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full" style={{ backgroundColor: oliveDim + "30" }}>
          <motion.div
            className="h-full rounded-full"
            style={{ backgroundColor: "var(--color-olive)" }}
            initial={{ width: 0 }}
            whileInView={{ width: "68%" }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 1.2, ease: [0.23, 1, 0.32, 1] }}
          />
        </div>
      </div>
      {/* LP price */}
      <div className="flex items-center gap-3">
        <span className="text-[10px] uppercase tracking-wider" style={{ color: "var(--color-olive-dim)" }}>pLP Price</span>
        <span className="font-bold" style={{ color: "var(--color-brand-light)", fontFamily: "var(--font-mono)" }}>1.034 STX</span>
      </div>
    </div>
  );
}

function LiquidateVisual() {
  return (
    <div className="flex h-full flex-col justify-center gap-2 p-6">
      {/* At-risk positions */}
      {[
        { id: "0x7a..f3", margin: 0.8, color: "#f47260" },
        { id: "0x3b..e1", margin: 2.1, color: "#f4c542" },
        { id: "0x9c..a7", margin: 4.5, color: "#4ade80" },
      ].map((pos, i) => (
        <motion.div
          key={pos.id}
          className="flex items-center justify-between rounded px-3 py-2"
          style={{ backgroundColor: oliveDim + "15" }}
          initial={{ opacity: 0, x: -10 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.1, duration: 0.5 }}
        >
          <span className="text-[10px]" style={{ color: "var(--color-olive)", fontFamily: "var(--font-mono)" }}>{pos.id}</span>
          <div className="flex items-center gap-3">
            <div className="h-1.5 w-16 overflow-hidden rounded-full" style={{ backgroundColor: oliveDim + "30" }}>
              <div className="h-full rounded-full" style={{ backgroundColor: pos.color, width: `${pos.margin * 20}%` }} />
            </div>
            <span className="w-8 text-right text-[10px] font-bold" style={{ color: pos.color }}>{pos.margin}%</span>
          </div>
        </motion.div>
      ))}
      <div className="mt-1 text-[9px] uppercase tracking-wider" style={{ color: "var(--color-olive-dim)" }}>
        Margin ratio — red = liquidatable
      </div>
    </div>
  );
}

function ArchVisual() {
  const contracts = ["math", "oracle", "vault", "market", "funding", "liquidation", "insurance"];
  return (
    <div className="flex h-full flex-col justify-center gap-1.5 p-6">
      {contracts.map((c, i) => (
        <motion.div
          key={c}
          className="flex items-center gap-2"
          initial={{ opacity: 0, x: -8 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.06, duration: 0.4 }}
        >
          <div className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: i < 4 ? "var(--color-brand)" : "var(--color-olive)" }} />
          <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: i < 4 ? "var(--color-brand-light)" : "var(--color-olive)", fontFamily: "var(--font-mono)" }}>
            perp-{c}
          </span>
          <div className="flex-1 border-b border-dashed" style={{ borderColor: oliveDim + "30" }} />
          <span className="text-[9px]" style={{ color: "var(--color-olive-dim)" }}>clarity</span>
        </motion.div>
      ))}
    </div>
  );
}

function CrossMarginVisual() {
  return (
    <div className="flex h-full flex-col justify-center gap-3 p-6">
      {/* Shared collateral pool */}
      <div className="rounded border p-3" style={{ borderColor: orange + "30" }}>
        <div className="mb-2 text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--color-brand)" }}>Shared Collateral</div>
        <div className="text-xl font-bold" style={{ color: "var(--color-brand-light)", fontFamily: "var(--font-mono)" }}>10,000 STX</div>
      </div>
      {/* Connected positions */}
      <div className="flex gap-2">
        {["BTC Long 5x", "STX Short 3x"].map((pos, i) => (
          <motion.div
            key={pos}
            className="flex-1 rounded px-2 py-1.5 text-center text-[9px] font-bold uppercase tracking-wider"
            style={{ backgroundColor: oliveDim + "20", color: "var(--color-olive)" }}
            initial={{ opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 + i * 0.1, duration: 0.5 }}
          >
            {pos}
          </motion.div>
        ))}
      </div>
      {/* Lines connecting */}
      <div className="text-center text-[9px] uppercase tracking-wider" style={{ color: "var(--color-olive-dim)" }}>
        ↑ collateral shared across all positions ↑
      </div>
    </div>
  );
}

// ─── Scroll reveal section ───────────────────────────────────────

const Features = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const cycleProgress = useTransform(scrollYProgress, [0, 1], [0, features.length]);

  useEffect(() => {
    const unsubscribe = cycleProgress.on("change", (value) => {
      const cycle = Math.floor(value);
      if (cycle !== currentIndex && cycle < features.length) {
        setCurrentIndex(cycle);
      }
      setScrollProgress(value);
    });
    return unsubscribe;
  }, [cycleProgress, currentIndex]);

  const getProgressHeight = () => {
    const fraction = scrollProgress / features.length;
    return `${Math.min(fraction * 100, 100)}%`;
  };

  const getCardStyle = (index: number) => {
    const progress = scrollProgress - Math.floor(scrollProgress);

    if (index === currentIndex) {
      const clipProgress = Math.min(progress * 2, 1);
      return {
        opacity: 1,
        clipPath: `polygon(0% ${100 - clipProgress * 100}%, 100% ${100 - clipProgress * 100}%, 100% 100%, 0% 100%)`,
      };
    }
    if (index < currentIndex) {
      return {
        opacity: progress > 0.5 ? 0 : 1,
        clipPath: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
      };
    }
    return {
      opacity: 0,
      clipPath: "polygon(0% 100%, 100% 100%, 100% 100%, 0% 100%)",
    };
  };

  return (
    <div ref={containerRef} style={{ height: `${features.length * 200}vh` }}>
      <section
        className="sticky top-0 h-screen w-full overflow-hidden"
        style={{ backgroundColor: "var(--color-surface)", fontFamily: "var(--font-mono)" }}
      >
        {/* Background hatching */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{ backgroundImage: HATCH_TILE }}
        />

        {/* Progress bar */}
        <div
          className="absolute top-1/2 right-6 z-20 w-0.5 -translate-y-1/2 md:right-10"
          style={{ height: 120, backgroundColor: oliveDim + "30" }}
        >
          <motion.div
            className="absolute top-0 left-0 w-full"
            style={{ height: getProgressHeight(), backgroundColor: "var(--color-brand)" }}
            transition={{ duration: 0.1 }}
          />
          {/* Tick marks */}
          {features.map((_, i) => (
            <div
              key={i}
              className="absolute left-0 w-full"
              style={{
                top: `${(i / features.length) * 100}%`,
                height: 1,
                backgroundColor: i <= currentIndex ? "var(--color-brand)" : oliveDim + "50",
              }}
            />
          ))}
        </div>

        {/* Counter */}
        <div className="absolute top-1/2 right-4 z-20 -translate-y-1/2 translate-y-20 md:right-8">
          <span className="text-[10px] font-bold" style={{ color: "var(--color-brand)", fontFamily: "var(--font-mono)" }}>
            {String(currentIndex + 1).padStart(2, "0")}
          </span>
          <span className="text-[10px]" style={{ color: "var(--color-olive-dim)" }}> / {String(features.length).padStart(2, "0")}</span>
        </div>

        {/* Cards stack */}
        <div className="flex h-full items-center justify-center px-6 md:px-20">
          <div className="relative h-[420px] w-full max-w-4xl md:h-[360px]">
            {features.map((feature, index) => {
              const Visual = feature.visual;
              return (
                <motion.div
                  key={index}
                  className="absolute inset-0"
                  style={getCardStyle(index)}
                  transition={{ duration: 0.5, ease: "easeInOut" }}
                >
                  {/* Hatched border frame */}
                  <div className="relative h-full p-5">
                    {/* Outer border */}
                    <div
                      className="pointer-events-none absolute inset-0 rounded-xl"
                      style={{ border: `1px solid ${olive}50` }}
                    />
                    {/* Hatching in gutter — brighter stroke */}
                    <div
                      className="pointer-events-none absolute inset-0 rounded-xl"
                      style={{
                        opacity: "0.35",
                        backgroundImage: `url("data:image/svg+xml,%3Csvg width='5' height='5' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M-1,1 l2,-2 M0,5 l5,-5 M4,6 l2,-2' stroke='%23a3b189' stroke-width='0.8'/%3E%3C/svg%3E")`,
                        maskImage: "linear-gradient(black, black), linear-gradient(black, black)",
                        maskComposite: "exclude",
                        WebkitMaskImage: "linear-gradient(black, black), linear-gradient(black, black)",
                        WebkitMaskComposite: "xor",
                        maskSize: "100% 100%, calc(100% - 40px) calc(100% - 40px)",
                        maskPosition: "0 0, 20px 20px",
                        maskRepeat: "no-repeat",
                        WebkitMaskSize: "100% 100%, calc(100% - 40px) calc(100% - 40px)",
                        WebkitMaskPosition: "0 0, 20px 20px",
                        WebkitMaskRepeat: "no-repeat",
                      }}
                    />
                    {/* Inner border */}
                    <div
                      className="pointer-events-none absolute inset-5 rounded-lg"
                      style={{ border: `1px solid ${olive}40` }}
                    />
                  <div
                    className="relative z-10 grid h-full gap-0 overflow-hidden rounded-lg md:grid-cols-2"
                    style={{ backgroundColor: "var(--color-surface)" }}
                  >
                    {/* Left: Info */}
                    <div className="flex flex-col justify-center p-8 md:p-12">
                      <p
                        className="mb-2 text-[10px] font-medium uppercase tracking-[0.3em]"
                        style={{ color: "var(--color-olive-dim)" }}
                      >
                        {feature.subtitle}
                      </p>
                      <h2
                        className="text-3xl tracking-tight md:text-4xl"
                        style={{ fontFamily: "var(--font-heading)", fontWeight: 800, color: "var(--color-brand)" }}
                      >
                        {feature.title}
                      </h2>
                      <p
                        className="mt-4 text-sm leading-relaxed"
                        style={{ color: "var(--color-olive)" }}
                      >
                        {feature.description}
                      </p>

                      {/* Stats row */}
                      <div className="mt-6 flex gap-6">
                        {feature.stats.map((stat) => (
                          <div key={stat.label}>
                            <p className="text-[9px] uppercase tracking-wider" style={{ color: "var(--color-olive-dim)" }}>{stat.label}</p>
                            <p className="text-sm font-bold" style={{ color: "var(--color-brand-light)", fontFamily: "var(--font-mono)" }}>{stat.value}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Right: Visual */}
                    <div
                      className="relative hidden md:block"
                      style={{ borderLeft: `1px solid ${oliveDim}20` }}
                    >
                      {/* Hatching bg in visual area */}
                      <div
                        className="absolute inset-0 opacity-[0.06]"
                        style={{ backgroundImage: HATCH_TILE }}
                      />
                      <Visual />
                    </div>
                  </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};

export { Features };
