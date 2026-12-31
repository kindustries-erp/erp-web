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
  type GarageCaseQuoteFlagKey,
  type GarageCaseQuoteKey,
} from "../garageCaseEntryQuote.helper";
import { computeGarageCaseInsuranceFigures } from "../garageCaseInsuranceSplit.helper";
import "../garageCaseEntry.locale";
import { GarageCaseEntryQuoteInput } from "../garage-case-entry-quote/GarageCaseEntryQuoteInput";
import { GarageCaseEntryQuoteRateInput } from "../garage-case-entry-quote/GarageCaseEntryQuoteRateInput";
import { GarageCaseInsuranceBreakdownCard } from "./GarageCaseInsuranceBreakdownCard";
import { GarageCaseInsuranceSplitToggle } from "./GarageCaseInsuranceSplitToggle";
import { GarageCaseInsurerAutoField } from "./GarageCaseInsurerAutoField";

export interface GarageCaseEntryInsuranceProps {
  record: GarageCaseDetail;
  draft?: GarageCaseQuoteDraft;
  errors?: readonly GarageCaseQuoteKey[];
  preTaxAmount: number;
  /** Tổng có thuế từ bảng hạng mục (chưa trừ chiết khấu cả phiếu). */
  linesWithTax: number;
  /** Ẩn công tắc "Xe bảo hiểm" khi đã được render ở thanh điều khiển gộp phía trên. */
  hideToggle?: boolean;
  /** Ẩn các ô tiền đã đưa lên bảng tổng hợp dưới Hạng mục để tránh trùng lặp. */
  hideAmountFields?: boolean;
  onChange?: (draft: GarageCaseQuoteDraft) => void;
}

const byKey = new Map(GARAGE_CASE_QUOTE_FIELDS.map((f) => [f.key, f]));

