import { createElement } from "react";
import type { V2FormFieldConfig } from "@/v2/shared/components/molecules/v2-form-grid";
import { V2MoneyInput } from "@/v2/shared/components/molecules/v2-money-input";
import { V2RadioCardLayout } from "@/v2/shared/components/molecules/v2-radio-card-group";
import {
  GARAGE_VOUCHER_METHODS,
  defaultGarageVoucherContent,
  garageVoucherContentsFor,
  isGarageVoucherPayerContent,
} from "../garageCaseVoucherCatalog";
import { garageVoucherContentLabel } from "../garageCaseVoucherContent";
import type {
  GarageCaseVoucherDraft,
  GarageCaseVoucherErrors,
} from "../garageCaseVoucherDraft.helper";

import type { GarageOtherVoucherScope } from "../garageOtherVoucher.rule";

type Translate = (key: string) => string;

/** Nhóm ô của form phiếu, mỗi nhóm là một DrawerSection. */
export enum GarageVoucherSection {
  INFO = "info",
  PARTNER = "partner",
  NOTE = "note",
}

const FIELD_SECTION: Partial<
  Record<keyof GarageCaseVoucherDraft, GarageVoucherSection>
> = {
  payerType: GarageVoucherSection.PARTNER,
  partnerName: GarageVoucherSection.PARTNER,
  note: GarageVoucherSection.NOTE,
};

/** Chia ô theo nhóm (ô không khai báo thuộc Thông tin phiếu), giữ thứ tự trong từng nhóm. */
export function groupGarageVoucherFields(
  fields: V2FormFieldConfig<GarageCaseVoucherDraft>[],
): Record<GarageVoucherSection, V2FormFieldConfig<GarageCaseVoucherDraft>[]> {
  const groups = Object.fromEntries(
    Object.values(GarageVoucherSection).map((s) => [s, []]),
  ) as unknown as Record<
    GarageVoucherSection,
    V2FormFieldConfig<GarageCaseVoucherDraft>[]
  >;
  for (const field of fields) {
    groups[FIELD_SECTION[field.name] ?? GarageVoucherSection.INFO].push(field);
  }
  return groups;
}

/** Khóa các ô do nơi mở quyết định (vd. số tiền, ngày theo dòng sao kê). */
export function lockGarageVoucherFields(
  fields: V2FormFieldConfig<GarageCaseVoucherDraft>[],
  locked: readonly (keyof GarageCaseVoucherDraft)[] = [],
): V2FormFieldConfig<GarageCaseVoucherDraft>[] {
  if (!locked.length) return fields;
  return fields.map((field) =>
    locked.includes(field.name)
      ? {
          ...field,
          disabled: true,
          options: field.options?.map((o) => ({ ...o, disabled: true })),
        }
      : field,
  );
}

export interface GarageVoucherFieldParams {
  t: Translate;
  draft: GarageCaseVoucherDraft;
  errors: GarageCaseVoucherErrors;
  disabled?: boolean;
  lockType?: boolean;
  scope?: GarageOtherVoucherScope;
  /** Ô đối tượng do module gắn vào (gợi ý danh bạ): ẩn ô nhập tên mặc định. */
  hidePartnerName?: boolean;
  /** Khóa đối tượng tới khi có số tiền (modal); drawer thì số tiền có thể tự cộng từ các khoản nợ. */
  amountFirst?: boolean;
  /** Ghép trạng thái sau khi lưu vào gợi ý loại phiếu (form rộng, không có dòng `statusNote`). */
  statusInTypeHint?: boolean;
}

