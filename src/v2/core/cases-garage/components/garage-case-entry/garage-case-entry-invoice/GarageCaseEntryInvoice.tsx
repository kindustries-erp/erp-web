import {
  V2Stack,
  V2Text,
  type V2DrawerFieldItem,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseDetail } from "../../../cases";
import {
  createGarageCaseHeaderDraft,
  GARAGE_CASE_HEADER_FIELDS,
  isGarageCaseHeaderLocked,
  type GarageCaseHeaderDraft,
  type GarageCaseHeaderKey,
} from "../garageCaseEntryHeader.helper";
import { GarageCaseEntryHeaderInput } from "../garage-case-entry-header/GarageCaseEntryHeaderInput";
import {
  computeGarageCaseInvoiceSplit,
  resolveGarageCaseWantsInvoice,
} from "../garageCaseEntryInvoice.helper";
import {
  applyGarageCaseQuoteChange,
  createGarageCaseQuoteDraft,
  GARAGE_CASE_QUOTE_FIELDS,
  garageCaseQuoteViewText,
  type GarageCaseQuoteDraft,
  type GarageCaseQuoteFlagKey,
  type GarageCaseQuoteKey,
} from "../garageCaseEntryQuote.helper";
import { GarageCaseEntryQuoteInput } from "../garage-case-entry-quote/GarageCaseEntryQuoteInput";
import "../garageCaseEntry.locale";
import { GarageCaseEntryInsurance } from "../garage-case-entry-insurance";
import { CustomerIdentityTaxField } from "./CustomerIdentityTaxField";
import { GarageCaseEntryInvoiceCard } from "./GarageCaseEntryInvoiceCard";

export interface GarageCaseEntryInvoiceProps {
  record: GarageCaseDetail;
  headerDraft?: GarageCaseHeaderDraft;
  quoteDraft?: GarageCaseQuoteDraft;
  headerErrors?: readonly GarageCaseHeaderKey[];
  quoteErrors?: readonly GarageCaseQuoteKey[];
  preTaxAmount?: number;
  linesWithTax?: number;
  onHeaderChange?: (draft: GarageCaseHeaderDraft) => void;
  onQuoteChange?: (draft: GarageCaseQuoteDraft) => void;
}

const HEADER_MAP = new Map(GARAGE_CASE_HEADER_FIELDS.map((f) => [f.key, f]));
const QUOTE_MAP = new Map(GARAGE_CASE_QUOTE_FIELDS.map((f) => [f.key, f]));

