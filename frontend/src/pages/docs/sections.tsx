import { motion, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const oliveDim = "#4a5340";

// ─── Section with scroll-spy ─────────────────────────────────────

export function DocSection({
  id, index, setActive, children,
}: { id: string; index: number; setActive: (i: number) => void; children: React.ReactNode }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { amount: 0.15, margin: "-80px 0px -50% 0px" });
  useEffect(() => { if (isInView) setActive(index); }, [isInView, index, setActive]);
  return <section ref={ref} id={id} className="scroll-mt-16">{children}</section>;
}

// ─── Typography ──────────────────────────────────────────────────

export function SectionLabel({ children }: { children: React.ReactNode }) {
  return <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.35em]" style={{ color: oliveDim }}>{children}</p>;
}

export function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-6 text-3xl font-bold tracking-tight md:text-4xl" style={{ fontFamily: "var(--font-heading)", fontWeight: 800, color: "var(--color-brand)" }}>{children}</h2>;
}

export function Paragraph({ children }: { children: React.ReactNode }) {
  return <p className="max-w-2xl text-base leading-[1.8]" style={{ color: "var(--color-olive)" }}>{children}</p>;
}

// ─── Feature card ────────────────────────────────────────────────

export function FeatureCard({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <motion.div
      className="rounded-xl border p-5 transition-colors"
      style={{ borderColor: oliveDim + "40" }}
      whileHover={{ borderColor: "var(--color-brand)" }}
    >
      <div className="mb-3" style={{ color: "var(--color-brand)" }}>{icon}</div>
      <h3 className="mb-2 text-base font-bold" style={{ color: "var(--color-brand)" }}>{title}</h3>
      <p className="text-sm leading-relaxed" style={{ color: "var(--color-olive-dim)" }}>{body}</p>
    </motion.div>
  );
}

// ─── Stat card ───────────────────────────────────────────────────

export function StatCard({ value, label }: { value: string; label: string }) {
  return (
    <div className="border-r px-5 py-3 last:border-r-0" style={{ borderColor: oliveDim + "30" }}>
      <div className="text-2xl font-bold tracking-tight" style={{ color: "var(--color-olive)" }}>{value}</div>
      <div className="mt-0.5 text-[9px] font-bold uppercase tracking-wider" style={{ color: oliveDim }}>{label}</div>
    </div>
  );
}

// ─── Comparison table ────────────────────────────────────────────

