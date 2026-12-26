import type * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2FormGrid } from "@/v2/shared/components/molecules/v2-form-grid";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseVoucherDraft } from "../garageCaseVoucherDraft.helper";
import { applyGarageVoucherFieldChange } from "./GarageCaseVoucherForm.change";
import {
  buildGarageVoucherFields,
  GarageVoucherSection as Section,
  groupGarageVoucherFields,
  lockGarageVoucherFields,
} from "./GarageCaseVoucherForm.fields";
import {
  garageVoucherExtrasClass,
  garageVoucherFullClass,
  garageVoucherGridClass,
  garageVoucherHalfClass,
  garageVoucherSectionClass,
  layoutGarageVoucherFields,
} from "./GarageCaseVoucherForm.layout";
import {
  garageVoucherSectionLabelKey,
  GarageVoucherNavKey,
} from "./GarageCaseVoucherForm.nav";
import {
  GarageVoucherAmountHint,
  GarageVoucherFormSection,
  GarageVoucherGatedSlot,
} from "./GarageCaseVoucherForm.parts";
import type { GarageCaseVoucherFormProps } from "./GarageCaseVoucherForm.type";
import {
  GarageVoucherExpectedToggle,
  withGarageVoucherTypeAddon,
} from "./GarageCaseVoucherForm.typeRow";

/**
 * Form phiếu thu chi garage V2: tạo trong phiếu dịch vụ (điền sẵn), hoặc tạo/sửa ngoài phiếu DV.
 * Chia nhóm: Thông tin phiếu (kèm hình thức), Đối tượng và xe (kèm phiếu DV), Đính kèm (slot), Ghi chú,
 * Chuyển khoản & QR (slot, để cuối vì dài nhất). Mỗi nhóm có `sectionKey` (xem `garageVoucherNavKeys`) cho thanh mục lục.
 */
export function GarageCaseVoucherForm({
  context,
  draft,
  onChange,
  errors = {},
  submitError,
  disabled,
  lockType,
  lockedFields,
  showLicensePlate,
  caseSlot,
  partnerSlot,
  transferSlot,
  attachmentSlot,
  allowExpected,
  columns = 2,
  partnerPlacement = "partner",
}: GarageCaseVoucherFormProps) {
  const { t } = useV2Translation();
  const tr = (key: string) => t(`v2.garageCaseVouchers.form.${key}`);
  const fields = lockGarageVoucherFields(
    buildGarageVoucherFields({
      t,
      draft,
      errors,
      disabled,
      lockType,
      showLicensePlate,
      hidePartnerName: !!partnerSlot,
      statusInTypeHint: columns === 4,
    }),
    lockedFields,
  );
  const handleChange = (name: keyof GarageCaseVoucherDraft, value: unknown) => {
    if (disabled || lockedFields?.includes(name)) return;
    const next = applyGarageVoucherFieldChange(
      draft,
      name,
      value,
      context,
      lockType,
    );
    if (next) onChange(next);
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
      withGarageVoucherTypeAddon(fields, expectedToggle, columns === 4),
      columns,
    ),
  );
  const gridClass = garageVoucherGridClass(columns);
  // Chưa nhập số tiền thì khóa phần đối tượng và phiếu DV (slot do module truyền vào).
  const amountMissing = !disabled && !(Number(draft.amount) > 0);

  // `contents`: ô của nhóm nằm thẳng trong lưới cha, chung hàng với slot.
  // Bên trả đứng trước ô đối tượng (slot của module hoặc ô tên mặc định).
  const isPayer = (f: { name: string }) => f.name === "payerType";
  const isCounterparty = (f: { name: string }) =>
    isPayer(f) || f.name === "partnerName";
  const inTransfer = partnerPlacement === "transfer" && !!transferSlot;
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
  const placement = inTransfer ? "transfer" : "partner";
  const section = (key: string, children: React.ReactNode) => (
    <GarageVoucherFormSection
      sectionKey={key}
      className={garageVoucherSectionClass(columns)}
      title={tr(
        `section.${garageVoucherSectionLabelKey(key as GarageVoucherNavKey, placement)}`,
      )}
    >
      {children}
    </GarageVoucherFormSection>
  );
  // Bên trả + Đối tượng: ở nhóm "Đối tượng và xe" (mặc định) hoặc đầu nhóm chuyển khoản.
  const counterparty = (
    <>
      {grid(Section.PARTNER, true, isPayer)}
      {partnerSlot && (
        <GarageVoucherGatedSlot
          locked={amountMissing}
          className={garageVoucherHalfClass(columns)}
        >
          {partnerSlot}
        </GarageVoucherGatedSlot>
      )}
    </>
  );
  const amountHint = amountMissing && (
    <GarageVoucherAmountHint
      text={tr("amountFirstHint")}
      className={garageVoucherFullClass(columns)}
    />
  );

  return (
    <>
      {submitError && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
        >
          {submitError}
        </div>
      )}
      {section(Section.INFO, grid(Section.INFO))}
      {section(
        Section.PARTNER,
        <div className={gridClass}>
          {amountHint}
          {!inTransfer && counterparty}
          {grid(Section.PARTNER, true, (f) =>
            inTransfer ? !isCounterparty(f) : !isPayer(f),
          )}
          {caseSlot && (
            <GarageVoucherGatedSlot
              locked={amountMissing}
              className={garageVoucherFullClass(columns)}
              testId="garage-voucher-case"
            >
              {caseSlot}
            </GarageVoucherGatedSlot>
          )}
        </div>,
      )}
      <div className={garageVoucherExtrasClass(attachmentSlot ? columns : 2)}>
        {attachmentSlot &&
          section(GarageVoucherNavKey.ATTACHMENTS, attachmentSlot)}
        {section(
          Section.NOTE,
          <>
            {grid(Section.NOTE)}
            {columns !== 4 && (
              <V2Text variant="caption" color="muted">
                {tr("statusNote")}
              </V2Text>
            )}
          </>,
        )}
      </div>
      {transferSlot &&
        section(
          GarageVoucherNavKey.TRANSFER,
          inTransfer ? (
            <div className="flex flex-col gap-3">
              <div
                className={gridClass}
                data-testid="garage-voucher-counterparty"
              >
                {counterparty}
                {grid(Section.PARTNER, true, (f) => f.name === "partnerName")}
              </div>
              {transferSlot}
            </div>
          ) : (
            transferSlot
          ),
        )}
    </>
  );
}
