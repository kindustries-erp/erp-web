import { V2Input } from "@/v2/shared/components/atoms/v2-input";
import { V2NumberInput } from "@/v2/shared/components/atoms/v2-number-input";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2DatePicker } from "@/v2/shared/components/molecules/v2-date-picker";
import {
  V2DrawerFieldGrid,
  type V2DrawerFieldItem,
} from "@/v2/shared/components/molecules/v2-drawer-field-grid";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import {
  assetMoney,
  maxMonthsOf,
  monthlyPreview,
  type AssetFormErrors,
  type AssetUseField,
  type AssetUseForm,
} from "../../../domain/fixedAssets.rules";
import type { FixedAsset } from "../../../domain/fixedAssets.types";
import { useAssetText } from "../../../hooks/useAssetText";
import {
  AssetAccountSelect,
  AssetCategorySelect,
  EXPENSE_PREFIXES,
} from "../../molecules/asset-selects";
import { AssetAllocationEditor } from "./AssetAllocationEditor";

export interface AssetUseFormSectionsProps {
  asset: Pick<FixedAsset, "assetClass" | "originalCost">;
  form: AssetUseForm;
  errors: AssetFormErrors<AssetUseField>;
  /** Đưa vào dùng: thêm nhóm, ngày và số tháng; ngoài ra chỉ sửa phần mô tả */
  full: boolean;
  onChange: (patch: Partial<AssetUseForm>) => void;
}

/** Form đưa thẻ vào dùng và sửa mô tả thẻ. */
export function AssetUseFormSections({
  asset,
  form,
  errors,
  full,
  onChange,
}: AssetUseFormSectionsProps) {
  const a = useAssetText();
  const err = (key: AssetUseField) =>
    errors[key] ? a(`errors.${errors[key]}`) : undefined;
  const input = (
    key: "name" | "holderName" | "location" | "serialNo" | "note",
    extra: Partial<V2DrawerFieldItem> = {},
  ): V2DrawerFieldItem => ({
    key,
    label: a(`fields.${key}`),
    ...extra,
    render: () => (
      <V2Input
        aria-label={a(`fields.${key}`)}
        value={form[key]}
        onChange={(e) => onChange({ [key]: e.target.value })}
      />
    ),
  });
  const monthly = monthlyPreview(asset.originalCost, form.months);

  const useFields: V2DrawerFieldItem[] = [
    {
      key: "categoryId",
      label: a("fields.categoryName"),
      required: true,
      error: err("categoryId"),
      render: () => (
        <AssetCategorySelect
          assetClass={asset.assetClass}
          value={form.categoryId}
          onPick={(category) =>
            onChange({
              categoryId: category?.id ?? null,
              ...(category && {
                months: category.defaultMonths,
                expenseAccountId:
                  category.expenseAccountId ?? form.expenseAccountId,
              }),
            })
          }
        />
      ),
    },
    {
      key: "inUseDate",
      label: a("fields.inUseDate"),
      required: true,
      error: err("inUseDate"),
      render: () => (
        <V2DatePicker
          aria-label={a("fields.inUseDate")}
          value={form.inUseDate}
          onValueChange={(v) => onChange({ inUseDate: v })}
        />
      ),
    },
    {
      key: "months",
      label: a("fields.months"),
      required: true,
      error: err("months"),
      render: () => (
        <V2NumberInput
          aria-label={a("fields.months")}
          min={1}
          max={maxMonthsOf(asset.assetClass)}
          decimals={0}
          value={form.months}
          onValueChange={(v) => onChange({ months: v })}
        />
      ),
    },
    {
      key: "monthly",
      label: a("form.monthlyPreview"),
      render: () => (
        <V2Text as="p" className="py-1.5 tabular-nums">
          {monthly === null ? "—" : assetMoney(monthly)}
        </V2Text>
      ),
    },
  ];

  return (
    <>
      <DrawerSection title={a(full ? "form.useTitle" : "form.infoTitle")}>
        <V2DrawerFieldGrid
          columns={4}
          fields={[
            input("name", {
              required: true,
              error: err("name"),
              className: "sm:col-span-2",
            }),
            ...(full ? useFields : []),
            input("holderName"),
            input("location"),
            input("serialNo"),
            input("note", { className: "sm:col-span-2" }),
          ]}
        />
      </DrawerSection>
      <DrawerSection title={a("allocation.title")}>
        <V2DrawerFieldGrid
          columns={2}
          fields={[
            {
              key: "expenseAccountId",
              label: a("fields.expenseAccount"),
              render: () => (
                <AssetAccountSelect
                  aria-label={a("fields.expenseAccount")}
                  prefixes={EXPENSE_PREFIXES}
                  placeholder={a("form.categoryAccount")}
                  value={form.expenseAccountId}
                  onChange={(v) => onChange({ expenseAccountId: v })}
                />
              ),
            },
          ]}
        />
        <div className="mt-3">
          <AssetAllocationEditor
            rows={form.allocations}
            error={errors.allocations}
            onChange={(allocations) => onChange({ allocations })}
          />
        </div>
      </DrawerSection>
    </>
  );
}
