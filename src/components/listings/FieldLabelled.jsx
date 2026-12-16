import React from "react";
import { Field, FieldLabel } from "@ui-sdk/react/field";

export default function FieldLabelled({ label, children }) {
  return (
    <Field>
      <FieldLabel className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </FieldLabel>
      {children}
    </Field>
  );
}
