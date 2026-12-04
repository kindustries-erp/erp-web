import type * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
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
import {
  buildGarageVoucherFields,
  GarageVoucherSection as Section,
  groupGarageVoucherFields,
} from "./GarageCaseVoucherForm.fields";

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
  /** Ô đối tượng có gợi ý danh bạ (module gắn vào); thay ô nhập tên mặc định. */
  partnerSlot?: React.ReactNode;
  /** Nhóm Chuyển khoản & QR (module gắn vào); không truyền thì không hiện nhóm. */
  paymentSlot?: React.ReactNode;
  /** Cho tạo phiếu dự thu/dự chi (công tắc "Phiếu dự kiến"). */
  allowExpected?: boolean;
}

/**
 * Form phiếu thu chi garage V2: tạo trong phiếu dịch vụ (điền sẵn), hoặc tạo/sửa ngoài phiếu DV.
 * Chia nhóm: Phiếu dịch vụ, Thông tin phiếu, Đối tượng, Thanh toán, Chuyển khoản & QR, Ghi chú.
 */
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
  partnerSlot,
  paymentSlot,
  allowExpected,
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
    hidePartnerName: !!partnerSlot,
    allowExpected,
  });
  const groups = groupGarageVoucherFields(fields);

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

  const grid = (section: Section) => (
    <V2FormGrid<GarageCaseVoucherDraft>
      fields={groups[section]}
      values={draft}
      onChange={handleChange}
    />
  );
  const section = (key: string, children: React.ReactNode) => (
    <DrawerSection title={tr(`section.${key}`)} collapsible>
      <div data-testid={`garage-voucher-section-${key}`}>{children}</div>
    </DrawerSection>
  );

  return (
    <>
      {caseSlot && section("case", caseSlot)}
      {section(Section.INFO, grid(Section.INFO))}
      {section(
        Section.PARTNER,
        <>
          {partnerSlot}
          {grid(Section.PARTNER)}
        </>,
      )}
      {section(Section.PAYMENT, grid(Section.PAYMENT))}
      {paymentSlot && section("transfer", paymentSlot)}
      {section(
        Section.NOTE,
        <>
          {grid(Section.NOTE)}
          <V2Text variant="caption" color="muted">
            {tr("statusNote")}
          </V2Text>
        </>,
      )}
      {submitError && (
        <V2Text variant="caption" color="destructive" role="alert">
          {submitError}
        </V2Text>
      )}
    </>
  );
}
