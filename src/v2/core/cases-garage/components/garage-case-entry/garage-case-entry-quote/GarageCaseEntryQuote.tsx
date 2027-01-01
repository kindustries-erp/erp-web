import {
  V2DrawerFieldGrid,
  V2Switch,
  V2Text,
  type V2DrawerFieldItem,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseDetail } from "../../../cases";
import {
  applyGarageCaseQuoteChange,
  createGarageCaseQuoteDraft,
  GARAGE_CASE_QUOTE_FIELDS,
  garageCaseQuoteRateBase,
  garageCaseQuoteViewText,
  type GarageCaseQuoteDraft,
  type GarageCaseQuoteField,
  type GarageCaseQuoteKey,
} from "../garageCaseEntryQuote.helper";
import {
  garageCaseInternalLimit,
  isGarageCaseInternalOverLimit,
} from "../garageCaseInternalPayment.helper";
import { formatQuoteNumber } from "../../garage-case-quote";
import "../garageCaseEntry.locale";
import { GarageCaseEntryQuoteDiscount } from "./GarageCaseEntryQuoteDiscount";
import { GarageCaseEntryQuoteInput } from "./GarageCaseEntryQuoteInput";
import { GarageCaseEntryQuoteRateInput } from "./GarageCaseEntryQuoteRateInput";

/** Các field bảo hiểm đã tách sang section/bảng trên (giữ `assessorName` và `insurerCommissionAmount` ở Thông tin báo giá). */
export const GARAGE_CASE_INSURANCE_QUOTE_KEYS: ReadonlySet<GarageCaseQuoteKey> =
  new Set([
    "isInsuranceVehicle",
    "insurerName",
    "insurerReceivableAmount",
    "deductibleAmount",
    "penaltyAmount",
  ]);

export interface GarageCaseEntryQuoteProps {
  record: GarageCaseDetail;
  /** Có bản nháp là đang sửa; bỏ trống là chỉ xem. */
  draft?: GarageCaseQuoteDraft;
  /** Field sai sau lần bấm Lưu. */
  errors?: readonly GarageCaseQuoteKey[];
  /** Thành tiền trước thuế của bảng hạng mục: suy ra tiền khi nhập % (chiết khấu, hoa hồng). */
  preTaxAmount?: number;
  /** Ẩn các field khách hàng đã chuyển sang section Thông tin khách hàng. */
  excludeKeys?: ReadonlySet<GarageCaseQuoteKey>;
  onChange?: (draft: GarageCaseQuoteDraft) => void;
}

/**
 * Section "Thông tin báo giá" (ngang hàng "Thông tin phiếu"), mỗi trường một dòng nhãn bên trái, ô bên phải
 * như panel báo giá KGara. Hiện trực tiếp công tắc "Xe bảo hiểm" (các ô bảo hiểm hiện khi bật), hoa hồng,
 * chiết khấu cả phiếu, phụ tùng ngoài phiếu và các thông tin khác (trừ nhóm khách hàng đã tách riêng).
 * Phiếu KGara cũng sửa đè được (ghi `overrides.quoteDetail`).
 */
