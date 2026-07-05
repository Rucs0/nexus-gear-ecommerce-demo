import type { InputHTMLAttributes } from "react";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

export interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

function FormField({ label, error, id, className, ...inputProps }: FormFieldProps) {
  return (
    <div className={className}>
      <Label htmlFor={id} className="text-sm text-slate-300">
        {label}
      </Label>
      <Input id={id} aria-invalid={Boolean(error)} className="mt-1.5 h-10" {...inputProps} />
      {error && <p className="mt-1.5 text-xs text-red-400">{error}</p>}
    </div>
  );
}

export default FormField;
