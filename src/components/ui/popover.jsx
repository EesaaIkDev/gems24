import * as React from "react"
import * as PopoverPrimitive from "@radix-ui/react-popover"
import { AnimatePresence, motion } from "framer-motion"

import { useOpenState, withOpenState } from "@/components/ui/open-state"
import { SURFACE_MOTION } from "@/lib/motion"
import { cn } from "@/lib/utils"

const Popover = withOpenState(PopoverPrimitive.Root)

const PopoverTrigger = PopoverPrimitive.Trigger

const PopoverAnchor = PopoverPrimitive.Anchor

const PopoverContent = React.forwardRef(({ className, align = "center", sideOffset = 4, children, ...props }, ref) => {
  const open = useOpenState()
  return (
    <AnimatePresence>
      {open && (
        <PopoverPrimitive.Portal key="popover" forceMount>
          <PopoverPrimitive.Content forceMount asChild ref={ref} align={align} sideOffset={sideOffset} {...props}>
            <motion.div
              {...SURFACE_MOTION}
              data-surface="menu"
              style={{ transformOrigin: "var(--radix-popover-content-transform-origin)" }}
              className={cn(
                "z-50 w-72 rounded-2xl border border-white/40 bg-white/70 p-4 text-popover-foreground shadow-menu outline-none backdrop-blur-xl dark:border-border dark:bg-popover dark:backdrop-blur-none data-[state=closed]:!pointer-events-none",
                className
              )}>
              {children}
            </motion.div>
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      )}
    </AnimatePresence>
  )
})
PopoverContent.displayName = PopoverPrimitive.Content.displayName

export { Popover, PopoverTrigger, PopoverContent, PopoverAnchor }