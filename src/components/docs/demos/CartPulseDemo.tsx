import { useState } from "react";
import { motion } from "framer-motion";
import { ShoppingCart } from "lucide-react";
import { useCartPulseKey } from "../../../hooks/useCartPulseKey";
import { Button } from "../../ui/button";
import DocsDemoFrame from "./DocsDemoFrame";

// A local `count` state stands in for the real cart's `totalItems` — this
// deliberately doesn't touch CartContext, since a docs demo shouldn't be
// able to put real items in a visitor's actual cart. It's still the exact
// same useCartPulseKey hook Header and FloatingCartButton share, so "Add
// item" pulses the badge and "Reset" doesn't — proving the hook's own rule
// (bump only on an increase) live rather than just describing it.
function CartPulseDemo() {
  const [count, setCount] = useState(0);
  const pulseKey = useCartPulseKey(count);

  return (
    <DocsDemoFrame caption="Add pulses the badge; Reset doesn't">
      <div className="flex flex-col items-center gap-4 sm:flex-row">
        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            className="rounded-full"
            onClick={() => setCount((c) => c + 1)}
          >
            Add item
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="rounded-full"
            onClick={() => setCount(0)}
          >
            Reset
          </Button>
        </div>

        <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-indigo-500 text-white shadow-lg shadow-indigo-500/30">
          <ShoppingCart className="h-5 w-5" aria-hidden="true" />
          {count > 0 && (
            <motion.span
              key={pulseKey}
              initial={{ scale: 1 }}
              animate={{ scale: [1, 1.35, 1] }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-xs font-semibold text-indigo-500"
            >
              {count}
            </motion.span>
          )}
        </div>
      </div>
    </DocsDemoFrame>
  );
}

export default CartPulseDemo;
