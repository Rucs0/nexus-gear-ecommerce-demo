import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ShoppingCart } from "lucide-react";
import { useCartState } from "../context/CartContext";
import { useCartPulseKey } from "../hooks/useCartPulseKey";

// Its own component (rather than inline in Home.tsx) specifically so
// useCartState() only re-renders this ~20-line button on a cart update,
// not the entire landing page.
function FloatingCartButton() {
  const { totalItems } = useCartState();
  const pulseKey = useCartPulseKey(totalItems);

  return (
    // `fixed` pins this to the viewport rather than the document, so it
    // stays in the corner through every section regardless of scroll
    // position — a lower-friction shortcut to /cart than scrolling back
    // up to Header's nav link. Fades/scales in once on mount via a plain
    // `animate` (not whileInView — it isn't part of the scroll flow),
    // then reuses the same pulse-on-add key as Header's badge. Smaller
    // with a tighter offset below `sm`: on narrow viewports every grid on
    // the page collapses to a single column, so a full-size button in this
    // corner has more chance of sitting over a card's own content as the
    // page scrolls — a smaller footprint shrinks that overlap.
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6"
    >
      <Link
        to="/cart"
        aria-label={`View cart, ${totalItems} item${totalItems === 1 ? "" : "s"}`}
        className="relative flex h-12 w-12 items-center justify-center rounded-full bg-indigo-500 text-white shadow-lg shadow-indigo-500/30 transition-colors duration-150 hover:bg-indigo-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 sm:h-14 sm:w-14"
      >
        <ShoppingCart className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
        {totalItems > 0 && (
          <motion.span
            key={pulseKey}
            initial={{ scale: 1 }}
            animate={{ scale: [1, 1.35, 1] }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-xs font-semibold text-indigo-500"
          >
            {totalItems}
          </motion.span>
        )}
      </Link>
    </motion.div>
  );
}

export default FloatingCartButton;