export function GarageCaseEntryQuote({
  record,
  draft,
  errors = [],
  preTaxAmount = 0,
  excludeKeys,
  onChange,
}: GarageCaseEntryQuoteProps) {
  const { t } = useV2Translation();
  const editable = Boolean(draft && onChange);
  const values =
    (editable ? draft : undefined) ?? createGarageCaseQuoteDraft(record);
  const change = (
    key: GarageCaseQuoteKey,
    value: string | number | boolean | null,
  ) => onChange?.(applyGarageCaseQuoteChange(values, key, value));
  const insuranceLabel = t(
    "v2.garageCaseEntry.quote.fields.isInsuranceVehicle",
    "Xe bảo hiểm",
  );

  const invalidText = t(
    "v2.garageCaseEntry.quote.invalid",
    "Số không âm; chiết khấu tối đa 100%; số km là số nguyên",
  );
  const toItem = (field: GarageCaseQuoteField): V2DrawerFieldItem => {
    const label = t(`v2.garageCaseEntry.quote.fields.${field.key}`, field.key);
    const isInternal = field.key === "generalCommissionAmount";
    // Báo ngay khi nhập, không đợi bấm Lưu.
    const overLimit =
      editable &&
      isInternal &&
      isGarageCaseInternalOverLimit(values, preTaxAmount);
    // Lỗi vượt mức của lần Lưu trước hết ngay khi số đã hợp lệ.
    const staleLimit = isInternal && Number(values[field.key] ?? 0) >= 0;
    const invalid = overLimit || (errors.includes(field.key) && !staleLimit);
    if (field.key === "discountRate")
      return discountItem(invalid || errors.includes("discountAmount"));
    return {
      key: field.key,
      label,
      error: overLimit
        ? t("v2.garageCaseEntry.quote.internalOverLimit", {
            defaultValue:
              "Không được lớn hơn phần khách trả trước thuế ({{limit}} đ)",
            limit: formatQuoteNumber(
              garageCaseInternalLimit(values, preTaxAmount),
            ),
          })
        : invalid
          ? invalidText
          : undefined,
      render: () =>
        editable && field.withRate ? (
          <GarageCaseEntryQuoteRateInput
            label={label}
            value={values[field.key] as number | null}
            base={
              isInternal
                ? garageCaseInternalLimit(values, preTaxAmount)
                : garageCaseQuoteRateBase(values, preTaxAmount)
            }
            error={invalid}
            onChange={(value) => change(field.key, value)}
          />
        ) : editable ? (
          <GarageCaseEntryQuoteInput
            field={field}
            label={label}
            value={values[field.key]}
            error={invalid}
            onChange={(value) => change(field.key, value)}
          />
        ) : (
          <V2Text variant="body" className="min-h-8 content-center">
            {garageCaseQuoteViewText(field, values[field.key])}
          </V2Text>
        ),
    };
  };

  // % và tiền chiết khấu chung một dòng "Chiết khấu" như KGara.
  const discountLabel = t(
    "v2.garageCaseEntry.quote.discount",
    "Chiết khấu phiếu",
  );
  const discountItem = (invalid: boolean): V2DrawerFieldItem => ({
    key: "discount",
    label: discountLabel,
    error: invalid ? invalidText : undefined,
    render: () => (
      <GarageCaseEntryQuoteDiscount
        label={discountLabel}
        values={values}
        preTaxAmount={preTaxAmount}
        editable={editable}
        error={invalid}
        onChange={change}
      />
    ),
  });

  const insuranceItem: V2DrawerFieldItem = {
    key: "isInsuranceVehicle",
    label: insuranceLabel,
    render: () =>
      editable ? (
        <V2Switch
          className="min-h-8"
          aria-label={insuranceLabel}
          checked={values.isInsuranceVehicle}
          onCheckedChange={(checked) => change("isInsuranceVehicle", checked)}
        />
      ) : (
        <V2Text variant="body" className="min-h-8 content-center">
          {values.isInsuranceVehicle
            ? t("v2.garageCaseEntry.quote.yes", "Có")
            : t("v2.garageCaseEntry.quote.no", "Không")}
        </V2Text>
      ),
  };
  const showInsuranceSwitch = !excludeKeys?.has("isInsuranceVehicle");
  const visible = GARAGE_CASE_QUOTE_FIELDS.filter(
    (f) =>
      f.key !== "discountAmount" &&
      !excludeKeys?.has(f.key) &&
      (values.isInsuranceVehicle || !f.insuranceOnly),
  );
  return (
    <div data-testid="garage-case-entry-quote">
      <V2DrawerFieldGrid
        labelPosition="left"
        fields={[
          ...(showInsuranceSwitch ? [insuranceItem] : []),
          ...visible.map(toItem),
        ]}
      />
    </div>
  );
}
