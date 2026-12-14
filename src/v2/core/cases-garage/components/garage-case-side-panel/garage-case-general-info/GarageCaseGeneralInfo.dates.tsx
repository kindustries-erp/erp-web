import type * as React from "react";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import type { DrawerRowConfig } from "@/v2/shared/components/molecules/v2-drawer-field";
import type { GarageCaseListItem } from "../../../cases";
import { formatDayTime } from "../../../workshop";
import type { GarageCaseHeaderKey } from "../../garage-case-entry/garageCaseEntryHeader.helper";

type MilestoneDateKey =
  | "receivedAt"
  | "startedAt"
  | "expectedCompletionAt"
  | "completedAt"
  | "deliveredAt";

export const EDIT_ROW_LAYOUT = {
  labelClassName: "flex-1 min-w-0 max-w-none",
  valueClassName: "w-[56%] sm:w-52 shrink-0 flex-none",
} as const;

export const withEditLayout = (
  item: DrawerRowConfig,
  isEditable: boolean,
): DrawerRowConfig => (isEditable ? { ...item, ...EDIT_ROW_LAYOUT } : item);

/** Giá trị kèm mã phụ (hoặc nhãn tài khoản KGara). */
export function ValueWithCode({
  value,
  code,
}: {
  value: string;
  code: string;
}) {
  return (
    <V2Stack className="flex-row flex-wrap items-center justify-end gap-1.5">
      <V2Text as="span" variant="body-sm" weight="medium">
        {value}
      </V2Text>
      <V2Text as="span" variant="caption" color="muted" className="font-mono">
        {code}
      </V2Text>
    </V2Stack>
  );
}

export const withCode = (value: string | null, code: string | null) => {
  if (!value) return "—";
  return code ? <ValueWithCode value={value} code={code} /> : value;
};

const MILESTONE_DATES: ReadonlyArray<
  [key: MilestoneDateKey, fallback: string]
> = [
  ["receivedAt", "Ngày tiếp nhận"],
  ["startedAt", "Bắt đầu sửa"],
  ["expectedCompletionAt", "Dự kiến xong"],
  ["completedAt", "Hoàn thành"],
  ["deliveredAt", "Giao xe"],
];

/** Các dòng mốc ngày hiển thị trong Thông tin chung. */
export function buildGarageCaseGeneralMilestoneRows(
  record: GarageCaseListItem,
  hideVehicle: boolean,
  editing: boolean,
  row: (
    key: string,
    fallback: string,
    value: DrawerRowConfig["value"],
    extra?: Partial<DrawerRowConfig>,
  ) => DrawerRowConfig,
  editInput: (
    key: GarageCaseHeaderKey,
    fallbackLabel: string,
  ) => React.ReactNode | undefined,
): DrawerRowConfig[] {
  return MILESTONE_DATES.map(([key, fallback]) =>
    row(key, fallback, editInput(key, fallback) ?? formatDayTime(record[key]), {
      hidden: !hideVehicle && !record[key] && !editing,
    }),
  );
}
