import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";

export type SortOption = "rating-desc" | "price-asc" | "price-desc";

export interface SortDropdownProps {
  value: SortOption;
  onChange: (value: SortOption) => void;
}

const OPTIONS: { value: SortOption; label: string }[] = [
  { value: "rating-desc", label: "Rating: High to Low" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

function SortDropdown({ value, onChange }: SortDropdownProps) {
  return (
    <div className="flex items-center gap-2 text-sm text-slate-400">
      <span>Sort by</span>
      <Select value={value} onValueChange={(next) => onChange(next as SortOption)}>
        <SelectTrigger size="sm" className="w-48 text-white">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

export default SortDropdown;