export function ComparisonTable({ headers, rows }: { headers: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto rounded-xl border" style={{ borderColor: oliveDim + "35" }}>
      <table className="w-full text-sm">
        <thead>
          <tr style={{ backgroundColor: oliveDim + "0a" }}>
            {headers.map((h, i) => (
              <th key={h} className="px-5 py-3 text-left font-bold" style={{ color: i === 0 ? "var(--color-olive)" : "var(--color-olive-dim)" }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-t" style={{ borderColor: oliveDim + "18" }}>
              {row.map((cell, j) => (
                <td key={j} className="px-5 py-3" style={{ color: j === 0 ? "var(--color-olive)" : "var(--color-olive-dim)" }}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Step card ───────────────────────────────────────────────────

export function StepCard({ step, title, desc, color = "var(--color-brand)" }: { step: number; title: string; desc: string; color?: string }) {
  return (
    <motion.div
      className="flex gap-5 rounded-xl border p-5"
      style={{ borderColor: oliveDim + "25" }}
      initial={{ opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: step * 0.04 }}
    >
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold" style={{ backgroundColor: color + "15", color }}>
        {String(step).padStart(2, "0")}
      </div>
      <div>
        <div className="text-sm font-bold" style={{ color: "var(--color-olive)" }}>{title}</div>
        <div className="mt-1 text-sm leading-relaxed" style={{ color: "var(--color-olive-dim)" }}>{desc}</div>
      </div>
    </motion.div>
  );
}

// ─── Risk card ───────────────────────────────────────────────────

export function RiskCard({ title, body, severity }: { title: string; body: string; severity: "yellow" | "orange" | "red" }) {
  const colors = { yellow: "var(--color-warning)", orange: "var(--color-brand)", red: "var(--color-danger)" };
  const color = colors[severity];
  return (
    <div className="rounded-xl border-l-2 p-5" style={{ borderColor: color, backgroundColor: color + "06" }}>
      <div className="mb-2 flex items-center gap-2">
        <div className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
        <span className="text-sm font-bold" style={{ color }}>{title}</span>
      </div>
      <p className="text-sm leading-relaxed" style={{ color: "var(--color-olive-dim)" }}>{body}</p>
    </div>
  );
}

// ─── FAQ ─────────────────────────────────────────────────────────

export function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b py-1" style={{ borderColor: oliveDim + "18" }}>
      <button onClick={() => setOpen(!open)} className="flex w-full items-center justify-between py-4 text-left">
        <span className="text-base font-bold" style={{ color: open ? "var(--color-brand)" : "var(--color-olive)" }}>{q}</span>
        <motion.svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ color: "var(--color-olive-dim)" }} animate={{ rotate: open ? 180 : 0 }}>
          <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </motion.svg>
      </button>
      <motion.div initial={false} animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }} className="overflow-hidden">
        <p className="pb-4 text-sm leading-[1.8]" style={{ color: "var(--color-olive-dim)" }}>{a}</p>
      </motion.div>
    </div>
  );
}

// ─── Contract row ────────────────────────────────────────────────

export function ContractRow({ name, purpose, functions, deps }: { name: string; purpose: string; functions: string; deps: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b" style={{ borderColor: oliveDim + "18" }}>
      <button onClick={() => setOpen(!open)} className="flex w-full items-center gap-4 py-3 text-left text-sm">
        <span className="w-40 shrink-0 font-bold" style={{ color: "var(--color-brand)" }}>{name}</span>
        <span className="flex-1" style={{ color: "var(--color-olive-dim)" }}>{purpose}</span>
        <motion.svg width="12" height="12" viewBox="0 0 16 16" fill="none" style={{ color: "var(--color-olive-dim)" }} animate={{ rotate: open ? 180 : 0 }}>
          <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </motion.svg>
      </button>
      <motion.div initial={false} animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }} className="overflow-hidden">
        <div className="grid gap-3 pb-4 pl-40 text-sm md:grid-cols-2">
          <div><span className="font-bold" style={{ color: "var(--color-olive)" }}>Functions: </span><span style={{ color: "var(--color-olive-dim)" }}>{functions}</span></div>
          <div><span className="font-bold" style={{ color: "var(--color-olive)" }}>Deps: </span><span style={{ color: "var(--color-olive-dim)" }}>{deps}</span></div>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Formula box ─────────────────────────────────────────────────

export function FormulaBox({ title, formula, example }: { title: string; formula: string; example: string[] }) {
  return (
    <div className="rounded-xl border p-5" style={{ borderColor: oliveDim + "35" }}>
      <div className="mb-3 text-sm font-bold" style={{ color: "var(--color-brand)" }}>{title}</div>
      <div className="rounded-lg px-4 py-3 text-base font-bold" style={{ backgroundColor: oliveDim + "12", color: "var(--color-olive)", fontFamily: "var(--font-mono)" }}>{formula}</div>
      <div className="mt-3 space-y-1 text-sm" style={{ color: "var(--color-olive-dim)" }}>
        {example.map((line, i) => <div key={i}>{line}</div>)}
      </div>
    </div>
  );
}

// ─── Callout ─────────────────────────────────────────────────────

export function Callout({ color, label, children }: { color: string; label: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border-l-2 p-5" style={{ borderColor: color, backgroundColor: color + "08" }}>
      <span className="text-sm font-bold" style={{ color }}>{label}: </span>
      <span className="text-sm leading-relaxed" style={{ color: "var(--color-olive-dim)" }}>{children}</span>
    </div>
  );
}
