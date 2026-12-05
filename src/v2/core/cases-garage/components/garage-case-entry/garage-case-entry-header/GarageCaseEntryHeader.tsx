import * as React from "react";
import { ChevronDown, ChevronRight, RotateCcw } from "lucide-react";
import {
  V2Badge,
  V2Button,
  V2DrawerFieldGrid,
  V2Stack,
  V2Text,
  V2ToolbarIconButton,
  type V2DrawerFieldItem,
} from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatV2Phone } from "@/v2/shared/utils/v2Phone";
import type { GarageCaseDetail } from "../../../cases";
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
import "../garageCaseEntry.locale";
import { GarageCaseEntryHeaderInput } from "./GarageCaseEntryHeaderInput";
import { GarageCaseEntryPhoneInput } from "./GarageCaseEntryPhoneInput";

export interface GarageCaseEntryHeaderProps {
  record: GarageCaseDetail;
  /** Có bản nháp là đang sửa; bỏ trống là chỉ xem. */
  draft?: GarageCaseHeaderDraft;
  /** Field sai sau lần bấm Lưu. */
  errors?: readonly GarageCaseHeaderKey[];
  onChange?: (draft: GarageCaseHeaderDraft) => void;
  /** Về giá trị KGara của một field (chỉ khi xem); bỏ trống thì ẩn nút. */
  onRevert?: (key: GarageCaseHeaderKey) => void;
}

const {
  LONG_TEXT: LONG,
  DATE_TIME,
  PHONE,
  YEAR,
  HIDDEN,
} = GarageCaseHeaderFieldKind;
const VISIBLE_FIELDS = GARAGE_CASE_HEADER_FIELDS.filter(
  (f) => f.kind !== HIDDEN,
);
const PRIMARY_FIELDS = VISIBLE_FIELDS.filter((f) => f.primary);
const MORE_FIELDS = VISIBLE_FIELDS.filter((f) => !f.primary);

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
  onChange,
  onRevert,
}: GarageCaseEntryHeaderProps) {
  const { t } = useV2Translation();
  const values = draft ?? createGarageCaseHeaderDraft(record);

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

  const [moreOpen, setMoreOpen] = React.useState(false);
  // Ô lỗi nằm trong phần thu gọn thì mở ra để thấy.
  const moreHasError = MORE_FIELDS.some((f) => errors.includes(f.key));
  const showMore = moreOpen || moreHasError;
  const moreFilled = MORE_FIELDS.filter((f) => values[f.key].trim()).length;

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
      className:
        field.kind === LONG ? "sm:col-span-2 lg:col-span-3" : undefined,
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

  const moreLabel = t("v2.garageCaseEntry.moreInfo", "Thông tin khác");
  return (
    <V2Stack gap="sm">
      <V2DrawerFieldGrid columns={3} fields={PRIMARY_FIELDS.map(toItem)} />
      <V2Button
        type="button"
        size="sm"
        variant="ghost"
        className="self-start px-1"
        aria-expanded={showMore}
        leftIcon={
          showMore ? (
            <ChevronDown className="size-3.5" />
          ) : (
            <ChevronRight className="size-3.5" />
          )
        }
        onClick={() => setMoreOpen(!showMore)}
      >
        {moreFilled ? `${moreLabel} (${moreFilled})` : moreLabel}
      </V2Button>
      {showMore && (
        <V2DrawerFieldGrid columns={3} fields={MORE_FIELDS.map(toItem)} />
      )}
    </V2Stack>
  );
}
