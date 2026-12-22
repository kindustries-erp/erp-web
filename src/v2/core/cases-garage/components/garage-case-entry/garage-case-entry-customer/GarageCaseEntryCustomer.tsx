import type { ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import {
  V2Badge,
  V2DrawerFieldGrid,
  V2Stack,
  V2Text,
  V2ToolbarIconButton,
  type V2DrawerFieldItem,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatV2Phone } from "@/v2/shared/utils/v2Phone";
import type { GarageCaseDetail, GarageCasePlateLookup } from "../../../cases";
import { GarageCasePreviousNoteHint } from "../../garage-case-completion-note/GarageCasePreviousNoteHint";
import {
  createGarageCaseHeaderDraft,
  GARAGE_CASE_HEADER_FIELDS,
  GarageCaseHeaderFieldKind,
  isGarageCaseHeaderLocked,
  isGarageCaseHeaderOverridden,
  isGarageCaseHeaderRequired,
  type GarageCaseHeaderDraft,
  type GarageCaseHeaderKey,
} from "../garageCaseEntryHeader.helper";
import {
  createGarageCaseQuoteDraft,
  type GarageCaseQuoteDraft,
  type GarageCaseQuoteKey,
} from "../garageCaseEntryQuote.helper";
import "../garageCaseEntry.locale";
import { GarageCaseEntryHeaderInput } from "../garage-case-entry-header/GarageCaseEntryHeaderInput";
import { GarageCaseEntryPhoneInput } from "../garage-case-entry-header/GarageCaseEntryPhoneInput";
import { buildGarageCaseCustomerQuoteItems } from "./GarageCaseEntryCustomerQuoteItems";
import { GarageCaseEntryCustomerNameField } from "./GarageCaseEntryCustomerNameField";

export const GARAGE_CASE_CUSTOMER_HEADER_KEYS: ReadonlySet<GarageCaseHeaderKey> =
  new Set([
    "customerPhone",
    "customerName",
    "customerCode",
    "voucherCustomerName",
    "payerName",
    "requestDescription",
  ]);

export const GARAGE_CASE_CUSTOMER_QUOTE_KEYS: ReadonlySet<GarageCaseQuoteKey> =
  new Set(["customerAddress", "taxCode", "driverName"]);

const HEADER_ORDER: readonly GarageCaseHeaderKey[] = [
  "customerCode",
  "customerPhone",
  "customerName",
  "voucherCustomerName",
  "payerName",
  "requestDescription",
];
const HEADER_FIELDS = HEADER_ORDER.map(
  (key) => GARAGE_CASE_HEADER_FIELDS.find((f) => f.key === key)!,
);
export interface GarageCaseEntryCustomerProps {
  record: GarageCaseDetail;
  headerDraft?: GarageCaseHeaderDraft;
  quoteDraft?: GarageCaseQuoteDraft;
  headerErrors?: readonly GarageCaseHeaderKey[];
  quoteErrors?: readonly GarageCaseQuoteKey[];
  onHeaderChange?: (draft: GarageCaseHeaderDraft) => void;
  onQuoteChange?: (draft: GarageCaseQuoteDraft) => void;
  onRevertHeader?: (key: GarageCaseHeaderKey) => void;
  /** Form tạo phiếu: ghi chú sửa chữa lần trước của biển vừa chọn, hiện dưới Yêu cầu của khách. */
  plateLookup?: GarageCasePlateLookup;
  /** Nhóm thêm ngay dưới lưới thông tin khách (vd. Xe bảo hiểm / Bên bảo hiểm). */
  children?: ReactNode;
}

/**
 * Gom toàn bộ field khách hàng (từ Thông tin phiếu, Thông tin báo giá, Thông tin chung) vào 1 section.
 */
export function GarageCaseEntryCustomer({
  record,
  headerDraft,
  quoteDraft,
  headerErrors = [],
  quoteErrors = [],
  onHeaderChange,
  onQuoteChange,
  onRevertHeader,
  plateLookup,
  children,
}: GarageCaseEntryCustomerProps) {
  const { t } = useV2Translation();
  const headerValues = headerDraft ?? createGarageCaseHeaderDraft(record);
  const quoteValues = quoteDraft ?? createGarageCaseQuoteDraft(record);

  const headerItems: V2DrawerFieldItem[] = HEADER_FIELDS.map((field) => {
    const label = t(`v2.garageCaseEntry.fields.${field.key}`, field.key);
    const invalid = headerErrors.includes(field.key);
    const overridden = isGarageCaseHeaderOverridden(record, field.key);
    const raw = headerValues[field.key];
    return {
      key: field.key,
      label,
      className:
        field.kind === GarageCaseHeaderFieldKind.LONG_TEXT
          ? "sm:col-span-2 lg:col-span-3"
          : undefined,
      required:
        Boolean(headerDraft) && isGarageCaseHeaderRequired(record, field),
      error: invalid
        ? field.kind === GarageCaseHeaderFieldKind.PHONE && raw.trim()
          ? t(
              "v2.garageCustomers.phoneField.invalid",
              "Số điện thoại cần đủ 9 số sau +84",
            )
          : t("v2.garageCaseEntry.required", "Bắt buộc nhập")
        : undefined,
      render: () =>
        headerDraft && onHeaderChange ? (
          field.kind === GarageCaseHeaderFieldKind.PHONE ? (
            <GarageCaseEntryPhoneInput
              record={record}
              draft={headerDraft}
              label={label}
              error={invalid}
              onChange={onHeaderChange}
            />
          ) : field.key === "customerName" ? (
            <GarageCaseEntryCustomerNameField
              record={record}
              draft={headerDraft}
              label={label}
              error={invalid}
              disabled={isGarageCaseHeaderLocked(record, field.key)}
              onChange={onHeaderChange}
            />
          ) : (
            <GarageCaseEntryHeaderInput
              field={field}
              label={label}
              value={headerDraft[field.key]}
              error={invalid}
              disabled={isGarageCaseHeaderLocked(record, field.key)}
              onChange={(value) =>
                onHeaderChange({ ...headerDraft, [field.key]: value })
              }
            />
          )
        ) : (
          <V2Stack gap="xs" className="min-h-8 flex-row items-center">
            <V2Text variant="body" className="min-w-0 flex-1">
              {(field.kind === GarageCaseHeaderFieldKind.PHONE
                ? formatV2Phone(raw)
                : raw) || "—"}
            </V2Text>
            {field.key === "customerName" && (
              <V2Badge variant="outline" size="xs">
                {record.accountKey}
              </V2Badge>
            )}
            {overridden && (
              <V2Badge variant="warning">
                {t("v2.garageCaseEntry.overridden", "Đã sửa ở ERP")}
              </V2Badge>
            )}
            {overridden && onRevertHeader && (
              <V2ToolbarIconButton
                label={`${t("v2.garageCaseEntry.revert", "Về giá trị KGara")}: ${label}`}
                icon={<RotateCcw className="size-3.5" />}
                onClick={() => onRevertHeader(field.key)}
              />
            )}
          </V2Stack>
        ),
    };
  });

  const quoteItems = buildGarageCaseCustomerQuoteItems({
    t,
    values: quoteValues,
    errors: quoteErrors,
    draft: quoteDraft,
    onChange: onQuoteChange,
  });

  const byKey = new Map<string, V2DrawerFieldItem>(
    [...headerItems, ...quoteItems].map((item) => [item.key, item]),
  );
  const ORDERED_KEYS = [
    "customerCode",
    "customerPhone",
    "customerName",
    "voucherCustomerName",
    "customerAddress",
    "taxCode",
    "driverName",
    "payerName",
    "requestDescription",
  ];
  const orderedFields = ORDERED_KEYS.map((key) => byKey.get(key)).filter(
    (item): item is V2DrawerFieldItem => Boolean(item),
  );

  const previousNote = plateLookup?.previousNote;
  return (
    <>
      <V2DrawerFieldGrid columns={3} fields={orderedFields} />
      {children}
      {previousNote && (
        <GarageCasePreviousNoteHint
          note={previousNote}
          onOpenCase={plateLookup?.onOpenCase}
        />
      )}
    </>
  );
}
