import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

// ─── Config ──────────────────────────────────────────────────────

const mono = "var(--font-mono)";
const olive = "#7d8b69";
const oliveDim = "#4a5340";
const orange = "#FC6432";
const orangeLight = "#FF8A5C";
const bg = "#0b100d";

const ease = [0.23, 1, 0.32, 1] as const;

const fadeIn = {
  hidden: { opacity: 0 },
  visible: (i: number) => ({
    opacity: 1,
    transition: { delay: 0.2 + i * 0.1, duration: 0.8, ease },
  }),
};

const slideUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: 0.3 + i * 0.1, duration: 0.7, ease },
  }),
};

// ─── Animated counter ────────────────────────────────────────────

function AnimatedNumber({ target, decimals = 1, suffix = "" }: {
  target: number;
  decimals?: number;
  suffix?: string;
}) {
  const value = useMotionValue(0);
  const display = useTransform(value, (v) => v.toFixed(decimals) + suffix);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const controls = animate(value, target, {
      duration: 2,
      ease: "easeOut",
      delay: 1.2,
    });
    return controls.stop;
  }, [target, value]);

  useEffect(() => {
    const unsub = display.on("change", (v) => {
      if (ref.current) ref.current.textContent = v;
    });
    return unsub;
  }, [display]);

  return <span ref={ref}>0</span>;
}

// ─── Progress bar ────────────────────────────────────────────────

function ProgressBar({ percent, delay = 0 }: { percent: number; delay?: number }) {
  return (
    <div className="h-[3px] w-full overflow-hidden" style={{ backgroundColor: oliveDim + "40" }}>
      <motion.div
        className="h-full origin-left"
        style={{ backgroundColor: "var(--color-olive)" }}
        initial={{ transform: "scaleX(0)" }}
        animate={{ transform: `scaleX(${percent / 100})` }}
        transition={{ delay: 1.0 + delay, duration: 1.5, ease: [0.23, 1, 0.32, 1] }}
      />
    </div>
  );
}

// ─── Block indicators ────────────────────────────────────────────

function BlockIndicators({ count, filled, delay = 0 }: {
  count: number;
  filled: number;
  delay?: number;
}) {
  return (
    <div className="flex gap-1">
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          className="h-2.5 w-4"
          style={{ backgroundColor: i < filled ? "var(--color-olive)" : oliveDim + "30" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 + delay + i * 0.05, duration: 0.3 }}
        />
      ))}
    </div>
  );
}

// ─── Corner brackets ─────────────────────────────────────────────

function CornerBrackets() {
  return (
    <div className="pointer-events-none absolute inset-2 z-20">
      {(["top-0 left-0", "top-0 right-0", "bottom-0 left-0", "bottom-0 right-0"] as const).map((pos) => (
        <div
          key={pos}
          className={`absolute h-3 w-3 ${pos}`}
          style={{
            borderTop: pos.includes("top") ? "1px solid var(--color-olive)" : undefined,
            borderBottom: pos.includes("bottom") ? "1px solid var(--color-olive)" : undefined,
            borderLeft: pos.includes("left") ? "1px solid var(--color-olive)" : undefined,
            borderRight: pos.includes("right") ? "1px solid var(--color-olive)" : undefined,
          }}
        />
      ))}
    </div>
  );
}

// ─── SVGs ────────────────────────────────────────────────────────

