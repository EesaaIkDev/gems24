import * as React from "react"

import { Checkbox as GlassCheckbox } from "@/components/liquid-glass/controls/Checkbox"

/** Radix-style API (checked / onCheckedChange) over the glass checkbox. Label comes from the caller. */
const Checkbox = React.forwardRef(({ className, checked = false, onCheckedChange, label = "", ...props }, ref) => (
  <GlassCheckbox
    ref={ref}
    className={className}
    checked={!!checked}
    onChange={onCheckedChange}
    label={label}
    {...props}
  />
))
Checkbox.displayName = "Checkbox"

export { Checkbox }