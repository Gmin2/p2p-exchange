import NumberFlow from "@number-flow/react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { useRef, useState } from "react";

const oliveDim = "#4a5340";

type OrderType = "market" | "limit" | "stop";

export default function OrderPanel() {
  const [side, setSide] = useState<"long" | "short">("long");
  const [orderType, setOrderType] = useState<OrderType>("market");
  const [leverage, setLeverage] = useState(5);
  const [collateral, setCollateral] = useState("");
  const [limitPrice, setLimitPrice] = useState("");
  const [stopPrice, setStopPrice] = useState("");
  const [tpPrice, setTpPrice] = useState("");
  const [slPrice, setSlPrice] = useState("");
  const [showTpSl, setShowTpSl] = useState(false);
  const [marginMode, setMarginMode] = useState<"cross" | "isolated">("cross");
  const [reduceOnly, setReduceOnly] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const collateralNum = parseFloat(collateral) || 0;
  const positionSize = collateralNum * leverage;
  const entryPrice = 67842;
  const liqPrice =
    side === "long"
      ? entryPrice * (1 - 1 / leverage)
      : entryPrice * (1 + 1 / leverage);
  const fee = positionSize * 0.001;
  const isInsufficient = collateralNum > 100000;

  const quickFills = [25, 50, 75, 100];

  function InputField({ label, value, onChange, placeholder, suffix }: {
    label: string; value: string; onChange: (v: string) => void; placeholder: string; suffix?: string;
  }) {
    return (
      <div>
        <span className="mb-1 block text-[10px] uppercase tracking-wider" style={{ color: "var(--color-olive-dim)" }}>
          {label}
        </span>
        <div
          className="flex items-center rounded-lg border px-3 py-2"
          style={{ borderColor: oliveDim + "40", backgroundColor: oliveDim + "10" }}
        >
          <input
            type="text"
            placeholder={placeholder}
            value={value}
            onChange={(e) => {
              if (/^[0-9]*\.?[0-9]*$/.test(e.target.value)) onChange(e.target.value);
            }}
            className="w-full bg-transparent text-sm font-bold outline-none"
            style={{ color: "var(--color-olive)" }}
          />
          {suffix && (
            <span className="ml-2 shrink-0 text-[10px] font-bold uppercase" style={{ color: "var(--color-olive-dim)" }}>
              {suffix}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <MotionConfig transition={{ type: "spring", stiffness: 400, damping: 35 }}>
      <div
        className="flex h-full flex-col gap-2.5 overflow-y-auto p-3"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        {/* Market + Price */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full" style={{ backgroundColor: "var(--color-success)" }} />
            <span className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--color-brand)" }}>
              BTC-USD
            </span>
          </div>
          <span className="text-xs" style={{ color: "var(--color-olive)" }}>
            $<NumberFlow value={entryPrice} />
          </span>
        </div>

        {/* Margin mode */}
        <div className="flex gap-1 rounded-lg p-0.5" style={{ backgroundColor: oliveDim + "20" }}>
          {(["cross", "isolated"] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setMarginMode(mode)}
              className="relative flex-1 rounded-md py-1.5 text-[10px] font-bold uppercase tracking-wider"
              style={{ color: marginMode === mode ? "var(--color-brand)" : "var(--color-olive-dim)" }}
            >
              {marginMode === mode && (
                <motion.div
                  layoutId="margin-mode"
                  className="absolute inset-0 rounded-md"
                  style={{ backgroundColor: oliveDim + "40" }}
                />
              )}
              <span className="relative z-10">{mode}</span>
            </button>
          ))}
        </div>

        {/* Order type tabs */}
        <div className="flex gap-1 rounded-lg p-0.5" style={{ backgroundColor: oliveDim + "20" }}>
          {(["market", "limit", "stop"] as const).map((type) => (
            <button
              key={type}
              onClick={() => setOrderType(type)}
              className="relative flex-1 rounded-md py-1.5 text-[10px] font-bold uppercase tracking-wider"
              style={{ color: orderType === type ? "var(--color-brand)" : "var(--color-olive-dim)" }}
            >
              {orderType === type && (
                <motion.div
                  layoutId="order-type"
                  className="absolute inset-0 rounded-md"
                  style={{ backgroundColor: oliveDim + "40" }}
                />
              )}
              <span className="relative z-10">{type === "stop" ? "Stop Market" : type}</span>
            </button>
          ))}
        </div>

        {/* Long / Short toggle */}
        <div className="flex gap-2">
          <motion.button
            onClick={() => setSide("long")}
            className="flex-1 rounded-lg py-2 text-xs font-bold uppercase tracking-wider transition-colors"
            style={{
              backgroundColor: side === "long" ? "var(--color-success)" : oliveDim + "20",
              color: side === "long" ? "var(--color-surface)" : "var(--color-olive-dim)",
            }}
            whileTap={{ scale: 0.97 }}
          >
            Long
          </motion.button>
          <motion.button
            onClick={() => setSide("short")}
            className="flex-1 rounded-lg py-2 text-xs font-bold uppercase tracking-wider transition-colors"
            style={{
              backgroundColor: side === "short" ? "var(--color-danger)" : oliveDim + "20",
              color: side === "short" ? "var(--color-surface)" : "var(--color-olive-dim)",
            }}
            whileTap={{ scale: 0.97 }}
          >
            Short
          </motion.button>
        </div>

        {/* Limit / Stop price inputs */}
        <AnimatePresence>
          {orderType === "limit" && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
              <InputField label="Limit Price" value={limitPrice} onChange={setLimitPrice} placeholder="0.00" suffix="USD" />
            </motion.div>
          )}
          {orderType === "stop" && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}>
              <InputField label="Stop Price" value={stopPrice} onChange={setStopPrice} placeholder="0.00" suffix="USD" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Leverage slider */}
        <div>
          <div className="mb-1 flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-wider" style={{ color: "var(--color-olive-dim)" }}>Leverage</span>
            <span className="text-xs font-bold" style={{ color: "var(--color-brand)" }}>{leverage}x</span>
          </div>
          <div className="relative h-1.5 w-full rounded-full" style={{ backgroundColor: oliveDim + "30" }}>
            {/* Filled track */}
            <div
              className="absolute top-0 left-0 h-full rounded-full"
              style={{ width: `${((leverage - 1) / 49) * 100}%`, backgroundColor: "var(--color-brand)" }}
            />
            {/* Breakpoint dots */}
            {[1, 5, 10, 25, 50].map((v) => (
              <div
                key={v}
                className="absolute top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
                style={{
                  left: `${((v - 1) / 49) * 100}%`,
                  backgroundColor: leverage >= v ? "var(--color-brand)" : oliveDim + "60",
                }}
              />
            ))}
            {/* Invisible range input */}
            <input
              type="range" min={1} max={50} value={leverage}
              onChange={(e) => setLeverage(Number(e.target.value))}
              className="absolute inset-0 w-full cursor-pointer opacity-0"
            />
            {/* Thumb */}
            <div
              className="absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full border-2"
              style={{
                left: `calc(${((leverage - 1) / 49) * 100}% - 7px)`,
                backgroundColor: "var(--color-surface)",
                borderColor: "var(--color-brand)",
              }}
            />
          </div>
          <div className="mt-1 flex justify-between text-[9px]" style={{ color: "var(--color-olive-dim)" }}>
            {[1, 10, 25, 50].map((v) => (
              <button key={v} onClick={() => setLeverage(v)} className="transition-colors hover:text-[var(--color-brand)]">{v}x</button>
            ))}
          </div>
        </div>

        {/* Collateral input */}
        <div>
          <div className="mb-1 flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-wider" style={{ color: "var(--color-olive-dim)" }}>Collateral</span>
            <button
              onClick={() => setCollateral("100000")}
              className="text-[10px] transition-colors hover:text-[var(--color-brand)]"
              style={{ color: "var(--color-olive)" }}
            >
              Balance: 100,000 STX
            </button>
          </div>
          <div
            className="flex items-center rounded-lg border px-3 py-2"
            style={{ borderColor: oliveDim + "40", backgroundColor: oliveDim + "10" }}
            onClick={() => inputRef.current?.focus()}
          >
            <input
              ref={inputRef}
              type="text"
              placeholder="0.00"
              value={collateral}
              onChange={(e) => { if (/^[0-9]*\.?[0-9]*$/.test(e.target.value)) setCollateral(e.target.value); }}
              className="w-full bg-transparent text-sm font-bold outline-none"
              style={{ color: "var(--color-olive)" }}
            />
            <span className="ml-2 text-[10px] font-bold uppercase" style={{ color: "var(--color-olive-dim)" }}>STX</span>
          </div>
          <div className="mt-1.5 flex gap-1.5">
            {quickFills.map((pct) => (
              <button
                key={pct}
                onClick={() => setCollateral(String((100000 * pct) / 100))}
                className="flex-1 rounded py-1 text-[9px] font-bold uppercase transition-colors hover:text-[var(--color-brand)]"
                style={{ backgroundColor: oliveDim + "20", color: "var(--color-olive-dim)" }}
              >
                {pct}%
              </button>
            ))}
          </div>
        </div>

        {/* TP/SL toggle */}
        <button
          onClick={() => setShowTpSl(!showTpSl)}
          className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider transition-colors"
          style={{ color: showTpSl ? "var(--color-brand)" : "var(--color-olive-dim)" }}
        >
          <div
            className="h-3 w-3 rounded-sm border"
            style={{
              borderColor: showTpSl ? "var(--color-brand)" : oliveDim + "60",
              backgroundColor: showTpSl ? "var(--color-brand)" : "transparent",
            }}
          />
          Take Profit / Stop Loss
        </button>

        <AnimatePresence>
          {showTpSl && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="flex gap-2"
            >
              <div className="flex-1">
                <InputField label="TP Price" value={tpPrice} onChange={setTpPrice} placeholder="0.00" suffix="USD" />
              </div>
              <div className="flex-1">
                <InputField label="SL Price" value={slPrice} onChange={setSlPrice} placeholder="0.00" suffix="USD" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Reduce only */}
        <button
          onClick={() => setReduceOnly(!reduceOnly)}
          className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider transition-colors"
          style={{ color: reduceOnly ? "var(--color-brand)" : "var(--color-olive-dim)" }}
        >
          <div
            className="h-3 w-3 rounded-sm border"
            style={{
              borderColor: reduceOnly ? "var(--color-brand)" : oliveDim + "60",
              backgroundColor: reduceOnly ? "var(--color-brand)" : "transparent",
            }}
          />
          Reduce Only
        </button>

        {/* Order summary */}
        {collateralNum > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="space-y-1 rounded-lg p-2.5"
            style={{ backgroundColor: oliveDim + "10" }}
          >
            {[
              { label: "Entry Price", value: `$${entryPrice.toLocaleString()}` },
              { label: "Position Size", value: `$${positionSize.toLocaleString()}` },
              { label: "Liq. Price", value: `$${liqPrice.toFixed(2)}` },
              { label: "Fee (0.1%)", value: `$${fee.toFixed(2)}` },
              ...(tpPrice ? [{ label: "Take Profit", value: `$${tpPrice}` }] : []),
              ...(slPrice ? [{ label: "Stop Loss", value: `$${slPrice}` }] : []),
            ].map((row) => (
              <div key={row.label} className="flex justify-between text-[10px] uppercase tracking-wider">
                <span style={{ color: "var(--color-olive-dim)" }}>{row.label}</span>
                <span style={{ color: "var(--color-olive)" }}>{row.value}</span>
              </div>
            ))}
          </motion.div>
        )}

        {/* Submit button */}
        <motion.button
          className="mt-auto w-full rounded-lg py-3 text-xs font-bold uppercase tracking-wider"
          style={{
            backgroundColor: side === "long" ? "var(--color-success)" : "var(--color-danger)",
            color: "var(--color-surface)",
          }}
          whileTap={{ scale: 0.97 }}
        >
          <AnimatePresence mode="wait">
            {isInsufficient ? (
              <motion.span key="insufficient" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                Insufficient Balance
              </motion.span>
            ) : (
              <motion.span key="open" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                {orderType === "market" ? "Market" : orderType === "limit" ? "Limit" : "Stop"}{" "}
                {side === "long" ? "Long" : "Short"}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </MotionConfig>
  );
}
