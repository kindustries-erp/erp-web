import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import {
  V2FormGrid,
  type V2FormFieldConfig,
} from "@/v2/shared/components/molecules/v2-form-grid";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  GARAGE_VOUCHER_METHODS,
  garageVoucherContentsFor,
} from "../garageCaseVoucherCatalog";
import {
  switchGarageVoucherPayer,
  switchGarageVoucherType,
  type GarageCaseVoucherContext,
  type GarageCaseVoucherDraft,
  type GarageCaseVoucherErrors,
  type GarageVoucherPayer,
  type GarageVoucherType,
} from "../garageCaseVoucherDraft.helper";

export interface GarageCaseVoucherFormProps {
  context: GarageCaseVoucherContext;
  draft: GarageCaseVoucherDraft;
  onChange: (draft: GarageCaseVoucherDraft) => void;
  errors?: GarageCaseVoucherErrors;
  /** Lỗi API trả về khi lưu (luật nhập phiếu do API kiểm). */
  submitError?: string | null;
  disabled?: boolean;
}

/** Form tạo phiếu thu chi garage V2 cho một phiếu dịch vụ; điền sẵn từ phiếu. */
export function GarageCaseVoucherForm({
  context,
  draft,
  onChange,
  errors = {},
  submitError,
  disabled,
}: GarageCaseVoucherFormProps) {
  const { t } = useV2Translation();
  const tr = (key: string) => t(`v2.garageCaseVouchers.form.${key}`);
  const error = (field: keyof GarageCaseVoucherErrors) =>
    errors[field] ? tr(`error.${errors[field]}`) : undefined;
  const option = (value: string, label: string) => ({
    value,
    label,
    disabled,
  });

  const fields: V2FormFieldConfig<GarageCaseVoucherDraft>[] = [
    {
      name: "voucherType",
      label: tr("type"),
      type: "radio",
      colSpan: 2,
      options: [
        option("RECEIPT", t("v2.garageCaseVouchers.type.RECEIPT")),
        option("PAYMENT", t("v2.garageCaseVouchers.type.PAYMENT")),
      ],
      helperText: (values) =>
        tr(values.voucherType === "RECEIPT" ? "receiptHint" : "paymentHint"),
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
      options: garageVoucherContentsFor(draft.voucherType).map((content) =>
        option(content, content),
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

  const handleChange = (name: keyof GarageCaseVoucherDraft, value: unknown) => {
    if (disabled) return;
    if (name === "voucherType") {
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