const BTC_SVG = `<svg width="273" height="273" viewBox="0 0 273 273" fill="none" xmlns="http://www.w3.org/2000/svg">
<circle cx="136.5" cy="136.5" r="136.5" fill="#F7931A"/>
<path d="M190.8 117.5c2.6-17.4-10.6-26.8-28.8-33l5.9-23.6-14.4-3.6-5.7 23c-3.8-.9-7.7-1.8-11.5-2.7l5.8-23.1-14.4-3.6-5.9 23.6c-3.1-.7-6.2-1.4-9.1-2.2l0-.1-19.9-5-3.8 15.4s10.6 2.4 10.4 2.6c5.8 1.5 6.9 5.3 6.7 8.3l-6.7 27c.4.1.9.2 1.5.5-.5-.1-1-.3-1.5-.4l-9.4 37.8c-.7 1.8-2.5 4.4-6.6 3.4.1.2-10.4-2.6-10.4-2.6l-7.1 16.5 18.8 4.7c3.5.9 6.9 1.8 10.3 2.7l-6 23.9 14.4 3.6 5.9-23.7c3.9 1.1 7.7 2 11.5 3l-5.9 23.5 14.4 3.6 6-23.9c24.5 4.6 42.9 2.8 50.7-19.4 6.3-17.9-.3-28.2-13.2-34.9 9.4-2.2 16.5-8.3 18.3-21zm-32.7 45.9c-4.5 17.9-34.6 8.2-44.4 5.8l7.9-31.7c9.8 2.4 41.2 7.3 36.5 25.9zm4.4-46.2c-4 16.3-29.2 8-37.3 6l7.2-28.8c8.1 2 34.4 5.8 30.1 22.8z" fill="white"/>
</svg>`;

const STX_SVG = `<svg width="273" height="273" viewBox="0 0 273 273" fill="none" xmlns="http://www.w3.org/2000/svg">
<rect width="273" height="273" rx="136.5" fill="#FC6432"/>
<path fill-rule="evenodd" clip-rule="evenodd" d="M159.727 113.817C159.228 112.96 159.299 111.888 159.87 111.031L183.704 75.6677C184.346 74.6676 184.417 73.453 183.847 72.4529C183.276 71.3813 182.205 70.8097 181.064 70.8097H171.787C170.788 70.8097 169.789 71.3098 169.147 72.2385L141.317 113.674C140.603 114.746 139.462 115.318 138.177 115.318H134.681C133.396 115.318 132.254 114.675 131.541 113.674L103.854 72.1671C103.283 71.2384 102.213 70.7383 101.214 70.7383H91.937C90.7953 70.7383 89.6535 71.3813 89.154 72.4529C88.5832 73.5245 88.7259 74.739 89.2967 75.6677L113.13 111.103C113.701 111.888 113.773 112.96 113.273 113.817C112.774 114.746 111.917 115.246 110.918 115.246H74.4542C72.6703 115.246 71.3145 116.675 71.3145 118.39V126.105C71.3145 127.891 72.7416 129.249 74.4542 129.249H198.546C200.33 129.249 201.686 127.82 201.686 126.105V118.39C201.686 116.746 200.473 115.461 198.903 115.246C198.76 115.246 198.618 115.246 198.475 115.246H162.082C161.083 115.246 160.156 114.746 159.727 113.817ZM131.612 159.325L103.782 200.761C103.212 201.69 102.141 202.19 101.142 202.19H91.8656C90.7239 202.19 89.6535 201.547 89.0827 200.547C88.5118 199.547 88.5832 198.261 89.2254 197.332L112.988 161.969C113.559 161.111 113.63 160.111 113.13 159.183C112.631 158.325 111.775 157.754 110.776 157.754H74.4542C72.7416 157.754 71.3145 156.396 71.3145 154.61V146.895C71.3145 145.18 72.6703 143.751 74.4542 143.751H198.261C198.261 143.751 198.475 143.751 198.546 143.751C200.259 143.751 201.686 145.109 201.686 146.895V154.61C201.686 156.325 200.33 157.754 198.546 157.754H162.154C161.083 157.754 160.227 158.254 159.799 159.183C159.299 160.111 159.371 161.111 159.941 161.897L183.775 197.332C184.346 198.261 184.489 199.475 183.918 200.547C183.347 201.619 182.277 202.262 181.135 202.262H171.858C170.788 202.262 169.86 201.762 169.289 200.904L141.46 159.468C140.746 158.397 139.604 157.825 138.32 157.825H134.823C133.539 157.825 132.397 158.468 131.684 159.468L131.612 159.325Z" fill="white"/>
</svg>`;

