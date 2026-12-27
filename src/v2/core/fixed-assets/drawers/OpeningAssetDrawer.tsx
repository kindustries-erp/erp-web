import * as React from "react";
import { V2Input } from "@/v2/shared/components/atoms/v2-input";
import { V2NumberInput } from "@/v2/shared/components/atoms/v2-number-input";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { V2DatePicker } from "@/v2/shared/components/molecules/v2-date-picker";
import {
  V2DrawerFieldGrid,
  type V2DrawerFieldItem,
} from "@/v2/shared/components/molecules/v2-drawer-field-grid";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { V2MoneyInput } from "@/v2/shared/components/molecules/v2-money-input";
import { V2StandardDrawer } from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { fixedAssetsApi } from "../api/fixedAssetsApi";
import { useAssetAction } from "../api/fixedAssetsQueries";
import {
  AssetBranchSelect,
  AssetCategorySelect,
} from "../components/molecules/asset-selects";
import {
  emptyOpeningForm,
  OPENING_DATE,
  toOpeningPayload,
  validateOpening,
  type AssetFormErrors,
  type OpeningField,
  type OpeningForm,
} from "../domain/fixedAssets.rules";
import type { AssetClass } from "../domain/fixedAssets.types";
import { useAssetText } from "../hooks/useAssetText";

type NumberField =
  | "originalCost"
  | "months"
  | "openingMonths"
  | "openingAccumulated";

/** Nhập một tài sản có trước 01/01/2027: giá gốc, đã trích tới 31/12/2026. */
export function OpeningAssetDrawer({
  branchId,
  onClose,
}: {
  /** Chi nhánh trang đang khóa: điền sẵn */
  branchId?: string | null;
  onClose: () => void;
}) {
  const a = useAssetText();
  const { t } = useV2Translation();
  const [form, setForm] = React.useState<OpeningForm>(() =>
    emptyOpeningForm(branchId ?? null),
  );
  const [assetClass, setAssetClass] = React.useState<AssetClass>();
  const [errors, setErrors] = React.useState<AssetFormErrors<OpeningField>>({});
  const save = useAssetAction(
    () => fixedAssetsApi.createOpening(toOpeningPayload(form)),
    "openingCreated",
    onClose,
  );
  const set = (patch: Partial<OpeningForm>) =>
    setForm((prev) => ({ ...prev, ...patch }));
  const submit = () => {
    const found = validateOpening(form, assetClass);
    setErrors(found);
    if (!Object.keys(found).length) save.mutate(undefined);
  };
  const base = (key: OpeningField, required = false) => ({
    key,
    label: a(`fields.${LABELS[key] ?? key}`),
    required,
    error: errors[key] ? a(`errors.${errors[key]}`) : undefined,
  });
  const text = (
    key: "name" | "assetCode" | "holderName" | "location",
    required = false,
  ): V2DrawerFieldItem => ({
    ...base(key, required),
    render: () => (
      <V2Input
        aria-label={a(`fields.${key}`)}
        placeholder={key === "assetCode" ? a("opening.autoCode") : undefined}
        value={form[key]}
        onChange={(e) => set({ [key]: e.target.value })}
      />
    ),
  });
  const number = (key: NumberField, money = false): V2DrawerFieldItem => ({
    ...base(key, true),
    render: () => {
      const props = {
        "aria-label": a(`fields.${key}`),
        value: form[key],
        onValueChange: (v: number | null) => set({ [key]: v }),
      };
      return money ? (
        <V2MoneyInput {...props} />
      ) : (
        <V2NumberInput min={0} decimals={0} {...props} />
      );
    },
  });

  return (
    <V2StandardDrawer
      id="fixed-asset-opening"
      open
      mode="edit"
      onClose={onClose}
      confirmOnClose={Boolean(form.name || form.originalCost)}
      title={a("opening.title")}
      subtitle={a("opening.subtitle")}
      layout="1-column"
      size="lg"
      actions={[
        {
          label: t("v2.common.cancel", "Hủy"),
          variant: "outline",
          onClick: onClose,
        },
        {
          label: t("v2.common.save", "Lưu"),
          primary: true,
          loading: save.isPending,
          disabled: save.isPending,
          onClick: submit,
        },
      ]}
    >
      <DrawerSection title={a("view.info")}>
        <V2DrawerFieldGrid
          columns={4}
          fields={[
            { ...text("name", true), className: "sm:col-span-2" },
            text("assetCode"),
            {
              ...base("categoryId", true),
              render: () => (
                <AssetCategorySelect
                  value={form.categoryId}
                  onPick={(category) => {
                    setAssetClass(category?.assetClass);
                    set({
                      categoryId: category?.id ?? null,
                      ...(category && { months: category.defaultMonths }),
                    });
                  }}
                />
              ),
            },
            {
              ...base("branchId", true),
              render: () => (
                <AssetBranchSelect
                  value={form.branchId}
                  disabled={Boolean(branchId)}
                  onChange={(v) => set({ branchId: v })}
                />
              ),
            },
            {
              ...base("invoiceFlag", true),
              render: () => (
                <V2Combobox
                  aria-label={a("fields.invoiceFlag")}
                  searchable={false}
                  options={["1", "0"].map((value) => ({
                    value,
                    label: a(`books.${value}`),
                  }))}
                  value={String(form.invoiceFlag)}
                  onValueChange={(v) =>
                    v && set({ invoiceFlag: v === "1" ? 1 : 0 })
                  }
                />
              ),
            },
            text("holderName"),
            text("location"),
          ]}
        />
      </DrawerSection>
      <DrawerSection title={a("opening.figures")}>
        <V2DrawerFieldGrid
          columns={3}
          fields={[
            number("originalCost", true),
            number("openingAccumulated", true),
            {
              ...base("inUseDate", true),
              render: () => (
                <V2DatePicker
                  aria-label={a("fields.inUseDate")}
                  maxDate={OPENING_DATE}
                  value={form.inUseDate}
                  onValueChange={(v) => set({ inUseDate: v })}
                />
              ),
            },
            number("months"),
            number("openingMonths"),
          ]}
        />
      </DrawerSection>
    </V2StandardDrawer>
  );
}

const LABELS: Partial<Record<OpeningField, string>> = {
  categoryId: "categoryName",
  branchId: "branchName",
};
