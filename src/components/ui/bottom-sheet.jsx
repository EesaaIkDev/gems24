import React from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { cn } from "@/lib/utils";
import { X } from "@/components/icons/IconMap";
import SheetSurface from "@/components/ui/sheet-surface";
import { SheetGrip, SheetHandle } from "@/components/ui/sheet-grip";

const REST_POINTS = [1, 0.6]; // of the panel: about 85% and half of the screen

/** Native-feeling bottom sheet with iOS grabber, momentum and sticky footer. */
export default function BottomSheet({ open, onOpenChange, title, description, children, footer, className }) {
  return (
    <SheetSurface
      open={open}
      onOpenChange={onOpenChange}
      restPoints={REST_POINTS}
      className={cn("h-[85dvh] rounded-t-2xl", className)}
      {...(description ? {} : { "aria-describedby": undefined })}
    >
      <SheetGrip className="shrink-0">
        <SheetHandle />
        <div className="flex items-center justify-between border-b border-border px-5 pb-2">
          <div className="flex-1 text-center">
            {title && <Dialog.Title className="text-lg font-semibold">{title}</Dialog.Title>}
            {description && (
              <Dialog.Description className="mt-1 text-sm text-muted-foreground">{description}</Dialog.Description>
            )}
          </div>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="-mr-1 shrink-0 p-1 text-muted-foreground transition-colors hover:text-foreground"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </SheetGrip>
      <div className="app-scroll flex-1 overflow-y-auto px-5 pb-4 pt-4">{children}</div>
      {footer && (
        <div className="border-t border-border bg-background px-5 pb-6 pt-3 dark:bg-popover">{footer}</div>
      )}
    </SheetSurface>
  );
}