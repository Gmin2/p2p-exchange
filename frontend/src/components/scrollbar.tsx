import {
  AnimatePresence,
  motion,
  useDragControls,
  useMotionValue,
  useScroll,
  useTransform,
} from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import useMeasure from "react-use-measure";

const olive = "#7d8b69";
const oliveDim = "#4a5340";
const bg = "#0b100d";

const sections = ["Home", "Features", "Trade", "Vault", "Liquidate", "Docs"];

const ScrollBar = () => {
  const { scrollYProgress } = useScroll();
  const [barWrapperRef, bounds] = useMeasure();
  const translateY = useTransform(
    scrollYProgress,
    [0, 1],
    [0, bounds.height - 1.5],
  );
  const [isDragging, setIsDragging] = useState(false);
  const [ghostPosition, setGhostPosition] = useState(-20);
  const [isHovering, setIsHovering] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);
  const dragControls = useDragControls();
  const handleY = useMotionValue(0);
  const [currentSection, setCurrentSection] = useState(0);

  // Track which section based on scroll progress
  useEffect(() => {
    const unsub = scrollYProgress.on("change", (v) => {
      const idx = Math.min(
        Math.floor(v * sections.length),
        sections.length - 1,
      );
      setCurrentSection(idx);
    });
    return () => unsub();
  }, [scrollYProgress]);

  // Sync handleY with scroll when not dragging
  useEffect(() => {
    if (!isDragging) {
      const unsub = translateY.on("change", (v) => handleY.set(v));
      return () => unsub();
    }
  }, [isDragging, translateY, handleY]);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      setGhostPosition(-20);
      return;
    }
    if (barRef.current) {
      const relativeY = Math.max(
        0,
        Math.min(e.clientY - bounds.top, bounds.height - 6),
      );
      setGhostPosition(relativeY);
    }
  };

  const handleBarClick = (e: React.MouseEvent) => {
    if (!barRef.current || isDragging) return;
    const clickY = e.clientY - bounds.top;
    const barHeight = bounds.height;
    const relativePosition = Math.max(0, Math.min(1, clickY / barHeight));
    const scrollableHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({
      top: scrollableHeight * relativePosition,
      behavior: "instant",
    });
  };

  const handleDrag = (
    event: MouseEvent,
    info: { point: { x: number; y: number } },
  ) => {
    event.preventDefault();
    if (!barRef.current) return;
    const barHeight = bounds.height;
    const dragY = Math.max(0, Math.min(info.point.y - bounds.top, barHeight));
    const relativePosition = dragY / barHeight;
    handleY.set(dragY);
    const scrollableHeight =
      document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({
      top: scrollableHeight * relativePosition,
      behavior: "instant",
    });
  };

  const bars = useMemo(
    () =>
      [...Array(30)].map((_, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0.15, filter: "blur(1px)" }}
          animate={{
            opacity: i % 5 === 0 ? 0.6 : 0.15,
            filter: "blur(0px)",
          }}
          transition={{
            duration: 0.2,
            delay: i % 5 === 0 ? (i / 5) * 0.05 : 0,
            ease: "easeOut",
          }}
          className="h-[1px]"
          style={{
            width: i % 5 === 0 ? 12 : 8,
            backgroundColor: "var(--color-olive)",
          }}
        />
      )),
    [],
  );

  return (
    <motion.div
      className="fixed top-1/2 right-3 z-40 -translate-y-1/2 md:right-5"
      initial={{ opacity: 0, x: 10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 1, duration: 0.8, ease: [0.23, 1, 0.32, 1] }}
    >
      <div
        className="flex flex-col items-center gap-2 rounded-2xl px-2.5 py-3"
        style={{
          backgroundColor: bg + "e6",
          border: `1px solid ${olive}20`,
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
        }}
      >
        {/* Section label */}
        <AnimatePresence mode="wait">
          <motion.span
            key={currentSection}
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className="w-full text-center text-[8px] font-bold uppercase tracking-[0.15em]"
            style={{ color: "var(--color-brand)", fontFamily: "var(--font-mono)" }}
          >
            {sections[currentSection]}
          </motion.span>
        </AnimatePresence>

        {/* Track */}
        <div ref={barWrapperRef}>
          <div
            className="relative flex w-[16px] flex-col items-center gap-1 overflow-hidden rounded-lg"
            ref={barRef}
            onClick={handleBarClick}
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
            onMouseMove={handleMouseMove}
            style={{ height: 140 }}
          >
            {bars}

            {/* Ghost on hover */}
            {isHovering && !isDragging && (
              <motion.div
                className="absolute h-1.5 w-full cursor-grab rounded-full"
                style={{
                  top: ghostPosition,
                  backgroundColor: "var(--color-brand)",
                  opacity: 0.25,
                }}
              />
            )}

            {/* Draggable handle */}
            <motion.div
              layout
              drag="y"
              dragControls={dragControls}
              dragConstraints={barRef}
              dragElastic={0}
              dragMomentum={false}
              onDragStart={() => setIsDragging(true)}
              onDrag={handleDrag}
              onDragEnd={() => setIsDragging(false)}
              className="absolute top-0 left-0 h-1.5 w-full cursor-grab rounded-full active:cursor-grabbing"
              style={{ y: handleY, backgroundColor: "var(--color-brand)" }}
            />
          </div>
        </div>

        {/* Counter */}
        <div className="flex flex-col items-center" style={{ fontFamily: "var(--font-mono)" }}>
          <span className="text-[9px] font-bold" style={{ color: "var(--color-brand)" }}>
            {String(currentSection + 1).padStart(2, "0")}
          </span>
          <div className="my-0.5 h-px w-2" style={{ backgroundColor: oliveDim + "50" }} />
          <span className="text-[9px]" style={{ color: "var(--color-olive-dim)" }}>
            {String(sections.length).padStart(2, "0")}
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export { ScrollBar };
