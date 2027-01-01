import { V2Badge, V2Text } from "@/v2/shared/components";
import type { V2Column } from "@/v2/shared/components/organisms/v2-standard-table/V2StandardTable.type";
import { TableColumnAlign } from "@/v2/shared/types/v2-table";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import type { ReconciliationTranslate } from "../../../domain/rules/reconciliationText.rule";
import { reviewRelinkKind } from "../../../domain/rules/reconciliationReview.rule";
import type { ReconciliationChange } from "../../../domain/types/reconciliation.types";
import type {
  ReconciliationReviewGroup,
  ReconciliationReviewRow,
} from "../../../domain/types/reconciliationReview.types";
import { ReconciliationReviewMessages } from "../../molecules/reconciliation-review-messages";
import { ReconciliationReviewStatusBadge } from "../../molecules/reconciliation-review-status-badge";
import type { ReconciliationReviewView } from "./ReconciliationReviewDrawer.type";

/** Cột dòng cha: một nhóm (vd. một chứng từ cha) và số lỗi, cảnh báo, thay đổi. */
export function buildReviewGroupColumns(
  text: ReconciliationTranslate,
): V2Column<ReconciliationReviewGroup>[] {
  const k = (key: string, v?: Record<string, unknown>) =>
    text(`review.group.${key}`, v);
  return [
    {
      key: "code",
      label: k("code"),
      size: 170,
      mobileSlot: "title",
      cell: (g) => (
        <V2Text weight="medium" color={g.unresolved ? "warning" : "default"}>
          {g.unresolved ? k("unresolved") : g.code}
        </V2Text>
      ),
    },
    {
      key: "title",
      label: k("title"),
      size: 160,
      mobileSlot: "subtitle",
      cell: (g) => g.title,
    },
    {
      key: "subtitle",
      label: k("subtitle"),
      size: 220,
      mobileSlot: "meta",
      cell: (g) => g.subtitle,
    },
    {
      key: "amount",
      label: k("amount"),
      size: 140,
      align: TableColumnAlign.RIGHT,
      cell: (g) => (g.amount === null ? "" : formatAmount(g.amount)),
    },
    {
      key: "counts",
      label: k("counts"),
      size: 260,
      mobileSlot: "badge",
      cell: (g) => (
        <div className="flex flex-wrap gap-1">
          {g.counts.error > 0 && (
            <V2Badge size="xs" variant="destructive">
              {k("errors", { count: g.counts.error })}
            </V2Badge>
          )}
          {g.counts.warning > 0 && (
            <V2Badge size="xs" variant="warning">
              {k("warnings", { count: g.counts.warning })}
            </V2Badge>
          )}
          {g.counts.change > 0 && (
            <V2Badge size="xs" variant="success">
              {k("changes", { count: g.counts.change })}
            </V2Badge>
          )}
        </div>
      ),
    },
  ];
}

/** Cột dòng con: số dòng, sheet, trạng thái, cột nghiệp vụ của module, thông báo. */
export function buildReviewRowColumns(
  text: ReconciliationTranslate,
  view: ReconciliationReviewView,
  changes: ReconciliationChange[] = [],
): V2Column<ReconciliationReviewRow>[] {
  const k = (key: string) => text(`review.row.${key}`);
  const messages: V2Column<ReconciliationReviewRow> = {
    key: "messages",
    label: k("messages"),
    size: 320,
    mobileSlot: "subtitle",
    cell: (r) => <ReconciliationReviewMessages messages={r.messages} compact />,
  };
  return [
    {
      key: "rowNumber",
      label: k("rowNumber"),
      size: 70,
      align: TableColumnAlign.RIGHT,
      mobileSlot: "meta",
      cell: (r) => r.rowNumber ?? k("removed"),
    },
    {
      key: "sheet",
      label: k("sheet"),
      size: 100,
      cell: (r) => view.sheetLabel?.(r.sheet) ?? r.sheet,
    },
    {
      key: "status",
      label: k("status"),
      size: 140,
      mobileSlot: "badge",
      cell: (r) => (
        <ReconciliationReviewStatusBadge
          status={r.status}
          relink={reviewRelinkKind(r, changes)}
        />
      ),
    },
    ...(view.messagesFirst
      ? [messages, ...view.rowColumns]
      : [...view.rowColumns, messages]),
  ];
}

export const reviewRowClassName = (
  row: ReconciliationReviewRow,
  activeId: string | null,
): string | undefined => {
  if (row.id === activeId) return "bg-muted";
  if (row.status === "ERROR") return "bg-destructive/5";
  if (row.status === "WARNING") return "bg-warning-bg";
  return undefined;
};
