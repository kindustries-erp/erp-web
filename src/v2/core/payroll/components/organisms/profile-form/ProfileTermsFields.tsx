import {
  V2NumberInput,
  V2Switch,
  V2Textarea,
} from "@/v2/shared/components/atoms";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { V2DrawerFieldGrid } from "@/v2/shared/components/molecules/v2-drawer-field-grid";
import { V2MoneyInput } from "@/v2/shared/components/molecules/v2-money-input";
import { V2MonthPicker } from "@/v2/shared/components/molecules/v2-month-picker";
import { TAX_METHODS, type ProfileError } from "../../../domain/payroll.rules";
import type {
  PayrollBranch,
  PayrollProfileInput,
  TaxMethod,
} from "../../../domain/payroll.types";
import { usePayrollText } from "../../../hooks/usePayrollText";

const MAX_DEPENDENTS = 20;
const NOTE_MAX = 500;

export interface ProfileTermsFieldsProps {
  form: PayrollProfileInput;
  branches: PayrollBranch[];
  errors: ProfileError[];
  onChange: (patch: Partial<PayrollProfileInput>) => void;
}

/** Lương, bảo hiểm, thuế, tháng áp dụng và chi nhánh trả lương. */
export function ProfileTermsFields({
  form,
  branches,
  errors,
  onChange,
}: ProfileTermsFieldsProps) {
  const p = usePayrollText();
  const label = (key: string) => p(`fields.${key}`);
  const error = (key: ProfileError) =>
    errors.includes(key) ? p(`errors.${key}`) : undefined;
  return (
    <V2DrawerFieldGrid
      columns={2}
      fields={[
        {
          key: "effectiveFrom",
          label: label("effectiveFrom"),
          render: () => (
            <V2MonthPicker
              aria-label={label("effectiveFrom")}
              value={form.effectiveFrom}
              onValueChange={(effectiveFrom) => onChange({ effectiveFrom })}
            />
          ),
        },
        {
          key: "payBranch",
          label: label("payBranch"),
          render: () => (
            <V2Combobox
              aria-label={label("payBranch")}
              searchable={false}
              options={branches.map((b) => ({
                value: b.id,
                label: `${b.code} · ${b.name}`,
              }))}
              value={form.branchId}
              onValueChange={(id) => id && onChange({ branchId: id })}
            />
          ),
        },
        {
          key: "baseSalary",
          label: label("baseSalary"),
          required: true,
          error: error("baseSalary"),
          render: () => (
            <V2MoneyInput
              aria-label={label("baseSalary")}
              value={form.baseSalary || null}
              onValueChange={(v) => onChange({ baseSalary: v ?? 0 })}
            />
          ),
        },
        {
          key: "insuranceSalary",
          label: label("insuranceSalary"),
          error: error("insuranceSalary"),
          render: () => (
            <div className="space-y-2">
              <V2MoneyInput
                aria-label={label("insuranceSalary")}
                disabled={!form.insured}
                value={form.insured ? form.insuranceSalary || null : null}
                onValueChange={(v) => onChange({ insuranceSalary: v ?? 0 })}
              />
              <V2Switch
                label={label("insured")}
                checked={form.insured}
                onCheckedChange={(insured) => onChange({ insured })}
              />
            </div>
          ),
        },
        {
          key: "taxMethod",
          label: label("taxMethod"),
          render: () => (
            <V2Combobox
              aria-label={label("taxMethod")}
              searchable={false}
              options={TAX_METHODS.map((value) => ({
                value,
                label: p(`tax.${value}`),
              }))}
              value={form.taxMethod}
              onValueChange={(v) =>
                v && onChange({ taxMethod: v as TaxMethod })
              }
            />
          ),
        },
        {
          key: "dependents",
          label: label("dependents"),
          render: () => (
            <V2NumberInput
              aria-label={label("dependents")}
              showCalculator={false}
              min={0}
              max={MAX_DEPENDENTS}
              value={form.dependents}
              onValueChange={(v) => onChange({ dependents: v ?? 0 })}
            />
          ),
        },
        {
          key: "note",
          label: label("note"),
          className: "sm:col-span-2",
          render: () => (
            <V2Textarea
              aria-label={label("note")}
              maxLength={NOTE_MAX}
              rows={2}
              value={form.note ?? ""}
              onChange={(event) =>
                onChange({ note: event.target.value || null })
              }
            />
          ),
        },
      ]}
    />
  );
}
