import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import type { Product, ProductBadge } from "../types";
import StarRating from "./StarRating";
import { useCartDispatch } from "../context/CartContext";

export interface ProductCardProps {
  product: Product;
}

const badgeLabel: Record<ProductBadge, string> = {
  bestseller: "Best Seller",
  new: "New",
};

function ProductCard({ product }: ProductCardProps) {
  const dispatch = useCartDispatch();
  const hasStock = product.variants.some((variant) => variant.inStock);
  // Quick-add has no variant picker of its own, so it adds whichever
  // in-stock color comes first — the full variant choice still lives on
  // ProductDetail for anyone who cares which one they get.
  const defaultVariant = product.variants.find((variant) => variant.inStock);

  const handleQuickAdd = (): void => {
    if (!defaultVariant) return;
    dispatch({ type: "ADD_ITEM", payload: { product, selectedVariant: defaultVariant, quantity: 1 } });
    toast.success(`Added ${product.name} to cart`, { description: defaultVariant.color });
  };

  return (
    // whileHover applies a style only while the pointer is over the
    // element and automatically animates back out on mouse-leave — it's
    // gesture-driven, unlike `animate` (which targets a value regardless
    // of user input) or `whileInView` (which is scroll-position-driven).
    // The 150ms transition keeps it feeling snappy rather than sluggish.
    //
    // This is a plain motion.div (not a link) because the card now needs
    // an interactive quick-add <button> layered over the image — nesting
    // a <button> inside an <a> is invalid HTML and browsers un-nest it,
    // breaking the click target. Instead, the product name below is the
    // one real <Link>, stretched over the whole card via `after:absolute
    // after:inset-0` (its ::after covers this div, the nearest positioned
    // ancestor) so the card still reads as "one big clickable tile," while
    // the quick-add button — given a higher z-index — still intercepts
    // its own clicks first.
    <motion.div
      whileHover={{ scale: 1.03 }}
      transition={{ duration: 0.15 }}
      className="group relative overflow-hidden rounded-xl border border-slate-800 bg-slate-900 transition-shadow duration-150 hover:shadow-lg hover:shadow-indigo-500/10"
    >
      <div className="relative aspect-square overflow-hidden bg-slate-800">
        <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover" />

        {product.badge && (
          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute left-2 top-2 z-20 rounded-full bg-indigo-500 px-2.5 py-1 text-xs font-semibold text-white shadow"
          >
            {badgeLabel[product.badge]}
          </motion.span>
        )}

        {hasStock && (
          // `hover:none` (touch devices, no mouse) always shows the button
          // instead of relying on group-hover — without it, this button was
          // invisible-but-tappable on phones/tablets, the only way to add
          // to cart from this card without opening the product page.
          <button
            type="button"
            onClick={handleQuickAdd}
            className="absolute inset-x-2 bottom-2 z-20 flex cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-indigo-500 py-2 text-sm font-medium text-white opacity-0 transition duration-150 ease-out group-hover:opacity-100 hover:bg-indigo-400 hover:shadow-md hover:shadow-indigo-500/30 active:scale-95 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 [@media(hover:none)]:opacity-100"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add to Cart
          </button>
        )}
      </div>

      <div className="space-y-2 p-4">
        <span className="text-xs uppercase tracking-wide text-indigo-400">{product.category}</span>
        <h3 className="font-semibold text-white">
          <Link
            to={`/product/${product.id}`}
            aria-label={`${product.name} — $${product.price.toFixed(2)}`}
            className="rounded-sm after:absolute after:inset-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
          >
            {product.name}
          </Link>
        </h3>
        <StarRating rating={product.rating} />
        <div className="flex items-center justify-between pt-1">
          <span className="text-lg font-bold text-white">${product.price.toFixed(2)}</span>
          {!hasStock && <span className="text-xs font-medium text-red-400">Out of stock</span>}
        </div>
      </div>
    </motion.div>
  );
}

export default ProductCard;
