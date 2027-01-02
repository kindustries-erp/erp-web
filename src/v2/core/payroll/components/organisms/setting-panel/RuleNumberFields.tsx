import { V2NumberInput } from "@/v2/shared/components/atoms";
import { V2DrawerFieldGrid } from "@/v2/shared/components/molecules/v2-drawer-field-grid";
import { usePayrollText } from "../../../hooks/usePayrollText";

export interface RuleNumberFieldsProps<K extends string> {
  keys: readonly K[];
  values: Record<K, number>;
  /** Số lẻ cho phép: 0 với số tiền và số ngày, 3 với phần trăm. */
  decimals?: number;
  onChange: (key: K, value: number) => void;
}

/** Lưới ô số của bộ mức; nhãn lấy từ `v2.payroll.settings.<key>`. */
export function RuleNumberFields<K extends string>({
  keys,
  values,
  decimals = 0,
  onChange,
}: RuleNumberFieldsProps<K>) {
  const p = usePayrollText();
  return (
    <V2DrawerFieldGrid
      columns={decimals ? 3 : 2}
      fields={keys.map((key) => {
        const label = p(`settings.${key}`);
        return {
          key,
          label,
          render: () => (
            <V2NumberInput
              aria-label={label}
              className="text-right"
              min={0}
              decimals={decimals}
              showCalculator={false}
              value={values[key]}
              onValueChange={(v) => onChange(key, v ?? 0)}
            />
          ),
        };
      })}
    />
  );
}
