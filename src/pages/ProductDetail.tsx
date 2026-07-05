import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "sonner";
import { products } from "../data/products";
import StarRating from "../components/StarRating";
import QuantityStepper from "../components/QuantityStepper";
import { Button } from "../components/ui/button";
import { cn } from "../lib/utils";
import { useCartDispatch } from "../context/CartContext";
import type { ProductVariant } from "../types";

function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const product = products.find((p) => p.id === id);
  const dispatch = useCartDispatch();

  // Hooks must run unconditionally, so these are declared before the
  // not-found check below even though they're only meaningful when a
  // product exists.
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
    () => product?.variants.find((variant) => variant.inStock) ?? product?.variants[0] ?? null,
  );
  const [quantity, setQuantity] = useState(1);

  if (!product) {
    return (
      <div className="mx-auto max-w-6xl px-6 py-24 text-center">
        <h1 className="text-3xl font-bold text-white">Product not found</h1>
        <p className="mt-2 text-slate-400">We couldn't find a product with that ID.</p>
        <Link
          to="/shop"
          className="mt-6 inline-block rounded-sm text-indigo-400 hover:text-indigo-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
        >
          Back to shop
        </Link>
      </div>
    );
  }

  const isSelectedVariantInStock = selectedVariant?.inStock ?? false;

  const handleAddToCart = (): void => {
    if (!selectedVariant) return;
    dispatch({ type: "ADD_ITEM", payload: { product, selectedVariant, quantity } });
    toast.success(`Added ${product.name} to cart`, {
      description: `${selectedVariant.color} · Qty ${quantity}`,
      action: {
        label: "View Cart",
        onClick: () => navigate("/cart"),
      },
    });
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
        <div>
          <div className="aspect-square overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
            <img
              src={product.images[selectedImageIndex]}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="mt-4 flex gap-3">
            {product.images.map((image, index) => (
              <button
                key={image}
                type="button"
                onClick={() => setSelectedImageIndex(index)}
                className={cn(
                  "size-20 shrink-0 overflow-hidden rounded-lg border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950",
                  index === selectedImageIndex
                    ? "border-indigo-400"
                    : "border-slate-800 hover:border-slate-600",
                )}
              >
                <img
                  src={image}
                  alt={`${product.name} thumbnail ${index + 1}`}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className="text-xs uppercase tracking-wide text-indigo-400">{product.category}</span>
          <h1 className="mt-2 text-3xl font-bold text-white">{product.name}</h1>
          <div className="mt-3">
            <StarRating rating={product.rating} />
          </div>
          <p className="mt-4 text-2xl font-bold text-white">${product.price.toFixed(2)}</p>
          <p className="mt-4 text-slate-400">{product.description}</p>

          <div className="mt-8">
            <p className="text-sm font-medium text-slate-300">
              Color{selectedVariant ? `: ${selectedVariant.color}` : ""}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {product.variants.map((variant) => {
                const isSelected = variant.color === selectedVariant?.color;
                return (
                  <button
                    key={variant.color}
                    type="button"
                    disabled={!variant.inStock}
                    onClick={() => setSelectedVariant(variant)}
                    className={cn(
                      "rounded-lg border px-4 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950",
                      isSelected
                        ? "border-indigo-400 bg-indigo-500/10 text-white"
                        : "border-slate-700 text-slate-300 hover:border-slate-500",
                      !variant.inStock && "cursor-not-allowed opacity-40 line-through",
                    )}
                  >
                    {variant.color}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8">
            <p className="text-sm font-medium text-slate-300">Quantity</p>
            <div className="mt-3">
              <QuantityStepper quantity={quantity} onChange={setQuantity} />
            </div>
          </div>

          <Button
            type="button"
            size="lg"
            onClick={handleAddToCart}
            disabled={!isSelectedVariantInStock}
            className="mt-8 w-full rounded-full py-6 text-base"
          >
            {isSelectedVariantInStock ? "Add to Cart" : "Out of Stock"}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default ProductDetail;
