import { motion, MotionConfig } from "framer-motion";
import useMeasure from "react-use-measure";

export default function AnimatedNumber({
  value,
  prefix = "",
  suffix = "",
  decimals = 2,
  className = "",
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
}) {
  const [ref, bounds] = useMeasure();

  const formatted = value.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  const digits = formatted.split("");

  return (
    <MotionConfig transition={{ type: "spring", stiffness: 400, damping: 35 }}>
      <motion.div
        animate={{ width: bounds.width || "auto" }}
        className={`inline-flex overflow-hidden ${className}`}
      >
        <div ref={ref} className="flex font-bold tracking-tight">
          {prefix && <span>{prefix}</span>}
          {(() => {
            const charCount: Record<string, number> = {};
            return digits.map((char) => {
              charCount[char] = (charCount[char] || 0) + 1;
              const key = charCount[char] > 1
                ? `${char}-dup-${charCount[char]}`
                : char;
              return (
                <motion.span key={key} layoutId={key} className="inline-block">
                  {char}
                </motion.span>
              );
            });
          })()}
          {suffix && <span className="whitespace-nowrap">{suffix}</span>}
        </div>
      </motion.div>
    </MotionConfig>
  );
}
