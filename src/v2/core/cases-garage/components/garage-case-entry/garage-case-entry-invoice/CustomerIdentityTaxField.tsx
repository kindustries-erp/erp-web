import { V2Text } from "@/v2/shared/components";
import type { GarageCaseDetail } from "../../../cases";
import {
  GARAGE_CASE_HEADER_FIELDS,
  isGarageCaseHeaderLocked,
  type GarageCaseHeaderDraft,
  type GarageCaseHeaderKey,
} from "../garageCaseEntryHeader.helper";
import { GarageCaseEntryHeaderInput } from "../garage-case-entry-header/GarageCaseEntryHeaderInput";
import {
  applyGarageCaseQuoteChange,
  GARAGE_CASE_QUOTE_FIELDS,
  type GarageCaseQuoteDraft,
  type GarageCaseQuoteKey,
} from "../garageCaseEntryQuote.helper";
import { GarageCaseEntryQuoteInput } from "../garage-case-entry-quote/GarageCaseEntryQuoteInput";

const CCCD_FIELD = GARAGE_CASE_HEADER_FIELDS.find(
  (f) => f.key === "customerIdentityNumber",
)!;
const TAX_FIELD = GARAGE_CASE_QUOTE_FIELDS.find((f) => f.key === "taxCode")!;

export function CustomerIdentityTaxField({
  record,
  editable,
  headerValues,
  quoteValues,
  headerErrors,
  quoteErrors,
  onHeaderChange,
  onQuoteChange,
  t,
}: {
  record: GarageCaseDetail;
  editable: boolean;
  headerValues: GarageCaseHeaderDraft;
  quoteValues: GarageCaseQuoteDraft;
  headerErrors: readonly GarageCaseHeaderKey[];
  quoteErrors: readonly GarageCaseQuoteKey[];
  onHeaderChange?: (draft: GarageCaseHeaderDraft) => void;
  onQuoteChange?: (draft: GarageCaseQuoteDraft) => void;
  t: (key: string, fallback: string) => string;
}) {
  if (!editable) {
    return (
      <V2Text variant="body" className="min-h-8 content-center">
        {[headerValues.customerIdentityNumber, quoteValues.taxCode]
          .filter(Boolean)
          .join(" / ") || "—"}
      </V2Text>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-2">
      {onHeaderChange && (
        <GarageCaseEntryHeaderInput
          field={CCCD_FIELD}
          label={t("v2.garageCaseEntry.fields.customerIdentityNumber", "CCCD")}
          value={headerValues.customerIdentityNumber}
          error={headerErrors.includes("customerIdentityNumber")}
          disabled={isGarageCaseHeaderLocked(record, "customerIdentityNumber")}
          onChange={(next) =>
            onHeaderChange({ ...headerValues, customerIdentityNumber: next })
          }
        />
      )}
      {onQuoteChange && (
        <GarageCaseEntryQuoteInput
          field={TAX_FIELD}
          label={t("v2.garageCaseEntry.fields.taxCode", "Mã số thuế")}
          value={quoteValues.taxCode}
          error={quoteErrors.includes("taxCode")}
          onChange={(next) =>
            onQuoteChange(
              applyGarageCaseQuoteChange(quoteValues, "taxCode", next),
            )
          }
        />
      )}
    </div>
  );
}
