import { useCallback, useMemo } from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "./garageCaseEntry.locale";
import {
  GARAGE_LINE_TYPE_PARTS,
  GARAGE_LINE_TYPE_SERVICE,
  garageLineGroupOf,
  type GarageCaseEntryLineDraft,
} from "./garageCaseEntryLines.helper";

const FALLBACK = {
  [GARAGE_LINE_TYPE_SERVICE]: "Dịch vụ",
  [GARAGE_LINE_TYPE_PARTS]: "Phụ tùng",
} as const;

/** Tiêu đề nhóm Dịch vụ / Phụ tùng kèm số dòng, dùng cho bảng hạng mục khi xem. */
export function useGarageLineGroup(rows: readonly GarageCaseEntryLineDraft[]) {
  const { t } = useV2Translation();
  const serviceCount = useMemo(
    () =>
      rows.filter((row) => garageLineGroupOf(row) === GARAGE_LINE_TYPE_SERVICE)
        .length,
    [rows],
  );
  return useCallback(
    (row: GarageCaseEntryLineDraft) => {
      const key = garageLineGroupOf(row);
      const count =
        key === GARAGE_LINE_TYPE_SERVICE
          ? serviceCount
          : rows.length - serviceCount;
      const label = t(`v2.garageCaseEntry.lineGroups.${key}`, FALLBACK[key]);
      return { key, label: `${label} (${count})` };
    },
    [rows, serviceCount, t],
  );
}
