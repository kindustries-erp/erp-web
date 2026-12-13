import type * as React from "react";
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

const MILESTONE_DATES: ReadonlyArray<
  [key: MilestoneDateKey, fallback: string]
> = [
  ["receivedAt", "Ngày tiếp nhận"],
  ["startedAt", "Bắt đầu sửa"],
  ["expectedCompletionAt", "Dự kiến xong"],
  ["completedAt", "Hoàn thành"],
  ["deliveredAt", "Giao xe"],
];

/** Các dòng mốc ngày và chẩn đoán hiển thị trong Thông tin chung. */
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
  return [
    ...MILESTONE_DATES.map(([key, fallback]) =>
      row(
        key,
        fallback,
        editInput(key, fallback) ?? formatDayTime(record[key]),
        {
          hidden: !hideVehicle && !record[key] && !editing,
        },
      ),
    ),
    row(
      "diagnosis",
      "Chẩn đoán",
      editInput("diagnosis", "Chẩn đoán") ?? record.diagnosis,
      { multiline: 3, hidden: !hideVehicle && !record.diagnosis && !editing },
    ),
  ];
}
