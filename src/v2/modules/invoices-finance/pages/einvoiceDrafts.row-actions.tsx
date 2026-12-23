import {
  ExternalLink,
  Eye,
  FilePenLine,
  Receipt,
  RefreshCw,
} from "lucide-react";
import type { V2RowAction, V2RowActionGroup } from "@/v2/shared/types/v2-table";
import {
  EinvoiceDraftSource,
  EinvoiceDraftStatus,
  type EinvoiceDraftRow,
} from "../domain/einvoiceDraft.type";

export interface EinvoiceDraftRowActionOptions {
  tr: (key: string) => string;
  canUpdate: boolean;
  onPdf: (row: EinvoiceDraftRow) => void;
  onRefresh: (row: EinvoiceDraftRow) => void;
  onOpenInvoice: (invoiceId: string) => void;
  /** Cập nhật hoặc tạo lại nháp nhập tay. */
  onEdit: (row: EinvoiceDraftRow) => void;
  /** Mở hộp nháp của phiếu garage; không có khi thiếu quyền hoặc tầng app không ghép. */
  onOpenCase?: (target: { caseId: string; caseCode: string }) => void;
}

const icon = "h-4 w-4";

/** Menu dòng của bảng Hóa đơn nháp theo trạng thái và nguồn của nháp. */
export function buildEinvoiceDraftRowActions(
  row: EinvoiceDraftRow,
  options: EinvoiceDraftRowActionOptions,
): V2RowActionGroup[] {
  const { tr, canUpdate, onOpenCase } = options;
  const failed = row.status === EinvoiceDraftStatus.FAILED;
  const denied = {
    disabled: !canUpdate,
    disabledReason: canUpdate ? undefined : tr("noPermission"),
  };
  const { financeInvoiceId } = row;
  const items: V2RowAction[] = [
    {
      label: tr("action.pdf"),
      icon: <Eye className={icon} />,
      onClick: () => options.onPdf(row),
    },
  ];
  if (!failed)
    items.push(
      {
        label: tr("action.portal"),
        icon: <ExternalLink className={icon} />,
        onClick: () =>
          void window.open(
            row.editUrl ?? row.portalUrl,
            "_blank",
            "noreferrer",
          ),
      },
      {
        label: tr("action.refresh"),
        icon: <RefreshCw className={icon} />,
        onClick: () => options.onRefresh(row),
        ...denied,
      },
    );
  if (financeInvoiceId)
    items.push({
      label: tr("action.openInvoice"),
      icon: <Receipt className={icon} />,
      onClick: () => options.onOpenInvoice(financeInvoiceId),
    });
  if (row.manual && (failed || row.status === EinvoiceDraftStatus.SENT))
    items.push({
      label: tr(failed ? "action.retry" : "action.replace"),
      icon: <FilePenLine className={icon} />,
      onClick: () => options.onEdit(row),
      ...denied,
    });
  if (row.documentType === EinvoiceDraftSource.GARAGE_CASE && onOpenCase)
    items.push({
      label: tr("action.openCase"),
      icon: <FilePenLine className={icon} />,
      onClick: () =>
        onOpenCase({
          caseId: row.documentId,
          caseCode: row.documentCode ?? "",
        }),
    });
  return [{ items }];
}
