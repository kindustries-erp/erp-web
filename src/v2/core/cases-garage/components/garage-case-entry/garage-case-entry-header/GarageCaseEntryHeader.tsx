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
import { formatDayTime } from "../../../workshop";
import {
  createGarageCaseHeaderDraft,
  GARAGE_CASE_HEADER_FIELDS,
  GarageCaseHeaderFieldKind,
  isGarageCaseHeaderLocked,
  isGarageCaseHeaderRequired,
  isGarageCaseHeaderOverridden,
  type GarageCaseHeaderDraft,
  type GarageCaseHeaderField,
  type GarageCaseHeaderKey,
} from "../garageCaseEntryHeader.helper";
import {
  applyGarageCaseQuoteChange,
  createGarageCaseQuoteDraft,
  GARAGE_CASE_QUOTE_FIELDS,
  garageCaseQuoteViewText,
  type GarageCaseQuoteDraft,
  type GarageCaseQuoteKey,
} from "../garageCaseEntryQuote.helper";
import "../garageCaseEntry.locale";
import { GarageCaseEntryQuoteInput } from "../garage-case-entry-quote/GarageCaseEntryQuoteInput";
import { GarageCaseEntryHeaderInput } from "./GarageCaseEntryHeaderInput";
import { GarageCaseEntryPhoneInput } from "./GarageCaseEntryPhoneInput";
import { GarageCaseEntryPlateInput } from "./GarageCaseEntryPlateInput";
import { orderVehicleFields } from "./garageCaseEntryHeaderLayout.helper";

/** 3 field xe từ báo giá được đưa vào section Thông tin xe. */
export const GARAGE_CASE_VEHICLE_QUOTE_KEYS: ReadonlySet<GarageCaseQuoteKey> =
  new Set(["engineNumber", "odometerKm", "previousOdometerKm"]);

const VEHICLE_QUOTE_FIELDS = GARAGE_CASE_QUOTE_FIELDS.filter((f) =>
  GARAGE_CASE_VEHICLE_QUOTE_KEYS.has(f.key),
);

export interface GarageCaseEntryHeaderProps {
  record: GarageCaseDetail;
  /** Có bản nháp là đang sửa; bỏ trống là chỉ xem. */
  draft?: GarageCaseHeaderDraft;
  /** Field sai sau lần bấm Lưu. */
  errors?: readonly GarageCaseHeaderKey[];
  /** Bản nháp báo giá để sửa 3 field xe (Số máy, Số km, Số km lần trước) ngay trong Thông tin xe. */
  quoteDraft?: GarageCaseQuoteDraft;
  quoteErrors?: readonly GarageCaseQuoteKey[];
  /** Ẩn các field đã hiển thị ở Thông tin chung / Thông tin khách hàng. */
  excludeKeys?: ReadonlySet<GarageCaseHeaderKey>;
  /** Chỉ hiện các field này (hàng đầu của phiếu); bỏ trống là hiện đủ. */
  includeKeys?: ReadonlySet<string>;
  onChange?: (draft: GarageCaseHeaderDraft) => void;
  onQuoteChange?: (draft: GarageCaseQuoteDraft) => void;
  /** Về giá trị KGara của một field (chỉ khi xem); bỏ trống thì ẩn nút. */
  onRevert?: (key: GarageCaseHeaderKey) => void;
  /** Gợi ý biển số đã từng làm (chỉ form tạo phiếu). */
  plateLookup?: GarageCasePlateLookup;
}

const {
  LONG_TEXT: LONG,
  DATE_TIME,
  PHONE,
  YEAR,
  HIDDEN,
} = GarageCaseHeaderFieldKind;
const INVOICE_HEADER_KEYS: ReadonlySet<GarageCaseHeaderKey> = new Set([
  "customerIdentityNumber",
  "insurerTaxCode",
  "insurerAddress",
]);
const VISIBLE_FIELDS = GARAGE_CASE_HEADER_FIELDS.filter(
  (f) => f.kind !== HIDDEN && !INVOICE_HEADER_KEYS.has(f.key),
);

const viewText = (field: GarageCaseHeaderField, value: string) => {
  if (field.kind === DATE_TIME) return formatDayTime(value);
  return field.kind === PHONE ? formatV2Phone(value) : value;
};

const REQUIRED: [string, string] = [
  "v2.garageCaseEntry.required",
  "Bắt buộc nhập",
];
const ERROR_KEYS: Partial<Record<GarageCaseHeaderFieldKind, [string, string]>> =
  {
    [YEAR]: ["v2.garageCaseEntry.invalidYear", "Năm từ 1900 đến 2100"],
    [PHONE]: [
      "v2.garageCustomers.phoneField.invalid",
      "Số điện thoại cần đủ 9 số sau +84",
    ],
  };

