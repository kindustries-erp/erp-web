import React from "react";
import { V2Button } from "@/v2/shared/components";

export interface QuickChipOption {
  label: string;
  value: number;
}

interface LoanSimulatorQuickChipsProps {
  options: QuickChipOption[];
  currentValue: number;
  onSelect: (value: number) => void;
}

export const AMOUNT_QUICK_CHIPS: QuickChipOption[] = [
  { label: "100 tr", value: 100_000_000 },
  { label: "300 tr", value: 300_000_000 },
  { label: "500 tr", value: 500_000_000 },
  { label: "1 tỷ", value: 1_000_000_000 },
  { label: "2 tỷ", value: 2_000_000_000 },
];

export const TENOR_QUICK_CHIPS: QuickChipOption[] = [
  { label: "1 năm", value: 12 },
  { label: "3 năm", value: 36 },
  { label: "5 năm", value: 60 },
  { label: "10 năm", value: 120 },
  { label: "20 năm", value: 240 },
];

export const LoanSimulatorQuickChips: React.FC<
  LoanSimulatorQuickChipsProps
> = ({ options, currentValue, onSelect }) => {
  return (
    <div className="flex flex-wrap gap-1.5 mt-1.5">
      {options.map((opt) => {
        const isSelected = currentValue === opt.value;
        return (
          <V2Button
            key={opt.value}
            type="button"
            size="xs"
            variant={isSelected ? "secondary" : "outline"}
            onClick={() => onSelect(opt.value)}
            className="h-7 px-2.5 text-xs font-medium rounded-full"
          >
            {opt.label}
          </V2Button>
        );
      })}
    </div>
  );
};
LoanSimulatorQuickChips.displayName = "LoanSimulatorQuickChips";
