import type { V2FormFieldConfig } from "@/v2/shared/components/molecules/v2-form-grid";
import {
  GARAGE_VOUCHER_METHODS,
  garageVoucherContentsFor,
} from "../garageCaseVoucherCatalog";
import type {
  GarageCaseVoucherDraft,
  GarageCaseVoucherErrors,
} from "../garageCaseVoucherDraft.helper";

type Translate = (key: string) => string;

export interface GarageVoucherFieldParams {
  t: Translate;
  draft: GarageCaseVoucherDraft;
  errors: GarageCaseVoucherErrors;
  disabled?: boolean;
  lockType?: boolean;
  showLicensePlate?: boolean;
}

/** Cấu hình ô của form phiếu thu chi garage. */
export function buildGarageVoucherFields({
  t,
  draft,
  errors,
  disabled,
  lockType,
  showLicensePlate,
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
  const contents = garageVoucherContentsFor(draft.voucherType);
  const contentOptions =
    draft.paymentContent && !contents.includes(draft.paymentContent)
      ? [draft.paymentContent, ...contents]
      : contents;

  return [
    {
      name: "voucherType",
      label: tr("type"),
      type: "radio",
      colSpan: 2,
      options: [
        typeOption("RECEIPT", t("v2.garageCaseVouchers.type.RECEIPT")),
        typeOption("PAYMENT", t("v2.garageCaseVouchers.type.PAYMENT")),
      ],
      helperText: (values) =>
        lockType
          ? tr("typeLocked")
          : tr(
              values.voucherType === "RECEIPT" ? "receiptHint" : "paymentHint",
            ),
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
    },
    {
      name: "transDate",
      label: tr("transDate"),
      type: "date",
      required: true,
      disabled,
      error: error("transDate"),
    },
    {
      name: "payerType",
      label: tr("payer"),
      type: "radio",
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
      disabled,
      error: error("partnerName"),
    },
    {
      name: "paymentContent",
      label: tr("paymentContent"),
      type: "select",
      required: true,
      placeholder: tr("paymentContentPlaceholder"),
      disabled,
      error: error("paymentContent"),
      options: contentOptions.map((content) => option(content, content)),
    },
    {
      name: "licensePlate",
      label: tr("licensePlate"),
      placeholder: tr("licensePlatePlaceholder"),
      uppercase: true,
      disabled,
      visible: () => !!showLicensePlate,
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
