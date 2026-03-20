import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

const oliveDim = "#4a5340";

const HATCH_TILE = `url("data:image/svg+xml,%3Csvg width='8' height='8' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M-1,1 l2,-2 M0,8 l8,-8 M7,9 l2,-2' stroke='%237d8b69' stroke-width='0.8'/%3E%3C/svg%3E")`;

const CtaSection = () => {
  const navigate = useNavigate();
  return (
    <section
      className="relative overflow-hidden py-32"
      style={{ backgroundColor: "var(--color-surface)", fontFamily: "var(--font-mono)" }}
    >
      {/* Hatching bg */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        aria-hidden="true"
        style={{ backgroundImage: HATCH_TILE }}
      />

      {/* Outer frame */}
      <div className="mx-auto max-w-3xl px-6">
        <div className="relative p-5">
          {/* Outer border */}
          <div
            className="pointer-events-none absolute inset-0 rounded-xl"
            style={{ border: `1px solid ${oliveDim}40` }}
          />
          {/* Hatching in gutter */}
          <div
            className="pointer-events-none absolute inset-0 rounded-xl"
            style={{
              opacity: "0.25",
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
            style={{ border: `1px solid ${oliveDim}30` }}
          />

          {/* Content */}
          <div
            className="relative z-10 flex flex-col items-center rounded-lg px-8 py-16 text-center"
            style={{ backgroundColor: "var(--color-surface)" }}
          >
            <motion.p
              className="mb-3 text-[10px] font-medium uppercase tracking-[0.4em]"
              style={{ color: "var(--color-olive-dim)" }}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              Ready to Trade?
            </motion.p>

            <motion.h2
              className="text-3xl tracking-tight md:text-5xl"
              style={{ fontFamily: "var(--font-display)", color: "var(--color-brand)" }}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1, duration: 0.7, ease: [0.23, 1, 0.32, 1] }}
            >
              START TRADING
            </motion.h2>

            <motion.p
              className="mt-4 max-w-sm text-sm leading-relaxed"
              style={{ color: "var(--color-olive)" }}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2, duration: 0.6 }}
            >
              Connect your wallet and open your first position in under 30 seconds.
            </motion.p>

            <motion.div
              className="mt-8 flex gap-4"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3, duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
            >
              <button
                className="rounded-2xl border px-8 py-3 text-xs font-bold uppercase tracking-[0.2em] transition-[transform,background-color] duration-150 ease-out active:scale-[0.97]"
                style={{
                  borderColor: "var(--color-brand)",
                  color: "var(--color-surface)",
                  backgroundColor: "var(--color-brand)",
                  fontFamily: "var(--font-mono)",
                }}
                onClick={() => navigate("/dashboard")}
              >
                Launch App
              </button>
              <button
                className="rounded-2xl border px-8 py-3 text-xs font-bold uppercase tracking-[0.2em] transition-[transform,border-color,color] duration-150 ease-out hover:border-orange-400 active:scale-[0.97]"
                style={{ borderColor: "var(--color-olive-dim)", color: "var(--color-olive)", fontFamily: "var(--font-mono)" }}
              >
                Read Docs
              </button>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export { CtaSection };