const BAYER8 = [
  [ 0, 32,  8, 40,  2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44,  4, 36, 14, 46,  6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [ 3, 35, 11, 43,  1, 33,  9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47,  7, 39, 13, 45,  5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
];

function DitheredLogo({ size = 340, svg = STX_SVG, label = "Logo" }: {
  size?: number;
  svg?: string;
  label?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    canvas.width = size;
    canvas.height = size;
    canvas.style.width = size + "px";
    canvas.style.height = size + "px";

    const ctx = canvas.getContext("2d")!;
    const img = new Image();
    const blob = new Blob([svg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);

    img.onload = () => {
      const sampleSize = Math.floor(size / 4);
      const off = document.createElement("canvas");
      off.width = sampleSize;
      off.height = sampleSize;
      const oc = off.getContext("2d")!;
      oc.drawImage(img, 0, 0, sampleSize, sampleSize);
      URL.revokeObjectURL(url);

      const px = oc.getImageData(0, 0, sampleSize, sampleSize).data;
      ctx.clearRect(0, 0, size, size);

      const block = size / sampleSize;

      for (let sy = 0; sy < sampleSize; sy++) {
        for (let sx = 0; sx < sampleSize; sx++) {
          const idx = (sy * sampleSize + sx) * 4;
          const r = px[idx], g = px[idx + 1], b = px[idx + 2], a = px[idx + 3];
          if (a < 10) continue;

          const intensity = ((r * 0.299 + g * 0.587 + b * 0.114) / 255) * (a / 255);
          const threshold = (BAYER8[sy % 8][sx % 8] + 0.5) / 64;

          if (intensity > threshold * 0.9) {
            const isWhite = r > 180 && g > 180 && b > 180;
            if (isWhite) {
              const v = Math.round(200 + intensity * 55);
              ctx.fillStyle = `rgb(${v}, ${v - 5}, ${v - 15})`;
            } else {
              const br = Math.min(1, intensity * 1.1);
              ctx.fillStyle = `rgb(${Math.round(252 * br)}, ${Math.round(100 * br + 15)}, ${Math.round(50 * br)})`;
            }
            const dx = Math.floor(sx * block);
            const dy = Math.floor(sy * block);
            ctx.fillRect(dx, dy, block - 1, block - 1);
          }
        }
      }
    };
    img.src = url;
  }, [size, svg]);

  return (
    <motion.canvas
      ref={canvasRef}
      role="img"
      aria-label={label}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.3, duration: 1.5, ease: [0.23, 1, 0.32, 1] }}
      style={{ imageRendering: "pixelated" }}
    />
  );
}

// ─── Shared hatch pattern (SVG tile for uniform lines) ───────────

// SVG tile: one clean diagonal line in an 8x8 cell — tiles perfectly
const HATCH_TILE = `url("data:image/svg+xml,%3Csvg width='8' height='8' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M-1,1 l2,-2 M0,8 l8,-8 M7,9 l2,-2' stroke='%237d8b69' stroke-width='0.8'/%3E%3C/svg%3E")`;
const HATCH_TILE_DENSE = `url("data:image/svg+xml,%3Csvg width='5' height='5' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M-1,1 l2,-2 M0,5 l5,-5 M4,6 l2,-2' stroke='%237d8b69' stroke-width='0.8'/%3E%3C/svg%3E")`;
const HATCH_OPACITY = "0.18";

// ─── Hatched frame — hatching only between nested borders ────────

