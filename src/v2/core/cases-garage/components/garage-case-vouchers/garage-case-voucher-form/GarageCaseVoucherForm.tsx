import type * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { V2FormGrid } from "@/v2/shared/components/molecules/v2-form-grid";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  switchGarageVoucherPayer,
  switchGarageVoucherType,
  type GarageCaseVoucherDraft,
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
} from "./GarageCaseVoucherForm.layout";
import { GarageVoucherNavKey } from "./GarageCaseVoucherForm.nav";
import type { GarageCaseVoucherFormProps } from "./GarageCaseVoucherForm.type";
import {
  GarageVoucherExpectedToggle,
  withGarageVoucherTypeAddon,
} from "./GarageCaseVoucherForm.typeRow";

/**
 * Form phiếu thu chi garage V2: tạo trong phiếu dịch vụ (điền sẵn), hoặc tạo/sửa ngoài phiếu DV.
 * Chia nhóm: Thông tin phiếu (kèm hình thức), Đối tượng và xe (kèm phiếu DV), Chuyển khoản & QR (slot),
 * Đính kèm (slot), Ghi chú. Mỗi nhóm có `sectionKey` (xem `garageVoucherNavKeys`) cho thanh mục lục.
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
  transferSlot,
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
    <DrawerSection title={tr(`section.${key}`)} collapsible sectionKey={key}>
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
      {transferSlot && section(GarageVoucherNavKey.TRANSFER, transferSlot)}
      {attachmentSlot &&
        section(GarageVoucherNavKey.ATTACHMENTS, attachmentSlot)}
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
