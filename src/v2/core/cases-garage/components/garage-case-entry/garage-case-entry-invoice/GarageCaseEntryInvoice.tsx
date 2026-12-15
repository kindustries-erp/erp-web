import {
  V2Stack,
  V2Text,
  type V2DrawerFieldItem,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { Checkbox } from "@/v2/shared/ui/checkbox";
import { formatFullCurrency } from "@/v2/shared/utils/formatFullCurrency";
import { formatV2Phone } from "@/v2/shared/utils/v2Phone";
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
  type GarageCaseQuoteKey,
} from "../garageCaseEntryQuote.helper";
import { GarageCaseEntryQuoteInput } from "../garage-case-entry-quote/GarageCaseEntryQuoteInput";
import "../garageCaseEntry.locale";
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
  const label = t("v2.garageCaseEntry.wantsInvoice", "Xuất hóa đơn");

  const headerItem = (
    key: GarageCaseHeaderKey,
    fallback: string,
    readOnly = false,
  ): V2DrawerFieldItem => {
    const field = HEADER_MAP.get(key)!;
    const fieldLabel = t(`v2.garageCaseEntry.fields.${key}`, fallback);
    const val = headerValues[key];
    return {
      key,
      label: fieldLabel,
      render: () =>
        editable && onHeaderChange && !readOnly ? (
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
            {(key === "customerPhone" ? formatV2Phone(val) : val) || "—"}
          </V2Text>
        ),
    };
  };

  const quoteItem = (
    key: Exclude<GarageCaseQuoteKey, "isInsuranceVehicle" | "wantsInvoice">,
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
      {editable ? (
        <V2Stack gap="xs" className="flex-row items-center">
          <Checkbox
            checked={wantsInvoice}
            onCheckedChange={(value) =>
              onQuoteChange?.(
                applyGarageCaseQuoteChange(
                  quoteValues,
                  "wantsInvoice",
                  value === true,
                ),
              )
            }
            aria-label={label}
          />
          <V2Text
            as="label"
            variant="body-sm"
            weight="semibold"
            onClick={() =>
              onQuoteChange?.(
                applyGarageCaseQuoteChange(
                  quoteValues,
                  "wantsInvoice",
                  !wantsInvoice,
                ),
              )
            }
            className="cursor-pointer select-none"
          >
            {label}
          </V2Text>
          <V2Text variant="caption" color="muted">
            {t(
              "v2.garageCaseEntry.wantsInvoiceHint",
              "Tự bật khi có hạng mục nhập thuế suất",
            )}
          </V2Text>
        </V2Stack>
      ) : (
        <V2Stack gap="sm" className="flex-row items-center">
          <V2Text variant="label" className="text-foreground">
            {label}
          </V2Text>
          <V2Text variant="body" weight="medium">
            {wantsInvoice
              ? t("v2.garageCaseEntry.quote.yes", "Có")
              : t("v2.garageCaseEntry.quote.no", "Không")}
          </V2Text>
        </V2Stack>
      )}

      {wantsInvoice && (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          <GarageCaseEntryInvoiceCard
            title={t(
              "v2.garageCaseEntry.invoiceCustomerTitle",
              "Thông tin xuất hóa đơn — Khách hàng",
            )}
            totals={split.customer}
            t={t}
            fields={[
              headerItem("voucherCustomerName", "Tên xuất hóa đơn"),
              headerItem("customerPhone", "Số điện thoại", true),
              headerItem("customerIdentityNumber", "CCCD"),
              quoteItem("taxCode", "Mã số thuế"),
              quoteItem("customerAddress", "Địa chỉ"),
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
              extraRows={[
                {
                  key: "deductible",
                  label: t(
                    "v2.garageCaseEntry.fields.deductibleAmount",
                    "Miễn thường (KH chịu)",
                  ),
                  value: formatFullCurrency(split.deductible),
                  hidden: !split.deductible,
                },
                {
                  key: "penalty",
                  label: t(
                    "v2.garageCaseEntry.fields.penaltyAmount",
                    "Giảm trừ / Chế tài",
                  ),
                  value: formatFullCurrency(split.penalty),
                  hidden: !split.penalty,
                },
              ]}
            />
          )}
        </div>
      )}
    </V2Stack>
  );
}