/** Cấu hình ô của form phiếu thu chi garage. */
export function buildGarageVoucherFields({
  t,
  draft,
  errors,
  disabled,
  lockType,
  hidePartnerName,
  statusInTypeHint,
  amountFirst,
  scope,
}: GarageVoucherFieldParams): V2FormFieldConfig<GarageCaseVoucherDraft>[] {
  const tr = (key: string) => t(`v2.garageCaseVouchers.form.${key}`);
  const error = (field: keyof GarageCaseVoucherErrors) =>
    errors[field] ? tr(`error.${errors[field]}`) : undefined;
  const option = (value: string, label: string) => ({
    value,
    label,
    disabled,
  });
  const typeOption = (value: string, label: string) => ({
    value,
    label,
    disabled: disabled || lockType,
  });
  const partnerDisabled = (values: GarageCaseVoucherDraft) =>
    !!disabled || (!!amountFirst && !(Number(values.amount) > 0));
  const contents = garageVoucherContentsFor(draft.voucherType).filter(
    (content) => !scope?.hiddenContents.includes(content),
  );
  // Khách hay bảo hiểm trả đã rõ ở Bên trả và khoản được chọn: form chỉ còn một mục "Thanh toán".
  const payerContent = isGarageVoucherPayerContent(draft.paymentContent)
    ? draft.paymentContent
    : defaultGarageVoucherContent("RECEIPT", draft.payerType);
  const offered = contents.filter(
    (content) =>
      !isGarageVoucherPayerContent(content) || content === payerContent,
  );
  const contentOptions =
    draft.paymentContent && !offered.includes(draft.paymentContent)
      ? [draft.paymentContent, ...offered]
      : offered;

  return [
    {
      name: "voucherType",
      label: tr("type"),
      type: "radio",
      colSpan: 2,
      optionsLayout: V2RadioCardLayout.INLINE,
      // Chỉ còn phiếu chi thì không có gì để chọn.
      visible: () => scope?.canReceive !== false,
      options: [
        typeOption("RECEIPT", t("v2.garageCaseVouchers.type.RECEIPT")),
        typeOption("PAYMENT", t("v2.garageCaseVouchers.type.PAYMENT")),
      ],
      helperText: (values) => {
        if (lockType) return tr("typeLocked");
        const type = values.voucherType === "RECEIPT" ? "receipt" : "payment";
        const hint = tr(`${type}Hint`);
        return statusInTypeHint && !values.expected
          ? `${hint}. ${tr(`${type}Status`)}`
          : hint;
      },
    },
    {
      name: "amount",
      label: tr("amount"),
      type: "number",
      required: true,
      decimals: 0,
      min: 0,
      placeholder: tr("amountPlaceholder"),
      disabled,
      error: error("amount"),
      renderEdit: (props, onChange) =>
        createElement(V2MoneyInput, {
          size: "sm",
          "aria-label": props.label,
          value: typeof props.value === "number" ? props.value : null,
          onValueChange: (val) => onChange(val ?? null),
          onBlur: props.onBlur,
          placeholder: props.placeholder,
          disabled: props.disabled,
          className: props.className,
        }),
    },
    {
      name: "transDate",
      label: tr("transDate"),
      type: "date",
      required: true,
      disabled,
      helperText: (values) =>
        values.expected ? tr("expectedDateHint") : undefined,
      error: error("transDate"),
    },
    {
      name: "payerType",
      label: tr("payer"),
      type: "select",
      disabled: partnerDisabled,
      options: [
        option("KH", t("v2.garageCaseVouchers.payer.KH")),
        option("BH", t("v2.garageCaseVouchers.payer.BH")),
      ],
      visible: (values) => values.voucherType === "RECEIPT",
    },
    {
      name: "paymentMethod",
      label: tr("method"),
      type: "select",
      required: true,
      disabled,
      // Nhãn là giá trị lưu ở API (tiếng Việt), hiện nguyên như V1.
      options: GARAGE_VOUCHER_METHODS.map((method) => option(method, method)),
    },
    {
      name: "partnerName",
      label: tr("partnerName"),
      placeholder: tr("partnerNamePlaceholder"),
      disabled: partnerDisabled,
      error: error("partnerName"),
      visible: () => !hidePartnerName,
    },
    {
      name: "paymentContent",
      label: tr("paymentContent"),
      type: "select",
      required: true,
      placeholder: tr("paymentContentPlaceholder"),
      disabled,
      error: error("paymentContent"),
      options: contentOptions.map((content) =>
        option(
          content,
          isGarageVoucherPayerContent(content)
            ? tr("contentLabel.payment")
            : garageVoucherContentLabel(t, content),
        ),
      ),
    },
    {
      name: "note",
      label: tr("note"),
      type: "textarea",
      colSpan: 2,
      rows: 2,
      placeholder: tr("notePlaceholder"),
      disabled,
      error: error("note"),
    },
  ];
}