function HatchedFrame() {
  return (
    <div className="pointer-events-none absolute inset-0 z-[5]" aria-hidden="true">
      {/* ── Outer frame border ── */}
      <div
        className="absolute inset-4 md:inset-8"
        style={{ border: `1px solid ${oliveDim}40` }}
      />

      {/* ── Hatching — masked to gutter only ── */}
      <div
        className="absolute inset-4 md:inset-8"
        style={{
          opacity: HATCH_OPACITY,
          backgroundImage: HATCH_TILE,
          maskImage: "linear-gradient(black, black), linear-gradient(black, black)",
          maskComposite: "exclude",
          WebkitMaskImage: "linear-gradient(black, black), linear-gradient(black, black)",
          WebkitMaskComposite: "xor",
          maskSize: "100% 100%, calc(100% - 80px) calc(100% - 80px)",
          maskPosition: "0 0, 40px 40px",
          maskRepeat: "no-repeat",
          WebkitMaskSize: "100% 100%, calc(100% - 80px) calc(100% - 80px)",
          WebkitMaskPosition: "0 0, 40px 40px",
          WebkitMaskRepeat: "no-repeat",
        }}
      />

      {/* ── Inner frame border ── */}
      <div
        className="absolute inset-14 md:inset-20"
        style={{ border: `1px solid ${oliveDim}35` }}
      >
        {(["top-0 left-0 -translate-x-1/2 -translate-y-1/2",
           "top-0 right-0 translate-x-1/2 -translate-y-1/2",
           "bottom-0 left-0 -translate-x-1/2 translate-y-1/2",
           "bottom-0 right-0 translate-x-1/2 translate-y-1/2"] as const).map((pos) => (
          <div key={pos} className={`absolute ${pos}`}>
            <div style={{ width: 12, height: 1, backgroundColor: `${orange}50`, position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)" }} />
            <div style={{ width: 1, height: 12, backgroundColor: `${orange}50`, position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)" }} />
          </div>
        ))}
      </div>

      {/* ── Subtle circles ── */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ width: 280, height: 280, border: `1px solid ${oliveDim}20` }}
      />
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ width: 200, height: 200, border: `1px solid ${oliveDim}15` }}
      />

      {/* ── Center crosshair lines ── */}
      <div
        className="absolute top-1/2 left-14 right-14 md:left-20 md:right-20 -translate-y-1/2"
        style={{ height: 1, background: `linear-gradient(90deg, transparent, ${oliveDim}25, transparent)` }}
      />
      <div
        className="absolute top-14 bottom-14 left-1/2 md:top-20 md:bottom-20 -translate-x-1/2"
        style={{ width: 1, background: `linear-gradient(180deg, transparent, ${oliveDim}25, transparent)` }}
      />
    </div>
  );
}

// ─── Hero ────────────────────────────────────────────────────────

