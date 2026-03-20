import { motion } from "framer-motion";

const HATCH_TILE = `url("data:image/svg+xml,%3Csvg width='8' height='8' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M-1,1 l2,-2 M0,8 l8,-8 M7,9 l2,-2' stroke='%230b100d' stroke-width='0.8'/%3E%3C/svg%3E")`;

const text = "Perpetual futures. On Bitcoin.";
const words = text.split(" ");

const Preloader = () => {
  return (
    <motion.div className="fixed inset-0 z-50">
      {/* Center text */}
      <div className="absolute z-10 flex h-full w-full flex-col items-center justify-center gap-4">
        <motion.p
          className="text-lg font-bold uppercase tracking-[0.3em]"
          style={{ color: "rgba(0,0,0,0.6)", fontFamily: "var(--font-heading)", fontWeight: 800 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.3 } }}
          transition={{ duration: 1, delay: 0.2 }}
        >
          PerpStacks
        </motion.p>

        <motion.h1
          className="text-3xl font-semibold tracking-tighter md:text-4xl"
          style={{ fontFamily: "var(--font-heading)", color: "var(--color-surface)" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 4 } }}
          exit={{ opacity: 0, transition: { duration: 0.6 } }}
        >
          {words.map((word, index) => (
            <motion.span
              key={index}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, delay: 0.3 * index, ease: [0.23, 1, 0.32, 1] }}
              className="mr-2 inline-block"
            >
              {word}
            </motion.span>
          ))}
        </motion.h1>
      </div>

      {/* Stairs — top half */}
      <motion.div className="pointer-events-none fixed top-0 left-0 z-[2] flex h-[50vh]">
        {[...Array(10)].map((_, index) => (
          <motion.div
            key={index}
            initial={{ height: "100%" }}
            animate={{ height: "100%" }}
            exit={{ height: 0 }}
            transition={{
              duration: 0.5,
              delay: 0.4 + 0.05 * index,
              ease: [0.455, 0.03, 0.515, 0.955],
            }}
            className="relative h-full w-[10vw]"
            style={{ backgroundColor: "var(--color-brand)" }}
          >
            <div
              className="absolute inset-0 opacity-[0.1]"
              style={{ backgroundImage: HATCH_TILE }}
            />
          </motion.div>
        ))}
      </motion.div>

      {/* Stairs — bottom half */}
      <motion.div className="pointer-events-none fixed bottom-0 left-0 z-[2] flex h-[50vh] items-end">
        {[...Array(10)].map((_, index) => (
          <motion.div
            key={index}
            initial={{ height: "100%" }}
            animate={{ height: "100%" }}
            exit={{ height: 0 }}
            transition={{
              duration: 0.5,
              delay: 0.4 + 0.05 * index,
              ease: [0.455, 0.03, 0.515, 0.955],
            }}
            className="relative h-full w-[10vw]"
            style={{ backgroundColor: "var(--color-brand)" }}
          >
            <div
              className="absolute inset-0 opacity-[0.1]"
              style={{ backgroundImage: HATCH_TILE }}
            />
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
};

export { Preloader };
