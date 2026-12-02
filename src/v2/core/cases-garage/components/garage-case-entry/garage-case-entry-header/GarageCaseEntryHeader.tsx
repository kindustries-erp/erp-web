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
import type { GarageCaseDetail } from "../../../cases";
import { formatDayTime } from "../../../workshop";
import {
  createGarageCaseHeaderDraft,
  GARAGE_CASE_HEADER_FIELDS,
  GarageCaseHeaderFieldKind,
  isGarageCaseHeaderLocked,
  isGarageCaseHeaderOverridden,
  type GarageCaseHeaderDraft,
  type GarageCaseHeaderField,
  type GarageCaseHeaderKey,
} from "../garageCaseEntryHeader.helper";
import "../garageCaseEntry.locale";
import { GarageCaseEntryHeaderInput } from "./GarageCaseEntryHeaderInput";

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

const LONG = GarageCaseHeaderFieldKind.LONG_TEXT;
const isDate = (field: GarageCaseHeaderField) =>
  field.kind === GarageCaseHeaderFieldKind.DATE_TIME;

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
          {(isDate(field) ? formatDayTime(value) : value) || "—"}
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

  const fields: V2DrawerFieldItem[] = GARAGE_CASE_HEADER_FIELDS.map((field) => {
    const label = t(`v2.garageCaseEntry.fields.${field.key}`, field.key);
    const invalid = errors.includes(field.key);
    const errorText =
      field.kind === GarageCaseHeaderFieldKind.YEAR
        ? t("v2.garageCaseEntry.invalidYear", "Năm từ 1900 đến 2100")
        : t("v2.garageCaseEntry.required", "Bắt buộc nhập");
    return {
      key: field.key,
      label,
      required: Boolean(draft && field.required),
      error: invalid ? errorText : undefined,
      className: field.kind === LONG ? "sm:col-span-2" : undefined,
      render: () =>
        draft && onChange ? (
          <GarageCaseEntryHeaderInput
            field={field}
            label={label}
            value={draft[field.key]}
            error={invalid}
            disabled={isGarageCaseHeaderLocked(record, field.key)}
            onChange={(value) => onChange({ ...draft, [field.key]: value })}
          />
        ) : (
          renderView(field, label)
        ),
    };
  });

  return <V2DrawerFieldGrid fields={fields} />;
}