const Hero = () => {
  const navigate = useNavigate();
  return (
    <section
      className="relative h-screen w-screen overflow-hidden"
      style={{ backgroundColor: "var(--color-surface)", fontFamily: "var(--font-mono)" }}
      role="banner"
    >
      {/* Diamond grid background */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        aria-hidden="true"
        style={{
          backgroundImage: `
            linear-gradient(45deg, var(--color-olive) 1px, transparent 1px),
            linear-gradient(-45deg, var(--color-olive) 1px, transparent 1px)
          `,
          backgroundSize: "40px 40px",
        }}
      />

      {/* Scan line — uses transform instead of top */}
      <motion.div
        className="pointer-events-none absolute left-0 z-30 w-full"
        aria-hidden="true"
        style={{
          height: 1,
          top: 0,
          background: `linear-gradient(90deg, transparent, ${olive}30, transparent)`,
        }}
        animate={{ transform: ["translateY(0vh)", "translateY(100vh)"] }}
        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
      />

      {/* Horizontal subtle lines */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        aria-hidden="true"
        style={{
          backgroundImage: "repeating-linear-gradient(0deg, var(--color-olive), var(--color-olive) 1px, transparent 1px, transparent 4px)",
        }}
      />

      <CornerBrackets />
      <HatchedFrame />

      {/* ─── Dithered BTC logo — left side ──────────────────── */}
      <motion.div
        className="absolute top-1/2 left-10 z-[6] hidden -translate-y-1/2 lg:block"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.8, duration: 1.2, ease: [0.23, 1, 0.32, 1] }}
      >
        <DitheredLogo size={180} svg={BTC_SVG} label="Bitcoin logo" />
      </motion.div>

      {/* ─── Dithered STX logo — right side ─────────────────── */}
      <motion.div
        className="absolute top-1/2 right-10 z-[6] hidden -translate-y-1/2 lg:block"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.9, duration: 1.2, ease: [0.23, 1, 0.32, 1] }}
      >
        <DitheredLogo size={180} svg={STX_SVG} label="Stacks logo" />
      </motion.div>

      {/* ─── CENTER: Title + CTAs ─────────────────────────────── */}
      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6 pb-24">
        <motion.div
          className="relative z-10 flex flex-col items-center"
          initial="hidden"
          animate="visible"
        >
          {/* Label */}
          <motion.p
            custom={0}
            variants={fadeIn}
            className="mb-3 text-[10px] font-medium uppercase tracking-[0.4em]"
            style={{ color: "var(--color-olive-dim)" }}
          >
            01 // Perp Exchange
          </motion.p>

          {/* Main title — Boxing, stretched tall via wrapper */}
          <motion.div custom={1} variants={slideUp}>
            <h1
              className="text-center text-[clamp(3.5rem,14vw,10rem)] tracking-tighter"
              style={{
                fontFamily: "'Boxing', sans-serif",
                color: "var(--color-brand)",
                lineHeight: 0.85,
                letterSpacing: "-0.05em",
                transform: "scaleY(1.6) scaleX(0.85)",
                transformOrigin: "center",
              }}
            >
              PERPSTACKS
            </h1>
          </motion.div>

          {/* Status line */}
          <motion.div
            custom={2}
            variants={slideUp}
            className="mt-5 flex items-center gap-3 rounded-full border px-4 py-1.5"
            style={{ borderColor: oliveDim + "30" }}
          >
            <motion.div
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: "#4ade80" }}
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            />
            <span className="text-xs font-bold uppercase tracking-[0.2em]" style={{ color: "var(--color-brand-light)" }}>
              Operational / Live
            </span>
          </motion.div>

          {/* Thin separator */}
          <motion.div
            custom={3}
            variants={fadeIn}
            className="my-5 w-48"
            style={{ height: 1, background: `linear-gradient(90deg, transparent, ${oliveDim}60, transparent)` }}
          />

          {/* Value prop */}
          <motion.p
            custom={3}
            variants={slideUp}
            className="max-w-md text-center text-sm leading-relaxed"
            style={{ color: "var(--color-olive)" }}
          >
            Trade BTC &amp; STX perpetuals with up to 50x leverage — oracle-powered, non-custodial, settled on Bitcoin.
          </motion.p>

          {/* CTAs */}
          <motion.div className="mt-7 flex gap-4" initial="hidden" animate="visible">
            <motion.button
              custom={4}
              variants={slideUp}
              className="border px-8 py-3 text-xs font-bold uppercase tracking-[0.2em] transition-[transform,background-color,border-color] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.97]"
              style={{
                borderColor: "var(--color-brand)",
                color: "var(--color-surface)",
                backgroundColor: "var(--color-brand)",
                fontFamily: "var(--font-mono)",
                outlineColor: "var(--color-brand)",
              }}
              whileHover={{ backgroundColor: "var(--color-brand-light)", borderColor: "var(--color-brand-light)" }}
              onClick={() => navigate("/dashboard")}
            >
              Launch App
            </motion.button>
            <motion.button
              custom={5}
              variants={slideUp}
              className="border px-8 py-3 text-xs font-bold uppercase tracking-[0.2em] transition-[transform,border-color,color] duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.97]"
              style={{ borderColor: "var(--color-olive-dim)", color: "var(--color-olive)", fontFamily: "var(--font-mono)", outlineColor: "var(--color-olive)" }}
              whileHover={{ borderColor: "var(--color-brand)", color: "var(--color-brand)" }}
            >
              Read Docs
            </motion.button>
          </motion.div>
        </motion.div>
      </div>

      {/* ─── TOP LEFT: Compact label ──────────────────────────── */}
      <motion.div
        className="absolute top-8 left-8 z-10"
        initial="hidden"
        animate="visible"
      >
        <motion.p
          custom={0}
          variants={fadeIn}
          className="text-[10px] font-medium uppercase tracking-[0.3em]"
          style={{ color: "var(--color-olive-dim)" }}
        >
          Perpetual Futures on Bitcoin
        </motion.p>
      </motion.div>

      {/* ─── TOP RIGHT: Oracle sync ───────────────────────────── */}
      <motion.div
        className="absolute top-8 right-8 z-10 text-right"
        initial="hidden"
        animate="visible"
      >
        <motion.div
          custom={1}
          variants={fadeIn}
          className="mt-3 flex flex-col items-center"
          style={{ color: "var(--color-olive)" }}
          aria-hidden="true"
        >
          <span className="text-[10px]">N</span>
          <div className="flex items-center gap-2">
            <span className="text-[10px]">W</span>
            <motion.div
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: "var(--color-olive)" }}
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            />
            <span className="text-[10px]">E</span>
          </div>
          <span className="text-[10px]">S</span>
        </motion.div>
      </motion.div>

      {/* ─── BOTTOM: HUD Panels with nested hatched frame ─────── */}
      <div className="absolute bottom-4 left-6 right-6 z-20 md:bottom-4 md:left-6 md:right-6">
        {/* Outer hatched border for the panel zone */}
        <div className="relative" style={{ padding: "10px" }}>
          {/* Outer panel border */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{ border: `1px solid ${oliveDim}30` }}
            aria-hidden="true"
          />
          {/* Hatching fills the entire panel zone — denser tile to highlight cards */}
          <div
            className="pointer-events-none absolute inset-0"
            aria-hidden="true"
            style={{
              opacity: "0.3",
              backgroundImage: HATCH_TILE_DENSE,
            }}
          />
          {/* Inner panel border */}
          <div
            className="pointer-events-none absolute inset-[10px]"
            style={{ border: `1px solid ${oliveDim}25` }}
            aria-hidden="true"
          />
          {/* Corner ticks on inner border */}
          {(["top-[10px] left-[10px]", "top-[10px] right-[10px]", "bottom-[10px] left-[10px]", "bottom-[10px] right-[10px]"] as const).map((pos) => (
            <div
              key={pos}
              className={`pointer-events-none absolute ${pos}`}
              aria-hidden="true"
            >
              <div style={{ width: 8, height: 1, backgroundColor: `${orange}40`, position: "absolute", top: 0, left: pos.includes("right") ? "auto" : 0, right: pos.includes("right") ? 0 : "auto" }} />
              <div style={{ width: 1, height: 8, backgroundColor: `${orange}40`, position: "absolute", top: 0, left: pos.includes("right") ? "auto" : 0, right: pos.includes("right") ? 0 : "auto" }} />
            </div>
          ))}

          {/* Actual panel content — each card has its own bg so hatching shows in gaps */}
          <motion.div
            className="relative z-10 grid grid-cols-2 gap-3 p-3 md:grid-cols-4 md:gap-4 md:p-4"
            initial="hidden"
            animate="visible"
          >
            {/* Panel 1: Trading Engine */}
            <motion.div custom={6} variants={fadeIn} className="p-3" style={{ backgroundColor: "var(--color-surface)" }}>
              <div className="mb-3 flex items-center gap-2" style={{ borderTop: `1px solid ${oliveDim}40` }}>
                <div className="mt-[-1px] h-[3px] w-3" style={{ backgroundColor: "var(--color-olive)" }} />
                <span className="text-[10px]" style={{ color: "var(--color-olive-dim)" }}>+</span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="flex h-5 w-5 items-center justify-center rounded-sm text-[8px]"
                  style={{ border: "1px solid var(--color-olive-dim)", color: "var(--color-olive)" }}
                >
                  &#9670;
                </div>
                <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--color-brand-light)" }}>
                  Trading Engine
                </span>
              </div>
              <div className="mt-3 flex justify-between text-[10px] uppercase tracking-wider">
                <span style={{ color: "var(--color-olive-dim)" }}>Status</span>
                <span style={{ color: "var(--color-olive)" }}>Active</span>
              </div>
              <div className="mt-1 flex justify-between text-[10px] uppercase tracking-wider">
                <span style={{ color: "var(--color-olive-dim)" }}>Volume</span>
                <span style={{ color: "var(--color-olive)" }}>
                  <AnimatedNumber target={84.2} suffix="%" />
                </span>
              </div>
              <div className="mt-2">
                <ProgressBar percent={84} delay={0} />
              </div>
            </motion.div>

            {/* Panel 2: Price Oracle */}
            <motion.div custom={7} variants={fadeIn} className="p-3" style={{ backgroundColor: "var(--color-surface)" }}>
              <div className="mb-3 flex items-center gap-2" style={{ borderTop: `1px solid ${oliveDim}40` }}>
                <div className="mt-[-1px] h-[3px] w-3" style={{ backgroundColor: "var(--color-olive)" }} />
                <span className="text-[10px]" style={{ color: "var(--color-olive-dim)" }}>+</span>
              </div>
              <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--color-brand-light)" }}>
                Price Oracle
              </span>
              <div className="mt-3 flex justify-between text-[10px] uppercase tracking-wider">
                <span style={{ color: "var(--color-olive-dim)" }}>Feed</span>
                <span style={{ color: "var(--color-olive)" }}>Pyth</span>
              </div>
              <div className="mt-1 flex justify-between text-[10px] uppercase tracking-wider">
                <span style={{ color: "var(--color-olive-dim)" }}>Latency</span>
                <span style={{ color: "var(--color-olive)" }}>04 Ms</span>
              </div>
              <div className="mt-2">
                <BlockIndicators count={8} filled={6} delay={0.15} />
              </div>
            </motion.div>

            {/* Panel 3: Vault Security */}
            <motion.div custom={8} variants={fadeIn} className="hidden p-3 md:block" style={{ backgroundColor: "var(--color-surface)" }}>
              <div className="mb-3 flex items-center gap-2" style={{ borderTop: `1px solid ${oliveDim}40` }}>
                <div className="mt-[-1px] h-[3px] w-3" style={{ backgroundColor: "var(--color-olive)" }} />
                <span className="text-[10px]" style={{ color: "var(--color-olive-dim)" }}>+</span>
              </div>
              <div className="flex items-center gap-2">
                <div
                  className="flex h-5 w-5 items-center justify-center rounded-sm text-[8px]"
                  style={{ border: "1px solid var(--color-olive-dim)", color: "var(--color-olive)" }}
                >
                  &#10003;
                </div>
                <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--color-brand-light)" }}>
                  Vault Security
                </span>
              </div>
              <div className="mt-3 flex justify-between text-[10px] uppercase tracking-wider">
                <span style={{ color: "var(--color-olive-dim)" }}>Hash</span>
                <span style={{ color: "var(--color-olive)" }}>SHA-256</span>
              </div>
              <div className="mt-1 flex justify-between text-[10px] uppercase tracking-wider">
                <span style={{ color: "var(--color-olive-dim)" }}>Shield</span>
                <span style={{ color: "var(--color-olive)" }}>Intact</span>
              </div>
              <div className="mt-2">
                <BlockIndicators count={8} filled={8} delay={0.3} />
              </div>
            </motion.div>

            {/* Panel 4: Net capacity */}
            <motion.div custom={9} variants={fadeIn} className="hidden p-3 text-right md:block" style={{ backgroundColor: "var(--color-surface)" }}>
              <p className="text-[10px] uppercase tracking-[0.3em]" style={{ color: "var(--color-olive-dim)" }}>
                TVL // Cap
              </p>
              <p
                className="text-[clamp(2rem,4vw,3.5rem)] leading-none font-light tracking-tight"
                style={{ color: "var(--color-brand-light)" }}
              >
                <AnimatedNumber target={98.7} suffix="%" />
              </p>
              <div className="mt-2 space-y-0.5 text-[10px] uppercase tracking-wider" style={{ color: "var(--color-olive-dim)" }}>
                <p>
                  Connection: <span style={{ color: "var(--color-olive)" }}>Secure</span>
                </p>
                <p>
                  Freq: <span style={{ color: "var(--color-olive)" }}>2048 Mhz</span>
                </p>
                <p>
                  System: <span style={{ color: "var(--color-olive)" }}>Running</span>
                </p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export { Hero };