/** Section "Bảo hiểm & Giảm trừ" đặt dưới Hạng mục: nhập miễn thường, giảm trừ/chế tài và xem công thức phân bổ. */
export function GarageCaseEntryInsurance({
  record,
  draft,
  errors = [],
  preTaxAmount,
  linesWithTax,
  hideToggle = false,
  hideAmountFields = false,
  onChange,
}: GarageCaseEntryInsuranceProps) {
  const { t } = useV2Translation();
  const editable = Boolean(draft && onChange);
  const values =
    (editable ? draft : undefined) ?? createGarageCaseQuoteDraft(record);
  const change = (
    key: GarageCaseQuoteKey,
    value: string | number | boolean | null,
  ) => onChange?.(applyGarageCaseQuoteChange(values, key, value));
  const k = (sub: string, fb: string) =>
    t(`v2.garageCaseEntry.insuranceSection.${sub}`, fb);

  const afterPenalty = garageCaseQuoteRateBase(values, preTaxAmount);
  const fieldItem = (
    key: Exclude<GarageCaseQuoteKey, GarageCaseQuoteFlagKey>,
    label: string,
    helperText?: string,
  ): V2DrawerFieldItem => {
    const field = byKey.get(key)!;
    const invalid = errors.includes(key);
    return {
      key,
      label,
      error: invalid
        ? t(
            "v2.garageCaseEntry.quote.invalid",
            "Số không âm; chiết khấu tối đa 100%",
          )
        : undefined,
      render: () => {
        const control =
          editable && field.withRate ? (
            <GarageCaseEntryQuoteRateInput
              label={label}
              value={values[key] as number | null}
              base={afterPenalty}
              error={invalid}
              onChange={(val) => change(key, val)}
            />
          ) : editable ? (
            <GarageCaseEntryQuoteInput
              field={field}
              label={label}
              value={values[key]}
              error={invalid}
              onChange={(val) => change(key, val)}
            />
          ) : (
            <V2Text variant="body" className="min-h-8 content-center">
              {garageCaseQuoteViewText(field, values[key])}
            </V2Text>
          );
        if (!editable || !helperText) return control;
        return (
          <div>
            {control}
            <V2Text variant="caption" color="muted" className="mt-1 block">
              {helperText}
            </V2Text>
          </div>
        );
      },
    };
  };

  const figures = computeGarageCaseInsuranceFigures(
    record,
    values,
    preTaxAmount,
    linesWithTax,
  );
  const insurerLabel = t(
    "v2.garageCaseEntry.quote.fields.insurerReceivableAmount",
    "Bảo hiểm trả (sau thuế)",
  );
  // BH trả do server tự tính, chỉ hiển thị. Phiếu KGara đang xem thì hiện số đã lưu.
  const savedAmounts = figures.fromKgara && !editable;
  const insurerItem: V2DrawerFieldItem = savedAmounts
    ? fieldItem(
        "insurerReceivableAmount",
        insurerLabel,
        k(
          "insurerPayHint",
          "Khách hàng trả = Tổng phải thu sau thuế − Bảo hiểm trả",
        ),
      )
    : {
        key: "insurerReceivableAmount",
        label: insurerLabel,
        render: () => <GarageCaseInsurerAutoField figures={figures} />,
      };

  const fields: V2DrawerFieldItem[] = hideAmountFields
    ? []
    : [
        fieldItem(
          "assessorName",
          t("v2.garageCaseEntry.quote.fields.assessorName", "Giám định viên"),
        ),
        fieldItem(
          "deductibleAmount",
          k("deductibleLabel", "Miễn thường (KH chịu)"),
          k(
            "deductibleHint",
            "Khách hàng tự trả theo hợp đồng BH (trước thuế)",
          ),
        ),
        fieldItem(
          "penaltyAmount",
          k("penaltyLabel", "Giảm trừ / Chế tài (KH chịu)"),
          k(
            "penaltyHint",
            "Phần BH từ chối/chế tài, khách hàng chịu (trước thuế)",
          ),
        ),
        insurerItem,
        fieldItem(
          "insurerCommissionAmount",
          t(
            "v2.garageCaseEntry.quote.fields.insurerCommissionAmount",
            "Hoa hồng GĐV",
          ),
        ),
      ];

  return (
    <V2Stack gap="sm" data-testid="garage-case-entry-insurance">
      {!hideToggle && (
        <V2Stack gap="sm" className="flex-row flex-wrap items-center">
          <V2Text variant="label" className="text-foreground">
            {t(
              "v2.garageCaseEntry.quote.fields.isInsuranceVehicle",
              "Xe bảo hiểm",
            )}
          </V2Text>
          {editable ? (
            <V2Switch
              aria-label={t(
                "v2.garageCaseEntry.quote.fields.isInsuranceVehicle",
                "Xe bảo hiểm",
              )}
              checked={values.isInsuranceVehicle}
              onCheckedChange={(checked) =>
                change("isInsuranceVehicle", checked)
              }
            />
          ) : (
            <V2Text variant="body" weight="medium">
              {values.isInsuranceVehicle
                ? t("v2.garageCaseEntry.quote.yes", "Có")
                : t("v2.garageCaseEntry.quote.no", "Không")}
            </V2Text>
          )}
          <V2Text variant="caption" color="muted">
            {k(
              "toggleHint",
              "Bật nếu phiếu có bảo hiểm thanh toán (miễn thường, giảm trừ & BH trả)",
            )}
          </V2Text>
        </V2Stack>
      )}
      {values.isInsuranceVehicle && (
        <>
          {!savedAmounts && (
            <GarageCaseInsuranceSplitToggle
              checked={figures.withTax}
              defaultVatRate={record.defaultVatRate}
              editable={editable}
              onChange={(checked) => change("insuranceSplitWithTax", checked)}
            />
          )}
          {fields.length > 0 && (
            <V2DrawerFieldGrid columns={2} fields={fields} />
          )}
          {!hideAmountFields && (
            <GarageCaseInsuranceBreakdownCard figures={figures} />
          )}
        </>
      )}
    </V2Stack>
  );
}
