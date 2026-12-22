import { V2Text, type V2DrawerFieldItem } from "@/v2/shared/components";
import {
  applyGarageCaseQuoteChange,
  GARAGE_CASE_QUOTE_FIELDS,
  type GarageCaseQuoteDraft,
  type GarageCaseQuoteKey,
} from "../garageCaseEntryQuote.helper";
import { GarageCaseEntryQuoteInput } from "../garage-case-entry-quote/GarageCaseEntryQuoteInput";

const TEXT_KEYS: readonly GarageCaseQuoteKey[] = [
  "customerAddress",
  "taxCode",
  "driverName",
];
const TEXT_FIELDS = TEXT_KEYS.map(
  (key) => GARAGE_CASE_QUOTE_FIELDS.find((f) => f.key === key)!,
);

export interface GarageCaseCustomerQuoteItemsArgs {
  t: (key: string, fallback?: string) => string;
  values: GarageCaseQuoteDraft;
  errors: readonly GarageCaseQuoteKey[];
  /** Có nháp là đang sửa. */
  draft?: GarageCaseQuoteDraft;
  onChange?: (draft: GarageCaseQuoteDraft) => void;
}

/** Ô báo giá trong section Thông tin khách hàng: địa chỉ, MST, tên lái xe. */
export function buildGarageCaseCustomerQuoteItems({
  t,
  values,
  errors,
  draft,
  onChange,
}: GarageCaseCustomerQuoteItemsArgs): V2DrawerFieldItem[] {
  return TEXT_FIELDS.map<V2DrawerFieldItem>((field) => {
    const label = t(`v2.garageCaseEntry.quote.fields.${field.key}`, field.key);
    const invalid = errors.includes(field.key);
    const value = values[field.key];
    return {
      key: field.key,
      label,
      error: invalid
        ? t("v2.garageCaseEntry.quote.invalid", "Giá trị không hợp lệ")
        : undefined,
      render: () =>
        draft && onChange ? (
          <GarageCaseEntryQuoteInput
            field={field}
            label={label}
            value={value}
            error={invalid}
            onChange={(next) =>
              onChange(applyGarageCaseQuoteChange(draft, field.key, next))
            }
          />
        ) : (
          <V2Text variant="body" className="min-h-8 content-center">
            {value || "—"}
          </V2Text>
        ),
    };
  });
}
