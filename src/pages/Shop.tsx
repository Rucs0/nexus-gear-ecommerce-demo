import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CATEGORIES, products } from "../data/products";
import ProductCard from "../components/ProductCard";
import FilterSidebar from "../components/FilterSidebar";
import SortDropdown, { type SortOption } from "../components/SortDropdown";
import { Button } from "../components/ui/button";
import type { ProductCategory } from "../types";

// Static catalog, so these bounds never change — no need to recompute them
// on every render.
const PRICE_BOUNDS: [number, number] = [
  Math.floor(Math.min(...products.map((product) => product.price))),
  Math.ceil(Math.max(...products.map((product) => product.price))),
];

// Narrows a raw `?category=` search param value down to a real
// ProductCategory (or rejects it) so an invalid/missing/typo'd URL param
// can't put the filter state in a nonsensical spot.
function isProductCategory(value: string | null): value is ProductCategory {
  return CATEGORIES.includes(value as ProductCategory);
}

function Shop() {
  // Category tiles on the homepage link here as `/shop?category=<slug>` —
  // this reads that once as the initial value only, it isn't kept in sync
  // with the URL afterwards. Everything below is still page-local
  // useState, same as before; the query param is just an alternate way to
  // seed it on first render, not a second source of truth to keep synced.
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get("category");

  // All of this is page-local UI/filter state. It lives in plain useState
  // (not Context/useReducer) because nothing outside this page needs it —
  // Context is for state shared across the component tree, like the cart.
  const [selectedCategories, setSelectedCategories] = useState<ProductCategory[]>(
    isProductCategory(initialCategory) ? [initialCategory] : [],
  );
  const [priceRange, setPriceRange] = useState<[number, number]>(PRICE_BOUNDS);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>("rating-desc");
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const handleToggleCategory = (category: ProductCategory): void => {
    setSelectedCategories((prev) =>
      prev.includes(category) ? prev.filter((c) => c !== category) : [...prev, category],
    );
  };

  const handleReset = (): void => {
    setSelectedCategories([]);
    setPriceRange(PRICE_BOUNDS);
    setInStockOnly(false);
  };

  // Filtering/sorting is derived state: it's recomputed from the source
  // `products` array plus the current filter controls, rather than stored
  // in its own piece of state that could drift out of sync. useMemo just
  // avoids redoing the work when an unrelated re-render happens.
  const visibleProducts = useMemo(() => {
    const [minPrice, maxPrice] = priceRange;

    return products
      .filter(
        (product) => selectedCategories.length === 0 || selectedCategories.includes(product.category),
      )
      .filter((product) => product.price >= minPrice && product.price <= maxPrice)
      .filter((product) => !inStockOnly || product.variants.some((variant) => variant.inStock))
      .sort((a, b) => {
        switch (sortBy) {
          case "price-asc":
            return a.price - b.price;
          case "price-desc":
            return b.price - a.price;
          case "rating-desc":
            return b.rating - a.rating;
        }
      });
  }, [selectedCategories, priceRange, inStockOnly, sortBy]);

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-bold text-white">Shop</h1>
        <Button
          type="button"
          variant="outline"
          onClick={() => setIsFilterOpen((prev) => !prev)}
          className="lg:hidden"
        >
          {isFilterOpen ? "Hide filters" : "Show filters"}
        </Button>
      </div>

      <div className="mt-10 flex flex-col gap-10 lg:flex-row">
        <div className={isFilterOpen ? "block" : "hidden lg:block"}>
          <FilterSidebar
            selectedCategories={selectedCategories}
            onToggleCategory={handleToggleCategory}
            priceRange={priceRange}
            priceBounds={PRICE_BOUNDS}
            onPriceRangeChange={setPriceRange}
            inStockOnly={inStockOnly}
            onInStockOnlyChange={setInStockOnly}
            onReset={handleReset}
          />
        </div>

        <div className="flex-1">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-400">
              {visibleProducts.length} product{visibleProducts.length === 1 ? "" : "s"}
            </p>
            <SortDropdown value={sortBy} onChange={setSortBy} />
          </div>

          {visibleProducts.length === 0 ? (
            <p className="mt-16 text-center text-slate-500">No products match these filters.</p>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {visibleProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Shop;
