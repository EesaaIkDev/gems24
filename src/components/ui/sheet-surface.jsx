import React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { AnimatePresence } from "framer-motion";
import SheetPanel from "@/components/ui/sheet-panel";

/**
 * Bottom sheet surface: springs in, can be reversed mid-flight and follows the finger.
 * `restPoints` are the visible fractions of the panel it can rest at, tallest first.
 * Put <SheetGrip> around the parts that drag it.
 */
export default function SheetSurface({ open, onOpenChange, ...panel }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal key="sheet" forceMount>
            <SheetPanel onClose={() => onOpenChange(false)} {...panel} />
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}