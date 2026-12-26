import { V2Input } from "@/v2/shared/components/atoms/v2-input";
import { V2NumberInput } from "@/v2/shared/components/atoms/v2-number-input";
import { V2Switch } from "@/v2/shared/components/atoms/v2-switch";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import {
  V2DrawerFieldGrid,
  type V2DrawerFieldItem,
} from "@/v2/shared/components/molecules/v2-drawer-field-grid";
import { V2MoneyInput } from "@/v2/shared/components/molecules/v2-money-input";
import { maxMonthsOf } from "../../../domain/fixedAssets.rules";
import {
  ASSET_CLASSES,
  type AssetCategory,
  type AssetClass,
} from "../../../domain/fixedAssets.types";
import { useAssetText } from "../../../hooks/useAssetText";
import {
  AssetAccountSelect,
  EXPENSE_PREFIXES,
} from "../../molecules/asset-selects";

export type CategoryForm = Omit<AssetCategory, "id">;

const ACCUMULATED_PREFIXES = ["214"] as const;

export interface AssetCategoryFieldsProps {
  form: CategoryForm;
  /** Đã bấm lưu: hiện lỗi tại ô */
  touched: boolean;
  existing: boolean;
  onChange: (patch: Partial<CategoryForm>) => void;
}

/** Các ô của nhóm tài sản. */
export function AssetCategoryFields({
  form,
  touched,
  existing,
  onChange: set,
}: AssetCategoryFieldsProps) {
  const a = useAssetText();
  const max = maxMonthsOf(form.assetClass);
  const monthsOk = form.defaultMonths >= 1 && form.defaultMonths <= max;
  const need = (ok: unknown) =>
    touched && !ok ? a("errors.required") : undefined;

  const fields: V2DrawerFieldItem[] = [
    {
      key: "code",
      label: a("category.code"),
      required: true,
      error: need(form.code.trim()),
      render: () => (
        <V2Input
          aria-label={a("category.code")}
          maxLength={32}
          value={form.code}
          onChange={(e) => set({ code: e.target.value.toUpperCase() })}
        />
      ),
    },
    {
      key: "name",
      label: a("category.name"),
      required: true,
      error: need(form.name.trim()),
      render: () => (
        <V2Input
          aria-label={a("category.name")}
          value={form.name}
          onChange={(e) => set({ name: e.target.value })}
        />
      ),
    },
    {
      key: "assetClass",
      label: a("fields.assetClass"),
      render: () => (
        <V2Combobox
          aria-label={a("fields.assetClass")}
          searchable={false}
          // Loại đã gắn với tài khoản và mã thẻ nên không đổi sau khi tạo
          disabled={existing}
          options={ASSET_CLASSES.map((value) => ({
            value,
            label: a(`classes.${value}`),
          }))}
          value={form.assetClass}
          onValueChange={(v) =>
            v &&
            set({
              assetClass: v as AssetClass,
              accumulatedAccountId: null,
              defaultMonths: Math.min(
                form.defaultMonths,
                maxMonthsOf(v as AssetClass),
              ),
            })
          }
        />
      ),
    },
    {
      key: "defaultMonths",
      label: a("category.defaultMonths"),
      required: true,
      error:
        touched && !monthsOk
          ? a(
              form.assetClass === "TOOL"
                ? "errors.toolMonths"
                : "errors.maxMonths",
            )
          : undefined,
      render: () => (
        <V2NumberInput
          aria-label={a("category.defaultMonths")}
          min={1}
          max={max}
          decimals={0}
          value={form.defaultMonths || null}
          onValueChange={(v) => set({ defaultMonths: v ?? 0 })}
        />
      ),
    },
    {
      key: "thresholdAmount",
      label: a("category.thresholdAmount"),
      render: () => (
        <V2MoneyInput
          aria-label={a("category.thresholdAmount")}
          value={form.thresholdAmount}
          onValueChange={(v) => set({ thresholdAmount: v ?? 0 })}
        />
      ),
    },
    {
      key: "expenseAccountId",
      label: a("fields.expenseAccount"),
      render: () => (
        <AssetAccountSelect
          aria-label={a("fields.expenseAccount")}
          prefixes={EXPENSE_PREFIXES}
          placeholder={a("category.defaultAccount")}
          value={form.expenseAccountId}
          onChange={(v) => set({ expenseAccountId: v })}
        />
      ),
    },
    ...(form.assetClass === "FIXED_ASSET"
      ? [
          {
            key: "accumulatedAccountId",
            label: a("category.accumulatedAccount"),
            render: () => (
              <AssetAccountSelect
                aria-label={a("category.accumulatedAccount")}
                prefixes={ACCUMULATED_PREFIXES}
                placeholder={a("category.defaultAccount")}
                value={form.accumulatedAccountId}
                onChange={(v) => set({ accumulatedAccountId: v })}
              />
            ),
          },
        ]
      : []),
    {
      key: "note",
      label: a("fields.note"),
      render: () => (
        <V2Input
          aria-label={a("fields.note")}
          value={form.note ?? ""}
          onChange={(e) => set({ note: e.target.value || null })}
        />
      ),
    },
    {
      key: "isActive",
      label: a("fields.status"),
      render: () => (
        <V2Switch
          checked={form.isActive}
          onCheckedChange={(isActive) => set({ isActive })}
          label={a("category.active.true")}
        />
      ),
    },
  ];

  return <V2DrawerFieldGrid columns={2} fields={fields} />;
}
