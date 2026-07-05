import { Minus, Plus } from "lucide-react";
import { Button } from "./ui/button";

export interface QuantityStepperProps {
  quantity: number;
  onChange: (quantity: number) => void;
  min?: number;
  max?: number;
}

function QuantityStepper({ quantity, onChange, min = 1, max = 99 }: QuantityStepperProps) {
  const clamp = (value: number): number => Math.min(max, Math.max(min, value));

  return (
    <div className="inline-flex items-center rounded-lg border border-slate-700">
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => onChange(clamp(quantity - 1))}
        disabled={quantity <= min}
        aria-label="Decrease quantity"
      >
        <Minus className="size-4" />
      </Button>
      <input
        type="number"
        value={quantity}
        onChange={(event) => {
          const parsed = Number(event.target.value);
          if (!Number.isNaN(parsed)) onChange(clamp(parsed));
        }}
        className="w-12 border-none bg-transparent text-center text-sm text-white outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        min={min}
        max={max}
        aria-label="Quantity"
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() => onChange(clamp(quantity + 1))}
        disabled={quantity >= max}
        aria-label="Increase quantity"
      >
        <Plus className="size-4" />
      </Button>
    </div>
  );
}

export default QuantityStepper;
