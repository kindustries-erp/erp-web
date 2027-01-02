import {
  Ban,
  Download,
  Eye,
  FileCheck2,
  GitCompare,
  Undo2,
} from "lucide-react";
import type { V2RowActionGroup } from "@/v2/shared/types/v2-table";
import type { ReconciliationTranslate } from "../../../domain/rules/reconciliationText.rule";
import {
  canCompareBatch,
  canDiscardBatch,
  canDownloadResult,
  canViewBatch,
} from "../../../domain/rules/reconciliationHistory.rule";
import type { ReconciliationBatch } from "../../../domain/types/reconciliation.types";
import type { ReconciliationHistoryProps } from "./ReconciliationHistory.type";

const icon = "h-4 w-4";

/** Thao tác một dòng lịch sử: xem, so với lần trước, tải file, file kết quả, bỏ lô chờ, hoàn tác lô đã áp. */
export function buildHistoryActions(
  row: ReconciliationBatch,
  props: ReconciliationHistoryProps,
  k: ReconciliationTranslate,
  ask: {
    discard: (batch: ReconciliationBatch) => void;
    revert: (batch: ReconciliationBatch) => void;
  },
): V2RowActionGroup[] {
  const items: V2RowActionGroup["items"] = [];
  if (props.onView && canViewBatch(row)) {
    items.push({
      label: k("history.view"),
      icon: <Eye aria-hidden className={icon} />,
      onClick: () => props.onView?.(row),
    });
  }
  if (props.onCompare && canCompareBatch(row)) {
    items.push({
      label: k("compare.previous"),
      icon: <GitCompare aria-hidden className={icon} />,
      onClick: () => props.onCompare?.(row, null),
    });
  }
  // Lô làm trên web không có file để tải lại.
  if (row.channel !== "WEB") {
    items.push({
      label: k("history.download"),
      icon: <Download aria-hidden className={icon} />,
      onClick: () => props.onDownload(row),
      disabled: !row.fileName,
    });
  }
  if (props.onDownloadResult && canDownloadResult(row)) {
    items.push({
      label: k("history.downloadResult"),
      icon: <FileCheck2 aria-hidden className={icon} />,
      onClick: () => props.onDownloadResult?.(row),
    });
  }
  if (props.onDiscard && props.canRevert && canDiscardBatch(row)) {
    items.push({
      label: k("history.discard"),
      icon: <Ban aria-hidden className={icon} />,
      onClick: () => ask.discard(row),
      variant: "danger",
    });
  }
  if (props.canRevert && row.kind === "UPLOAD" && row.status === "APPLIED") {
    items.push({
      label: k("history.revert"),
      icon: <Undo2 aria-hidden className={icon} />,
      onClick: () => ask.revert(row),
      variant: "danger",
    });
  }
  return items.length ? [{ items }] : [];
}
