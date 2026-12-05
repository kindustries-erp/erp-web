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
import {
  garageVoucherFullClass,
  garageVoucherGridClass,
  garageVoucherHalfClass,
  layoutGarageVoucherFields,
  type GarageVoucherColumns,
} from "./GarageCaseVoucherForm.layout";
import {
  GarageVoucherExpectedToggle,
  withGarageVoucherTypeAddon,
} from "./GarageCaseVoucherForm.typeRow";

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
  /** Ô chọn phiếu dịch vụ do module gắn vào (cần gọi API), hiện đầu nhóm "Đối tượng và xe". */
  caseSlot?: React.ReactNode;
  /** Ô đối tượng có gợi ý danh bạ (module gắn vào); thay ô nhập tên mặc định. */
  partnerSlot?: React.ReactNode;
  /** Nhóm Đính kèm (module gắn vào); không truyền thì không hiện nhóm. */
  attachmentSlot?: React.ReactNode;
  /** Số cột lưới: 2 (mặc định, modal) hoặc 4 (drawer). */
  columns?: GarageVoucherColumns;
  /** Cho tạo phiếu dự thu/dự chi (công tắc "Phiếu dự kiến"). */
  allowExpected?: boolean;
}

/**
 * Form phiếu thu chi garage V2: tạo trong phiếu dịch vụ (điền sẵn), hoặc tạo/sửa ngoài phiếu DV.
 * Chia nhóm: Thông tin phiếu (kèm hình thức), Đối tượng và xe (kèm phiếu DV), Đính kèm, Ghi chú.
 * Chuyển khoản & QR do module đặt ở chỗ khác (drawer: tab riêng).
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
  attachmentSlot,
  allowExpected,
  columns = 2,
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

  const expectedToggle = allowExpected && (
    <GarageVoucherExpectedToggle
      t={t}
      checked={!!draft.expected}
      onCheckedChange={(checked) => handleChange("expected", checked)}
      disabled={disabled}
    />
  );
  const groups = groupGarageVoucherFields(
    layoutGarageVoucherFields(
      withGarageVoucherTypeAddon(fields, expectedToggle),
      columns,
    ),
  );
  const gridClass = garageVoucherGridClass(columns);

  // `contents`: ô của nhóm nằm thẳng trong lưới cha, chung hàng với slot.
  // Bên trả đứng trước ô đối tượng (slot của module hoặc ô tên mặc định).
  const isPayer = (f: { name: string }) => f.name === "payerType";
  const grid = (
    section: Section,
    inline = false,
    pick: (f: { name: string }) => boolean = () => true,
  ) => (
    <V2FormGrid<GarageCaseVoucherDraft>
      fields={groups[section].filter(pick)}
      values={draft}
      onChange={handleChange}
      gridClassName={inline ? "contents" : gridClass}
    />
  );
  const section = (key: string, children: React.ReactNode) => (
    <DrawerSection title={tr(`section.${key}`)} collapsible>
      <div data-testid={`garage-voucher-section-${key}`}>{children}</div>
    </DrawerSection>
  );

  return (
    <>
      {section(Section.INFO, grid(Section.INFO))}
      {section(
        Section.PARTNER,
        <div className={gridClass}>
          {caseSlot && (
            <div
              data-testid="garage-voucher-case"
              className={garageVoucherFullClass(columns)}
            >
              {caseSlot}
            </div>
          )}
          {grid(Section.PARTNER, true, isPayer)}
          {partnerSlot && (
            <div className={garageVoucherHalfClass(columns)}>{partnerSlot}</div>
          )}
          {grid(Section.PARTNER, true, (f) => !isPayer(f))}
        </div>,
      )}
      {attachmentSlot && section("attachments", attachmentSlot)}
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
