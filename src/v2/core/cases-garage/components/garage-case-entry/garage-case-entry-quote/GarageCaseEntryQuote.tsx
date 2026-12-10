import * as React from "react";
import {
  V2DrawerFieldGrid,
  V2Stack,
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
import "../garageCaseEntry.locale";
import { GarageCaseEntryMoreToggle } from "../garage-case-entry-header/GarageCaseEntryMoreToggle";
import { GarageCaseEntryQuoteDiscount } from "./GarageCaseEntryQuoteDiscount";
import { GarageCaseEntryQuoteInput } from "./GarageCaseEntryQuoteInput";
import { GarageCaseEntryQuoteRateInput } from "./GarageCaseEntryQuoteRateInput";

export interface GarageCaseEntryQuoteProps {
  record: GarageCaseDetail;
  /** Có bản nháp là đang sửa; bỏ trống (hoặc phiếu KGara) là chỉ xem. */
  draft?: GarageCaseQuoteDraft;
  /** Field sai sau lần bấm Lưu. */
  errors?: readonly GarageCaseQuoteKey[];
  /** Thành tiền trước thuế của bảng hạng mục: suy ra tiền khi nhập % (chiết khấu, hoa hồng). */
  preTaxAmount?: number;
  onChange?: (draft: GarageCaseQuoteDraft) => void;
}

/**
 * Section "Thông tin báo giá" (ngang hàng "Thông tin phiếu"), mỗi trường một dòng nhãn bên trái, ô bên phải
 * như panel báo giá KGara. Luôn hiện: công tắc "Xe bảo hiểm" và các ô bảo
 * hiểm khi bật, hoa hồng, chiết khấu cả phiếu, phụ tùng ngoài phiếu; thông tin khách, xe, người môi giới, gia công thuê ngoài nằm
 * trong nhóm thu gọn "Thông tin khác" (ô lỗi trong nhóm thì tự mở). Phiếu KGara chỉ xem.
 */
export function GarageCaseEntryQuote({
  record,
  draft,
  errors = [],
  preTaxAmount = 0,
  onChange,
}: GarageCaseEntryQuoteProps) {
  const { t } = useV2Translation();
  const editable = Boolean(draft && onChange) && record.origin !== "KGARA_SYNC";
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
    const invalid = errors.includes(field.key);
    if (field.key === "discountRate")
      return discountItem(invalid || errors.includes("discountAmount"));
    return {
      key: field.key,
      label,
      error: invalid ? invalidText : undefined,
      render: () =>
        editable && field.withRate ? (
          <GarageCaseEntryQuoteRateInput
            label={label}
            value={values[field.key] as number | null}
            base={garageCaseQuoteRateBase(values, preTaxAmount)}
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
  const discountLabel = t("v2.garageCaseEntry.quote.discount", "Chiết khấu");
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
  const visible = GARAGE_CASE_QUOTE_FIELDS.filter(
    (f) =>
      f.key !== "discountAmount" &&
      (values.isInsuranceVehicle || !f.insuranceOnly),
  );
  const more = visible.filter((f) => !f.primary);
  const [moreOpen, setMoreOpen] = React.useState(false);
  const showMore = moreOpen || more.some((f) => errors.includes(f.key));
  const moreFilled = more.filter((f) => {
    const value = values[f.key];
    return typeof value === "string" ? value.trim() !== "" : value !== null;
  }).length;
  return (
    <V2Stack gap="sm" data-testid="garage-case-entry-quote">
      <V2DrawerFieldGrid
        labelPosition="left"
        fields={[
          insuranceItem,
          ...visible.filter((f) => f.primary).map(toItem),
        ]}
      />
      <GarageCaseEntryMoreToggle
        label={t("v2.garageCaseEntry.moreInfo", "Thông tin khác")}
        open={showMore}
        filled={moreFilled}
        onToggle={() => setMoreOpen(!showMore)}
      />
      {showMore && (
        <V2DrawerFieldGrid labelPosition="left" fields={more.map(toItem)} />
      )}
    </V2Stack>
  );
}
