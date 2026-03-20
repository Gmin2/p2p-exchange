import { motion, useMotionValue, useTransform } from "framer-motion";
import { type ReactNode, useLayoutEffect, useRef } from "react";

const oliveDim = "#4a5340";

export function GradientCard({
  children,
  className = "",
  circleSize = 400,
}: {
  children: ReactNode;
  className?: string;
  circleSize?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mouseX = useMotionValue<number | null>(null);
  const mouseY = useMotionValue<number | null>(null);
  const opacity = useMotionValue(0);

  const left = useTransform(mouseX, (v) => (v === null ? "-9999px" : `${v}px`));
  const top = useTransform(mouseY, (v) => (v === null ? "-9999px" : `${v}px`));

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const handleMove = (e: MouseEvent) => {
      const { left, top } = el.getBoundingClientRect();
      mouseX.set(e.clientX - left);
      mouseY.set(e.clientY - top);
      opacity.set(1);
    };
    const handleLeave = () => {
      mouseX.set(null);
      mouseY.set(null);
      opacity.set(0);
    };

    el.addEventListener("mousemove", handleMove);
    el.addEventListener("mouseleave", handleLeave);
    return () => {
      el.removeEventListener("mousemove", handleMove);
      el.removeEventListener("mouseleave", handleLeave);
    };
  }, [mouseX, mouseY, opacity]);

  return (
    <div
      ref={ref}
      className={`group relative transform-gpu overflow-hidden rounded-xl transition-transform hover:scale-[1.01] active:scale-[0.98] ${className}`}
      style={{ border: `1px solid ${oliveDim}50` }}
    >
      {/* Gradient glow circle */}
      <motion.div
        className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transform-gpu rounded-full transition-transform duration-500 group-hover:scale-[3]"
        style={{
          background: "linear-gradient(135deg, #FC6432, #FF8A5C, #7d8b69, #FC6432)",
          maskImage: `radial-gradient(${circleSize / 2}px circle at center, white, transparent)`,
          width: circleSize,
          height: circleSize,
          left,
          top,
          opacity,
        }}
      />
      {/* Background */}
      <div className="absolute inset-px rounded-[11px]" style={{ backgroundColor: "var(--color-surface)" }} />
      {/* Content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
