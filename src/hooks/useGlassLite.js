import { useEffect, useState } from "react";
import { isGlassLite, subscribeGlassLite } from "@/lib/glassQuality";

/** True when the device is measurably constrained; callers trim glass extras, never glass itself. */
export default function useGlassLite() {
  const [lite, setLite] = useState(isGlassLite());
  useEffect(() => subscribeGlassLite(setLite), []);
  return lite;
}