/** Vùng "Xuất hóa đơn": 1 bên Khách hàng, 1 bên Bảo hiểm (nếu có) kèm miễn thường/chế tài. */
export function GarageCaseEntryInvoice({
  record,
  headerDraft,
  quoteDraft,
  headerErrors = [],
  quoteErrors = [],
  preTaxAmount = 0,
  linesWithTax = 0,
  onHeaderChange,
  onQuoteChange,
}: GarageCaseEntryInvoiceProps) {
  const { t } = useV2Translation();
  const editable = Boolean(quoteDraft && onQuoteChange);
  const headerValues =
    (editable ? headerDraft : undefined) ?? createGarageCaseHeaderDraft(record);
  const quoteValues =
    (editable ? quoteDraft : undefined) ?? createGarageCaseQuoteDraft(record);
  const wantsInvoice = editable
    ? quoteValues.wantsInvoice
    : resolveGarageCaseWantsInvoice(record);
  const hasInsurance =
    quoteValues.isInsuranceVehicle ||
    Boolean(headerValues.payerName.trim()) ||
    Boolean(quoteValues.insurerReceivableAmount);
  const split = computeGarageCaseInvoiceSplit(
    record,
    quoteValues,
    preTaxAmount,
    linesWithTax,
    hasInsurance,
  );

  const headerItem = (
    key: GarageCaseHeaderKey,
    fallback: string,
  ): V2DrawerFieldItem => {
    const field = HEADER_MAP.get(key)!;
    const fieldLabel = t(`v2.garageCaseEntry.fields.${key}`, fallback);
    const val = headerValues[key];
    return {
      key,
      label: fieldLabel,
      render: () =>
        editable && onHeaderChange ? (
          <GarageCaseEntryHeaderInput
            field={field}
            label={fieldLabel}
            value={val}
            error={headerErrors.includes(key)}
            disabled={isGarageCaseHeaderLocked(record, key)}
            onChange={(next) =>
              onHeaderChange({ ...headerValues, [key]: next })
            }
          />
        ) : (
          <V2Text variant="body" className="min-h-8 content-center">
            {val || "—"}
          </V2Text>
        ),
    };
  };

  const quoteItem = (
    key: Exclude<GarageCaseQuoteKey, GarageCaseQuoteFlagKey>,
    fallback: string,
  ): V2DrawerFieldItem => {
    const field = QUOTE_MAP.get(key)!;
    const fieldLabel = t(`v2.garageCaseEntry.fields.${key}`, fallback);
    const val = quoteValues[key];
    return {
      key,
      label: fieldLabel,
      render: () =>
        editable && onQuoteChange ? (
          <GarageCaseEntryQuoteInput
            field={field}
            label={fieldLabel}
            value={val}
            error={quoteErrors.includes(key)}
            onChange={(next) =>
              onQuoteChange(applyGarageCaseQuoteChange(quoteValues, key, next))
            }
          />
        ) : (
          <V2Text variant="body" className="min-h-8 content-center">
            {garageCaseQuoteViewText(field, val)}
          </V2Text>
        ),
    };
  };

  return (
    <V2Stack gap="sm" data-testid="garage-case-entry-invoice">
      {!wantsInvoice && !quoteValues.isInsuranceVehicle && (
        <V2Text variant="caption" color="muted">
          {t(
            "v2.garageCaseEntry.invoiceSectionEmptyHint",
            "Bật Xuất hóa đơn hoặc Xe bảo hiểm ở bảng trên để nhập thông tin xuất hóa đơn & bảo hiểm.",
          )}
        </V2Text>
      )}

      {quoteValues.isInsuranceVehicle && (
        <GarageCaseEntryInsurance
          hideToggle
          hideAmountFields
          record={record}
          draft={quoteDraft}
          errors={quoteErrors}
          preTaxAmount={preTaxAmount}
          linesWithTax={linesWithTax}
          onChange={onQuoteChange}
        />
      )}

      {wantsInvoice && (
        <div className="grid grid-cols-1 gap-4 2xl:grid-cols-2">
          <GarageCaseEntryInvoiceCard
            title={t(
              "v2.garageCaseEntry.invoiceCustomerTitle",
              "Thông tin xuất hóa đơn — Khách hàng",
            )}
            totals={split.customer}
            wide={!hasInsurance}
            t={t}
            fields={[
              headerItem("voucherCustomerName", "Tên xuất hóa đơn"),
              {
                key: "customerIdentityOrTax",
                label: t(
                  "v2.garageCaseEntry.fields.customerIdentityOrTax",
                  "CCCD / MST",
                ),
                render: () => (
                  <CustomerIdentityTaxField
                    record={record}
                    editable={editable}
                    headerValues={headerValues}
                    quoteValues={quoteValues}
                    headerErrors={headerErrors}
                    quoteErrors={quoteErrors}
                    onHeaderChange={onHeaderChange}
                    onQuoteChange={onQuoteChange}
                    t={t}
                  />
                ),
              },
              {
                ...quoteItem("customerAddress", "Địa chỉ"),
                className: "sm:col-span-2",
              },
            ]}
          />
          {hasInsurance && (
            <GarageCaseEntryInvoiceCard
              title={t(
                "v2.garageCaseEntry.invoiceInsuranceTitle",
                "Thông tin xuất hóa đơn — Bảo hiểm",
              )}
              totals={split.insurer}
              t={t}
              fields={[
                headerItem("payerName", "Công ty bảo hiểm"),
                headerItem("insurerTaxCode", "MST bảo hiểm"),
                headerItem("insurerAddress", "Địa chỉ bảo hiểm"),
              ]}
            />
          )}
        </div>
      )}
    </V2Stack>
  );
}
