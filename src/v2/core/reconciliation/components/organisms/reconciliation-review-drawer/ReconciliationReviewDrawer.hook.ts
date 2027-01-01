import * as React from "react";
import {
  countConflicts,
  countWarnings,
} from "../../../domain/rules/reconciliationChange.rule";
import {
  defaultExpandedGroups,
  filterReview,
  reviewRowSelectable,
  reviewTabCounts,
  rowsToChangeIds,
  selectedRowIds,
} from "../../../domain/rules/reconciliationReview.rule";
import type {
  ReconciliationReviewGroup,
  ReconciliationReviewTab,
} from "../../../domain/types/reconciliationReview.types";
import type { ReconciliationReviewDrawerProps } from "./ReconciliationReviewDrawer.type";

type Input = Pick<
  ReconciliationReviewDrawerProps,
  "review" | "changes" | "selected" | "onSelectionChange"
>;

/** Tab lọc, nhóm đang mở, dòng đang xem, chọn dòng ↔ chọn thay đổi. */
export function useReconciliationReviewDrawer({
  review,
  changes,
  selected,
  onSelectionChange,
}: Input) {
  const [tab, setTab] = React.useState<ReconciliationReviewTab>("all");
  const [expanded, setExpanded] = React.useState<string[]>(() =>
    defaultExpandedGroups(review, changes),
  );
  const [activeRowId, setActiveRowId] = React.useState<string | null>(null);
  React.useEffect(() => {
    setTab("all");
    setExpanded(defaultExpandedGroups(review, changes));
    setActiveRowId(null);
  }, [review]);

  const groups = React.useMemo(() => filterReview(review, tab), [review, tab]);
  const tabCounts = React.useMemo(() => reviewTabCounts(review), [review]);
  const selectedRows = React.useMemo(
    () => selectedRowIds(review, selected),
    [review, selected],
  );
  const activeRow = React.useMemo(
    () =>
      review.groups.flatMap((g) => g.rows).find((r) => r.id === activeRowId) ??
      null,
    [review, activeRowId],
  );

  /** Bảng con của một nhóm đổi chọn: giữ dòng của nhóm khác, bỏ dòng chỉ xem. */
  const setGroupSelection = (
    group: ReconciliationReviewGroup,
    keys: string[],
  ) => {
    const visible = new Set(group.rows.map((r) => r.id));
    const picked = new Set(keys);
    const kept = selectedRows.filter((id) => !visible.has(id));
    const added = group.rows
      .filter((r) => picked.has(r.id) && reviewRowSelectable(r))
      .map((r) => r.id);
    onSelectionChange(rowsToChangeIds(review, [...kept, ...added], changes));
  };

  /** Đổi tab: tab lọc mở hết nhóm còn lại; về "Tất cả" thì chỉ mở nhóm cần xem kỹ. */
  const changeTab = (next: ReconciliationReviewTab) => {
    setTab(next);
    setExpanded(
      next === "all"
        ? defaultExpandedGroups(review, changes)
        : filterReview(review, next).map((g) => g.key),
    );
  };

  return {
    tab,
    setTab: changeTab,
    groups,
    tabCounts,
    expanded,
    setExpanded,
    activeRow,
    setActiveRowId,
    selectedRows,
    setGroupSelection,
    conflicts: countConflicts(changes, selected),
    warnings: countWarnings(changes, selected),
  };
}
