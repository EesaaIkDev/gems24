import React, { createContext, useContext, useRef } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export const SheetDragContext = createContext(null);

const PAST_TOP = 0.15; // resistance when pulled above its resting place

/** The part of a sheet that drags it. Catches the sheet even while it is still moving. */
export function SheetGrip({ className, children }) {
  const { y, release } = useContext(SheetDragContext);
  const start = useRef(0);
  const dragged = useRef(false);

  return (
    <motion.div
      className={cn("touch-none", className)}
      onPointerDownCapture={() => { dragged.current = false; }}
      onPanStart={(_, info) => {
        y.stop();
        dragged.current = true;
        start.current = y.get() - info.offset.y;
      }}
      onPan={(_, info) => {
        const next = start.current + info.offset.y;
        y.set(next < 0 ? next * PAST_TOP : next);
      }}
      onPanEnd={(_, info) => release(info.velocity.y)}
      onClickCapture={(e) => {
        // Letting go over a button after a drag is not a press.
        if (!dragged.current) return;
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      {children}
    </motion.div>
  );
}

/** The grabber bar. Tapping it moves between resting heights. */
export function SheetHandle() {
  const { toggle } = useContext(SheetDragContext);
  return (
    <div aria-hidden="true" onClick={toggle} className="mx-auto flex h-8 w-20 shrink-0 items-center justify-center">
      <span className="h-1 w-10 rounded-full bg-foreground/15" />
    </div>
  );
}