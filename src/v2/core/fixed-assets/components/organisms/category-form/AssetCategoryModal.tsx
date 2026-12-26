import * as React from "react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Modal } from "@/v2/shared/components/molecules/v2-modal";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { maxMonthsOf } from "../../../domain/fixedAssets.rules";
import type { AssetCategory } from "../../../domain/fixedAssets.types";
import { useAssetText } from "../../../hooks/useAssetText";
import { AssetCategoryFields, type CategoryForm } from "./AssetCategoryFields";

/** Ngưỡng phân biệt tài sản cố định và công cụ dụng cụ, chỉ dùng để cảnh báo. */
const DEFAULT_THRESHOLD = 30_000_000;

const EMPTY: CategoryForm = {
  code: "",
  name: "",
  assetClass: "FIXED_ASSET",
  defaultMonths: 60,
  thresholdAmount: DEFAULT_THRESHOLD,
  accumulatedAccountId: null,
  expenseAccountId: null,
  note: null,
  isActive: true,
};

const toForm = (row: AssetCategory): CategoryForm => ({
  code: row.code,
  name: row.name,
  assetClass: row.assetClass,
  defaultMonths: row.defaultMonths,
  thresholdAmount: row.thresholdAmount,
  accumulatedAccountId: row.accumulatedAccountId,
  expenseAccountId: row.expenseAccountId,
  note: row.note,
  isActive: row.isActive,
});

export interface AssetCategoryModalProps {
  open: boolean;
  /** `null` là thêm nhóm mới */
  row: AssetCategory | null;
  saving: boolean;
  onClose: () => void;
  onSubmit: (form: CategoryForm) => void;
}

/** Thêm, sửa nhóm tài sản: loại, số tháng mặc định và tài khoản. */
export function AssetCategoryModal({
  open,
  row,
  saving,
  onClose,
  onSubmit,
}: AssetCategoryModalProps) {
  const a = useAssetText();
  const { t } = useV2Translation();
  const [form, setForm] = React.useState<CategoryForm>(EMPTY);
  const [touched, setTouched] = React.useState(false);
  React.useEffect(() => {
    if (!open) return;
    setForm(row ? toForm(row) : EMPTY);
    setTouched(false);
  }, [open, row]);

  const set = (patch: Partial<CategoryForm>) =>
    setForm((prev) => ({ ...prev, ...patch }));
  const max = maxMonthsOf(form.assetClass);
  const monthsOk = form.defaultMonths >= 1 && form.defaultMonths <= max;
  const submit = () => {
    setTouched(true);
    if (form.code.trim() && form.name.trim() && monthsOk)
      onSubmit({ ...form, code: form.code.trim(), name: form.name.trim() });
  };

  return (
    <V2Modal
      open={open}
      onOpenChange={(next) => !next && onClose()}
      title={a(row ? "category.edit" : "category.create")}
      size="lg"
      footer={
        <div className="flex justify-end gap-2">
          <V2Button size="sm" variant="outline" onClick={onClose}>
            {t("v2.common.cancel", "Hủy")}
          </V2Button>
          <V2Button size="sm" isLoading={saving} onClick={submit}>
            {t("v2.common.save", "Lưu")}
          </V2Button>
        </div>
      }
    >
      <AssetCategoryFields
        form={form}
        touched={touched}
        existing={Boolean(row)}
        onChange={set}
      />
    </V2Modal>
  );
}
