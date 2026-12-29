import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2FormGrid } from "@/v2/shared/components/molecules/v2-form-grid";
import type { GarageCaseVoucherDraft } from "../garageCaseVoucherDraft.helper";
import {
  GarageVoucherSection as Section,
  groupGarageVoucherFields,
} from "./GarageCaseVoucherForm.fields";
import { useGarageVoucherFormFields } from "./GarageCaseVoucherForm.hook";
import {
  GarageVoucherAmountHint,
  GarageVoucherFormSection,
  GarageVoucherGatedSlot,
  GarageVoucherSubmitError,
} from "./GarageCaseVoucherForm.parts";
import type { GarageCaseVoucherFormProps } from "./GarageCaseVoucherForm.type";

const GRID = "grid grid-cols-1 gap-4 md:grid-cols-2";

/**
 * Form phiếu thu chi trong modal của phiếu dịch vụ (điền sẵn): Thông tin phiếu, Đối tượng, Ghi chú.
 * Form ngoài phiếu dịch vụ là `GarageCaseVoucherDrawerForm`.
 */
export function GarageCaseVoucherForm({
  submitError,
  partnerSlot,
  ...form
}: GarageCaseVoucherFormProps) {
  const { draft, disabled } = form;
  const { tr, fields, handleChange } = useGarageVoucherFormFields(form, {
    hidePartnerName: !!partnerSlot,
    amountFirst: true,
  });
  const groups = groupGarageVoucherFields(fields);
  // Chưa nhập số tiền thì khóa phần đối tượng.
  const amountMissing = !disabled && !(Number(draft.amount) > 0);
  // `contents`: ô của nhóm nằm thẳng trong lưới cha, chung hàng với slot.
  const grid = (section: Section, className = GRID, payer?: boolean) => (
    <V2FormGrid<GarageCaseVoucherDraft>
      fields={
        payer === undefined
          ? groups[section]
          : groups[section].filter((f) => (f.name === "payerType") === payer)
      }
      values={draft}
      onChange={handleChange}
      gridClassName={className}
    />
  );
  const section = (key: Section, children: React.ReactNode) => (
    <GarageVoucherFormSection sectionKey={key} title={tr(`section.${key}`)}>
      {children}
    </GarageVoucherFormSection>
  );

  return (
    <>
      <GarageVoucherSubmitError message={submitError} />
      {form.scope && !form.scope.canReceive && (
        <V2Text variant="body-sm" color="muted">
          {tr("otherHint")}
        </V2Text>
      )}
      {section(Section.INFO, grid(Section.INFO))}
      {section(
        Section.PARTNER,
        <div className={GRID}>
          {amountMissing && (
            <GarageVoucherAmountHint
              text={tr("amountFirstHint")}
              className="md:col-span-2"
            />
          )}
          {grid(Section.PARTNER, "contents", true)}
          {partnerSlot && (
            <GarageVoucherGatedSlot locked={amountMissing} className="">
              {partnerSlot}
            </GarageVoucherGatedSlot>
          )}
          {grid(Section.PARTNER, "contents", false)}
        </div>,
      )}
      {section(
        Section.NOTE,
        <>
          {grid(Section.NOTE)}
          <V2Text variant="caption" color="muted">
            {tr("statusNote")}
          </V2Text>
        </>,
      )}
    </>
  );
}