/** Lưới thông tin đầu phiếu: xem giá trị đang lưu, hoặc nhập khi có bản nháp. */
export function GarageCaseEntryHeader({
  record,
  draft,
  errors = [],
  quoteDraft,
  quoteErrors = [],
  excludeKeys,
  includeKeys,
  onChange,
  onQuoteChange,
  onRevert,
  plateLookup,
}: GarageCaseEntryHeaderProps) {
  const { t } = useV2Translation();
  const values = draft ?? createGarageCaseHeaderDraft(record);
  const quoteValues = quoteDraft ?? createGarageCaseQuoteDraft(record);
  const visibleFields = excludeKeys
    ? VISIBLE_FIELDS.filter((f) => !excludeKeys.has(f.key))
    : VISIBLE_FIELDS;

  const renderView = (field: GarageCaseHeaderField, label: string) => {
    const value = values[field.key];
    const overridden = isGarageCaseHeaderOverridden(record, field.key);
    return (
      <V2Stack gap="xs" className="min-h-8 flex-row items-center">
        <V2Text variant="body" className="min-w-0 flex-1 whitespace-pre-line">
          {viewText(field, value) || "—"}
        </V2Text>
        {overridden && (
          <V2Badge variant="warning">
            {t("v2.garageCaseEntry.overridden", "Đã sửa ở ERP")}
          </V2Badge>
        )}
        {overridden && onRevert && (
          <V2ToolbarIconButton
            label={`${t("v2.garageCaseEntry.revert", "Về giá trị KGara")}: ${label}`}
            icon={<RotateCcw className="size-3.5" />}
            onClick={() => onRevert(field.key)}
          />
        )}
      </V2Stack>
    );
  };

  const toItem = (field: GarageCaseHeaderField): V2DrawerFieldItem => {
    const label = t(`v2.garageCaseEntry.fields.${field.key}`, field.key);
    const invalid = errors.includes(field.key);
    const [errorKey, errorFallback] =
      (draft?.[field.key].trim() && ERROR_KEYS[field.kind]) || REQUIRED;
    return {
      key: field.key,
      label,
      required: Boolean(draft) && isGarageCaseHeaderRequired(record, field),
      error: invalid ? t(errorKey, errorFallback) : undefined,
      className: field.kind === LONG ? "sm:col-span-2" : undefined,
      render: () =>
        draft && onChange ? (
          field.kind === PHONE ? (
            <GarageCaseEntryPhoneInput
              record={record}
              draft={draft}
              label={label}
              error={invalid}
              onChange={onChange}
            />
          ) : field.key === "licensePlate" && plateLookup ? (
            <GarageCaseEntryPlateInput
              value={draft.licensePlate}
              label={label}
              error={invalid}
              lookup={plateLookup}
              onChange={(value) => onChange({ ...draft, licensePlate: value })}
            />
          ) : (
            <GarageCaseEntryHeaderInput
              field={field}
              label={label}
              value={draft[field.key]}
              error={invalid}
              disabled={isGarageCaseHeaderLocked(record, field.key)}
              onChange={(value) => onChange({ ...draft, [field.key]: value })}
            />
          )
        ) : (
          renderView(field, label)
        ),
    };
  };

  const quoteItems: V2DrawerFieldItem[] = VEHICLE_QUOTE_FIELDS.map((field) => {
    const label = t(`v2.garageCaseEntry.quote.fields.${field.key}`, field.key);
    const invalid = quoteErrors.includes(field.key);
    const value = quoteValues[field.key];
    return {
      key: field.key,
      label,
      error: invalid
        ? t("v2.garageCaseEntry.quote.invalid", "Giá trị không hợp lệ")
        : undefined,
      render: () =>
        quoteDraft && onQuoteChange ? (
          <GarageCaseEntryQuoteInput
            field={field}
            label={label}
            value={value}
            error={invalid}
            onChange={(next) =>
              onQuoteChange(
                applyGarageCaseQuoteChange(quoteDraft, field.key, next),
              )
            }
          />
        ) : (
          <V2Text variant="body" className="min-h-8 content-center">
            {garageCaseQuoteViewText(field, value)}
          </V2Text>
        ),
    };
  });

  const items = orderVehicleFields([
    ...visibleFields.map(toItem),
    ...quoteItems,
  ]);
  if (includeKeys)
    return (
      <V2DrawerFieldGrid
        columns={1}
        fields={items.filter((item) => includeKeys.has(item.key))}
      />
    );
  return <V2DrawerFieldGrid columns={2} fields={items} />;
}
