import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { animate, motion, useMotionValue, usePresence, useReducedMotion, useTransform } from "framer-motion";
import { SheetDragContext } from "@/components/ui/sheet-grip";
import useKeyboardInset from "@/hooks/useKeyboardInset";
import { SURFACE_SPRING, projectRelease } from "@/lib/motion";
import { cn } from "@/lib/utils";

const FULL = [1];
const CLOSE_AT = 0.3; // share of the way from the lowest rest point to closed

export default function SheetPanel({ onClose, restPoints = FULL, className, overlayClassName, paddingBottom = "0px", children, ...props }) {
  const ref = useRef(null);
  const y = useMotionValue(typeof window === "undefined" ? 0 : window.innerHeight);
  const speed = useRef(0); // how fast the finger let go, for the spring that follows
  const [height, setHeight] = useState(0);
  const [rest, setRest] = useState(0);
  const [isPresent, safeToRemove] = usePresence();
  const reduceMotion = useReducedMotion();
  const keyboard = useKeyboardInset();

  // Typing needs the room: the sheet stands at its tallest while the keyboard is up.
  const offsets = restPoints.map((point) => height * (1 - point));
  const restY = keyboard ? 0 : offsets[rest];
  const lowest = offsets[offsets.length - 1];
  const dim = useTransform(y, [lowest, height || 1], [1, 0]);

  useLayoutEffect(() => {
    const el = ref.current;
    const measure = () => setHeight(el.offsetHeight);
    y.jump(el.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [y]);

  const transition = reduceMotion ? { duration: 0 } : SURFACE_SPRING;

  // One spring for every move; it always starts from the current place and speed.
  useEffect(() => {
    if (!height) return;
    const velocity = speed.current || y.getVelocity();
    speed.current = 0;
    const move = animate(y, isPresent ? restY : height, {
      ...transition,
      velocity,
      onComplete: () => !isPresent && safeToRemove(),
    });
    return () => move.stop();
  }, [isPresent, restY, height, reduceMotion]);

  const drag = {
    y,
    toggle: () => setRest((i) => (i + 1) % restPoints.length),
    release: (velocity) => {
      const landing = projectRelease(y.get(), velocity);
      if (landing > lowest + (height - lowest) * CLOSE_AT) {
        speed.current = velocity;
        onClose();
        // Settles back if the owner keeps the sheet open; closing takes over otherwise.
        animate(y, restY, { ...transition, delay: 0.1 });
        return;
      }
      const next = offsets.reduce((best, o, i) => (Math.abs(o - landing) < Math.abs(offsets[best] - landing) ? i : best), 0);
      const target = keyboard ? 0 : offsets[next];
      if (target === restY) animate(y, restY, { ...transition, velocity });
      else speed.current = velocity;
      setRest(next);
    },
  };

  return (
    <SheetDragContext.Provider value={drag}>
      <Dialog.Overlay forceMount asChild>
        <motion.div
          style={{ opacity: dim }}
          className={cn("fixed inset-0 z-50 bg-black/45 data-[state=closed]:!pointer-events-none", overlayClassName)}
        />
      </Dialog.Overlay>
      <Dialog.Content
        forceMount
        asChild
        onOpenAutoFocus={(e) => {
          // Focus the sheet, not its first field, so the keyboard stays down.
          e.preventDefault();
          ref.current?.focus({ preventScroll: true });
        }}
        {...props}
      >
        <motion.div
          ref={ref}
          data-surface="sheet"
          tabIndex={-1}
          style={{ y, paddingBottom: `calc(${paddingBottom} + ${keyboard || restY || 0}px)` }}
          className={cn(
            "fixed inset-x-0 bottom-0 z-50 flex flex-col border-t border-border bg-background shadow-sheet outline-none focus-visible:ring-0 focus-visible:ring-offset-0 dark:bg-popover data-[state=closed]:!pointer-events-none",
            className
          )}
        >
          {children}
          {/* Covers the gap under the sheet when it is pulled past its top. */}
          <span aria-hidden="true" className="absolute inset-x-0 top-full h-24 bg-inherit" />
        </motion.div>
      </Dialog.Content>
    </SheetDragContext.Provider>
  );
}