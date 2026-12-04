import type * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2FormGrid } from "@/v2/shared/components/molecules/v2-form-grid";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  switchGarageVoucherPayer,
  switchGarageVoucherType,
  type GarageCaseVoucherContext,
  type GarageCaseVoucherDraft,
  type GarageCaseVoucherErrors,
  type GarageVoucherPayer,
  type GarageVoucherType,
} from "../garageCaseVoucherDraft.helper";
import { buildGarageVoucherFields } from "./GarageCaseVoucherForm.fields";

export interface GarageCaseVoucherFormProps {
  context: GarageCaseVoucherContext;
  draft: GarageCaseVoucherDraft;
  onChange: (draft: GarageCaseVoucherDraft) => void;
  errors?: GarageCaseVoucherErrors;
  /** Lỗi API trả về khi lưu (luật nhập phiếu do API kiểm). */
  submitError?: string | null;
  disabled?: boolean;
  /** Sửa phiếu: không đổi được Thu/Chi. */
  lockType?: boolean;
  /** Lập phiếu ngoài phiếu dịch vụ: hiện ô biển số. */
  showLicensePlate?: boolean;
  /** Ô chọn phiếu dịch vụ do module gắn vào (cần gọi API), hiện đầu form. */
  caseSlot?: React.ReactNode;
}

/** Form phiếu thu chi garage V2: tạo trong phiếu dịch vụ (điền sẵn), hoặc tạo/sửa ngoài phiếu DV. */
export function GarageCaseVoucherForm({
  context,
  draft,
  onChange,
  errors = {},
  submitError,
  disabled,
  lockType,
  showLicensePlate,
  caseSlot,
}: GarageCaseVoucherFormProps) {
  const { t } = useV2Translation();
  const tr = (key: string) => t(`v2.garageCaseVouchers.form.${key}`);
  const fields = buildGarageVoucherFields({
    t,
    draft,
    errors,
    disabled,
    lockType,
    showLicensePlate,
  });

  const handleChange = (name: keyof GarageCaseVoucherDraft, value: unknown) => {
    if (disabled) return;
    if (name === "voucherType") {
      if (lockType) return;
      onChange(
        switchGarageVoucherType(draft, value as GarageVoucherType, context),
      );
      return;
    }
    if (name === "payerType") {
      onChange(switchGarageVoucherPayer(draft, value as GarageVoucherPayer));
      return;
    }
    onChange({ ...draft, [name]: value });
  };

  return (
    <>
      {caseSlot}
      <V2FormGrid<GarageCaseVoucherDraft>
        fields={fields}
        values={draft}
        onChange={handleChange}
      />
      <V2Text variant="caption" color="muted">
        {tr("statusNote")}
      </V2Text>
      {submitError && (
        <V2Text variant="caption" color="destructive" role="alert">
          {submitError}
        </V2Text>
      )}
    </>
  );
}
