import * as React from "react";
import {
  DEBT_AGING_HORIZONS,
  debtGroupByOptions,
  parseDebtExcessKind,
  type DebtAgingHorizon,
  type DebtDirection,
  type DebtExcessKind,
  type DebtGroupBy,
} from "@/v2/core/debts";
import { useV2SearchParams } from "@/v2/shared/hooks/useV2SearchParams";
import { updateV2SearchParams } from "@/v2/shared/utils/v2Url";
import type { SelectedDebtGroup } from "../../types/debtsGarage.types";

/**
 * `group=[<chiều nợ>:]<cách gộp>:<khóa nhóm>`, chiều nợ bỏ đi khi trùng `tab`.
 * `groupLabel` là tiêu đề khi khác khóa nhóm.
 */
const GROUP = "group";
const GROUP_LABEL = "groupLabel";
const HORIZON = "horizon";
const EXCESS = "excess";

const DIRECTIONS: readonly string[] = ["receivable", "payable"];

const parseGroup = (
  raw: string | null,
  label: string | null,
  tab: string | null,
): SelectedDebtGroup | null => {
  const parts = (raw ?? "").split(":");
  // Link cũ ghi chiều nợ viết hoa.
  const explicit = DIRECTIONS.includes(parts[0].toLowerCase());
  const side = explicit ? parts.shift()!.toLowerCase() : (tab ?? "");
  const direction = side.toUpperCase() as DebtDirection;
  const [groupBy = "", ...rest] = parts;
  const groupKey = rest.join(":");
  const valid =
    DIRECTIONS.includes(side) &&
    (debtGroupByOptions(direction) as readonly string[]).includes(groupBy) &&
    !!groupKey;
  return valid
    ? {
        direction,
        groupBy: groupBy as DebtGroupBy,
        groupKey,
        label: label ?? groupKey,
      }
    : null;
};

/**
 * Drawer công nợ đang mở nằm trên URL (nhóm, mốc tuổi nợ hoặc loại thu/chi vượt) nên tải lại và gửi link vẫn mở đúng.
 * Mở bằng push để nút Back đóng lại; đóng bằng replace.
 */
export function useGarageDebtsDrawerParams() {
  const params = useV2SearchParams();
  const rawGroup = params.get(GROUP);
  const rawLabel = params.get(GROUP_LABEL);
  const rawHorizon = params.get(HORIZON);
  const tab = params.get("tab");
  const excess = parseDebtExcessKind(params.get(EXCESS));

  const selectedGroup = React.useMemo(
    () => parseGroup(rawGroup, rawLabel, tab),
    [rawGroup, rawLabel, tab],
  );
  const horizon = (DEBT_AGING_HORIZONS as readonly string[]).includes(
    rawHorizon ?? "",
  )
    ? (rawHorizon as DebtAgingHorizon)
    : null;

  const setSelectedGroup = React.useCallback(
    (group: SelectedDebtGroup | null) =>
      updateV2SearchParams(
        (search) => {
          search.delete(GROUP);
          search.delete(GROUP_LABEL);
          if (!group) return;
          const { direction, groupBy, groupKey, label } = group;
          const side = direction.toLowerCase();
          const prefix = search.get("tab") === side ? "" : `${side}:`;
          search.set(GROUP, `${prefix}${groupBy}:${groupKey}`);
          if (label !== groupKey) search.set(GROUP_LABEL, label);
        },
        group ? "push" : "replace",
      ),
    [],
  );

  const setHorizon = React.useCallback(
    (next: DebtAgingHorizon | null) =>
      updateV2SearchParams(
        (search) => {
          if (next) search.set(HORIZON, next);
          else search.delete(HORIZON);
        },
        next ? "push" : "replace",
      ),
    [],
  );

  const setExcess = React.useCallback(
    (next: DebtExcessKind | null) =>
      updateV2SearchParams(
        (search) => {
          if (next) search.set(EXCESS, next);
          else search.delete(EXCESS);
        },
        next ? "push" : "replace",
      ),
    [],
  );

  /** Đóng mọi drawer công nợ đang mở. */
  const closeDrawers = React.useCallback(
    () =>
      updateV2SearchParams((search) => {
        for (const key of [GROUP, GROUP_LABEL, HORIZON, EXCESS])
          search.delete(key);
      }, "replace"),
    [],
  );

  return {
    selectedGroup,
    setSelectedGroup,
    horizon,
    setHorizon,
    excess,
    setExcess,
    closeDrawers,
  };
}
