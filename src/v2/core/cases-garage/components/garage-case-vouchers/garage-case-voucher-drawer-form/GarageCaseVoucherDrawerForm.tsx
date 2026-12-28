import * as React from "react";
import {
  CASHFLOW_FORM_SIDE_GRID,
  CashflowFormSection,
  CashflowFormSectionBox,
  CashflowVoucherFormLayout,
} from "@/v2/core/cashflow-vouchers";
import { V2FormGrid } from "@/v2/shared/components/molecules/v2-form-grid";
import type { GarageCaseVoucherDraft } from "../garageCaseVoucherDraft.helper";
import { useGarageVoucherFormFields } from "../garage-case-voucher-form/GarageCaseVoucherForm.hook";
import { GarageVoucherSubmitError } from "../garage-case-voucher-form/GarageCaseVoucherForm.parts";
import type { GarageVoucherFormBaseProps } from "../garage-case-voucher-form/GarageCaseVoucherForm.type";
import {
  GarageVoucherExpectedToggle,
  withGarageVoucherTypeAddon,
} from "./GarageCaseVoucherDrawerForm.typeRow";

const TEST_ID = "garage-voucher-section";
/** Bốn ô chính, cùng thứ tự với form sao kê, sổ quỹ. */
const MAIN: readonly (keyof GarageCaseVoucherDraft)[] = [
  "amount",
  "transDate",
  "paymentMethod",
  "paymentContent",
];

export interface GarageCaseVoucherDrawerFormProps extends GarageVoucherFormBaseProps {
  submitError?: string | null;
  /** Cho tạo phiếu dự thu/dự chi (công tắc "Phiếu dự kiến"). */
  allowExpected?: boolean;
  /** Câu giải thích dưới ô Số tiền (đã gõ hay tự cộng từ các khoản). */
  amountHint?: string;
  /** Hàng dưới bốn ô chính (ô Sao kê). */
  statementSlot?: React.ReactNode;
  /** Phiếu dịch vụ và các khoản phải thu, phải trả. */
  caseSlot: React.ReactNode;
  attachmentSlot: React.ReactNode;
}

export interface GarageVoucherPartySectionProps extends GarageVoucherFormBaseProps {
  /** Ô đối tượng có gợi ý danh bạ. */
  partnerSlot: React.ReactNode;
  /** Tài khoản, nội dung chuyển khoản và mã QR. */
  transferSlot: React.ReactNode;
}

function FieldGroup({
  form,
  names,
  fields,
  onChange,
  compactLabel,
}: {
  form: GarageVoucherFormBaseProps;
  names: readonly (keyof GarageCaseVoucherDraft)[];
  fields: ReturnType<typeof useGarageVoucherFormFields>["fields"];
  onChange: ReturnType<typeof useGarageVoucherFormFields>["handleChange"];
  /** Tiêu đề nhóm hoặc chính lựa chọn đã nói rõ: nhãn chỉ còn cho trình đọc màn hình. */
  compactLabel?: boolean;
}) {
  return (
    <V2FormGrid<GarageCaseVoucherDraft>
      fields={names.flatMap((name) =>
        fields
          .filter((field) => field.name === name)
          .map((field) => ({
            ...field,
            colSpan: undefined,
            hideLabel: compactLabel,
          })),
      )}
      values={form.draft}
      onChange={onChange}
      gridClassName="contents"
    />
  );
}

/** Cột trái của drawer tạo/sửa phiếu thu chi garage, theo bố cục chung của form dòng tiền. */
export function GarageCaseVoucherDrawerForm({
  submitError,
  allowExpected,
  amountHint,
  statementSlot,
  caseSlot,
  attachmentSlot,
  ...form
}: GarageCaseVoucherDrawerFormProps) {
  const { t, tr, fields, handleChange } = useGarageVoucherFormFields(form, {
    statusInTypeHint: true,
  });
  const group = { form, fields, onChange: handleChange };
  const typed = withGarageVoucherTypeAddon(
    fields,
    allowExpected && (
      <GarageVoucherExpectedToggle
        t={t}
        checked={!!form.draft.expected}
        onCheckedChange={(checked) => handleChange("expected", checked)}
        disabled={form.disabled}
      />
    ),
  );
  return (
    <>
      <GarageVoucherSubmitError message={submitError} />
      <CashflowVoucherFormLayout
        testIdPrefix={TEST_ID}
        titles={{
          info: tr("section.info"),
          own: tr("section.vehicle"),
          attachments: tr("section.attachments"),
          note: tr("section.note"),
        }}
        type={
          <FieldGroup
            {...group}
            fields={typed}
            names={["voucherType"]}
            compactLabel
          />
        }
        main={
          <FieldGroup
            {...group}
            fields={
              amountHint
                ? fields.map((f) =>
                    f.name === "amount" ? { ...f, helperText: amountHint } : f,
                  )
                : fields
            }
            names={MAIN}
          />
        }
        mainExtra={statementSlot}
        own={<div data-testid="garage-voucher-case">{caseSlot}</div>}
        attachments={attachmentSlot}
        note={<FieldGroup {...group} names={["note"]} compactLabel />}
      />
    </>
  );
}

/** Cột phải: bên trả, đối tượng, tài khoản và mã QR. */
export function GarageVoucherPartySection({
  partnerSlot,
  transferSlot,
  ...form
}: GarageVoucherPartySectionProps) {
  const { tr, fields, handleChange } = useGarageVoucherFormFields(form, {
    hidePartnerName: true,
  });
  return (
    <CashflowFormSectionBox
      section={CashflowFormSection.PARTY}
      title={tr("section.partnerTransfer")}
      testIdPrefix={TEST_ID}
    >
      <div className="flex flex-col gap-3">
        <div
          className={CASHFLOW_FORM_SIDE_GRID}
          data-testid="garage-voucher-counterparty"
        >
          <FieldGroup
            form={form}
            fields={fields}
            onChange={handleChange}
            names={["payerType"]}
          />
          {partnerSlot}
        </div>
        {transferSlot}
      </div>
    </CashflowFormSectionBox>
  );
}
