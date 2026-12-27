import React, { createContext, useContext, useState } from "react";

const OpenContext = createContext(false);

/** Whether the surrounding dialog or popover is open, for animating it in and out. */
export const useOpenState = () => useContext(OpenContext);

/** Wraps a Radix root so its content can read the open state, controlled or not. */
export function withOpenState(Root) {
  return function OpenStateRoot({ open: openProp, defaultOpen = false, onOpenChange, ...props }) {
    const [ownOpen, setOwnOpen] = useState(defaultOpen);
    const open = openProp ?? ownOpen;
    const change = (next) => {
      setOwnOpen(next);
      onOpenChange?.(next);
    };
    return (
      <OpenContext.Provider value={open}>
        <Root open={open} onOpenChange={change} {...props} />
      </OpenContext.Provider>
    );
  };
}