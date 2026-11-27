import { AlertTriangle } from "lucide-react";
import type { ValidationIssue } from "@/types/calculator";

interface CalculatorErrorAlertProps {
  errors: ValidationIssue[];
}

export function CalculatorErrorAlert({ errors }: CalculatorErrorAlertProps) {
  if (errors.length === 0) return null;

  return (
    <div
      role="alert"
      className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle
          className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
          aria-hidden="true"
        />
        <div>
          <p className="font-semibold text-red-900">
            Please check your inputs:
          </p>
          <ul className="mt-1 list-disc space-y-0.5 pl-4">
            {errors.map((err, index) => (
              <li key={`${err.field}-${index}`}>{err.message}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
