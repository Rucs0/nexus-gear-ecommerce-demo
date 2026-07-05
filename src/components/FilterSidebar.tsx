import { CATEGORIES } from "../data/products";
import type { ProductCategory } from "../types";
import { Checkbox } from "./ui/checkbox";
import { Label } from "./ui/label";
import { Slider } from "./ui/slider";
import { Button } from "./ui/button";

export interface FilterSidebarProps {
  selectedCategories: ProductCategory[];
  onToggleCategory: (category: ProductCategory) => void;
  priceRange: [number, number];
  priceBounds: [number, number];
  onPriceRangeChange: (range: [number, number]) => void;
  inStockOnly: boolean;
  onInStockOnlyChange: (value: boolean) => void;
  onReset: () => void;
}

function FilterSidebar({
  selectedCategories,
  onToggleCategory,
  priceRange,
  priceBounds,
  onPriceRangeChange,
  inStockOnly,
  onInStockOnlyChange,
  onReset,
}: FilterSidebarProps) {
  const [minBound, maxBound] = priceBounds;
  const [minPrice, maxPrice] = priceRange;

  return (
    <aside className="w-full shrink-0 space-y-8 lg:w-64">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-white">Filters</h2>
        <Button type="button" variant="ghost" size="sm" onClick={onReset}>
          Reset
        </Button>
      </div>

      <fieldset>
        <legend className="text-sm font-medium text-slate-300">Category</legend>
        <div className="mt-3 space-y-3">
          {CATEGORIES.map((category) => (
            <div key={category} className="flex items-center gap-2">
              <Checkbox
                id={`category-${category}`}
                checked={selectedCategories.includes(category)}
                onCheckedChange={() => onToggleCategory(category)}
              />
              <Label htmlFor={`category-${category}`} className="text-sm capitalize text-slate-400">
                {category}
              </Label>
            </div>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-sm font-medium text-slate-300">Price range</legend>
        <div className="mt-4 space-y-3 px-1">
          <div className="flex justify-between text-xs text-slate-500">
            <span>${minPrice.toFixed(0)}</span>
            <span>${maxPrice.toFixed(0)}</span>
          </div>
          <Slider
            min={minBound}
            max={maxBound}
            step={1}
            value={[minPrice, maxPrice]}
            onValueChange={([next0, next1]) => onPriceRangeChange([next0, next1])}
          />
        </div>
      </fieldset>

      <div className="flex items-center gap-2">
        <Checkbox
          id="in-stock-only"
          checked={inStockOnly}
          onCheckedChange={(checked) => onInStockOnlyChange(checked === true)}
        />
        <Label htmlFor="in-stock-only" className="text-sm text-slate-400">
          In stock only
        </Label>
      </div>
    </aside>
  );
}

export default FilterSidebar;
