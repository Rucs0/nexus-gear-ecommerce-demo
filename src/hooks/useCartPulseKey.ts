import { useEffect, useRef, useState } from "react";

// Bumps a key every time `count` increases (never on decrease/reset), so a
// consumer can key a motion element off it to replay a "pulse" animation
// only on additions. Shared between Header's nav badge and Home's floating
// cart button so the "what counts as a pulse-worthy change" rule lives in
// exactly one place instead of two copies that could drift apart.
export function useCartPulseKey(count: number): number {
  const previousCount = useRef(count);
  const [pulseKey, setPulseKey] = useState(0);

  useEffect(() => {
    if (count > previousCount.current) {
      setPulseKey((key) => key + 1);
    }
    previousCount.current = count;
  }, [count]);

  return pulseKey;
}
