import { motion } from "framer-motion";

const olive = "#7d8b69";

const SectionDivider = ({ label = "What We're Building" }: { label?: string }) => {
  return (
    <section
      className="relative flex flex-col items-center justify-center pb-0 pt-20"
      style={{ backgroundColor: "var(--color-surface)" }}
    >
      {/* Label */}
      <motion.p
        className="text-[11px] font-medium uppercase tracking-[0.4em]"
        style={{ color: "var(--color-olive)", fontFamily: "var(--font-mono)" }}
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: [0.23, 1, 0.32, 1] }}
      >
        {label}
      </motion.p>

      {/* Vertical line — extends down into next section */}
      <motion.div
        className="mt-6"
        style={{ width: 1, backgroundColor: olive + "60" }}
        initial={{ height: 0 }}
        whileInView={{ height: 120 }}
        viewport={{ once: true }}
        transition={{ delay: 0.3, duration: 0.8, ease: [0.23, 1, 0.32, 1] }}
      />
    </section>
  );
};

export { SectionDivider };
