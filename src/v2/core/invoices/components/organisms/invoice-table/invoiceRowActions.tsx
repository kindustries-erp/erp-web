import {
  Building2,
  Copy,
  Download,
  Eye,
  Info,
  Pencil,
  PictureInPicture2,
  Scale,
  Settings,
  Trash2,
} from "lucide-react";
import type { V2RowAction, V2RowActionGroup } from "@/v2/shared/types/v2-table";
import {
  shouldShowInvoiceLookupAction,
  type InvoiceDetailMode,
  type InvoiceDetailTabKey,
  type InvoiceDirection,
  type InvoiceRow,
} from "@/v2/core/invoices";
import type { InvoiceTranslateFn } from "./invoiceShape.columns";

export interface BuildInvoiceRowActionsParams {
  t: InvoiceTranslateFn;
  direction: InvoiceDirection;
  canUpdate: boolean;
  canDelete: boolean;
  onOpenDetail: (
    row: InvoiceRow,
    mode: InvoiceDetailMode,
    tab: InvoiceDetailTabKey,
  ) => void;
  onOpenMiniView?: (row: InvoiceRow) => void;
  onCopyInvoiceNo?: (invoiceNo: string, row: InvoiceRow) => void;
  onDownloadXml: (row: InvoiceRow) => void;
  onDownloadPdf: (row: InvoiceRow) => void;
  onOpenNetOff: (row: InvoiceRow) => void;
  onRequestDelete: (row: InvoiceRow) => void;
  onOpenConfig: (direction: InvoiceDirection) => void;
}

/**
 * Menu dòng hóa đơn V2: giữ đầy đủ 3 nhóm `Tra cứu`, `Thao tác`, `Cấu hình` như V1,
 * lọc hành động theo quyền và trạng thái hóa đơn.
 */
export const buildInvoiceRowActions =
  ({
    t,
    direction,
    canUpdate,
    canDelete,
    onOpenDetail,
    onOpenMiniView,
    onCopyInvoiceNo,
    onDownloadXml,
    onDownloadPdf,
    onOpenNetOff,
    onRequestDelete,
    onOpenConfig,
  }: BuildInvoiceRowActionsParams) =>
  (row: InvoiceRow): V2RowActionGroup[] => {
    const isCancelled = row.status === "CANCELLED";
    const isDraft = row.status === "DRAFT";
    const hasPdf =
      Boolean(row.pdfFileKey) ||
      (row.attachmentCount ?? 0) > 0 ||
      row.pdfSource === "provider_original" ||
      row.pdfSource === "manual_upload";

    const lookupItems: V2RowAction[] = [
      {
        label: t("v2.invoices.actions.detail", "Chi tiết hóa đơn"),
        icon: <Eye className="h-3.5 w-3.5" />,
        onClick: () => onOpenDetail(row, "view", "info"),
      },
      ...(onOpenMiniView
        ? [
            {
              label: t("v2.miniView.openFromRow", "Mở Mini View"),
              icon: <PictureInPicture2 className="h-3.5 w-3.5" />,
              onClick: () => onOpenMiniView(row),
            },
          ]
        : []),
      {
        label: t(
          "v2.invoices.actions.partnerDetail",
          "Chi tiết theo đối tượng",
        ),
        icon: <Building2 className="h-3.5 w-3.5" />,
        onClick: () => onOpenDetail(row, "view", "partner"),
      },
    ];

    if (shouldShowInvoiceLookupAction(direction, row)) {
      lookupItems.push({
        label: t("v2.invoices.actions.lookupInfo", "Thông tin tra cứu"),
        icon: <Info className="h-3.5 w-3.5" />,
        onClick: () => onOpenDetail(row, "view", "info"),
      });
    }
    if (onCopyInvoiceNo && row.invoiceNo) {
      lookupItems.push({
        label: t("v2.invoices.actions.copyInvoiceNo", "Sao chép số hóa đơn"),
        icon: <Copy className="h-3.5 w-3.5" />,
        onClick: () => onCopyInvoiceNo(row.invoiceNo, row),
      });
    }

    const actionItems: V2RowAction[] = [];
    if (canUpdate) {
      actionItems.push({
        label: t("v2.invoices.actions.edit", "Chỉnh sửa"),
        icon: <Pencil className="h-3.5 w-3.5" />,
        disabled: isCancelled,
        disabledReason: isCancelled
          ? t(
              "v2.invoices.actions.editCancelledReason",
              "Hóa đơn đã hủy không thể chỉnh sửa",
            )
          : undefined,
        onClick: () => onOpenDetail(row, "edit", "info"),
      });
    }
    if (row.xmlFileKey) {
      actionItems.push({
        label: t("v2.invoices.actions.downloadXml", "Tải XML"),
        icon: <Download className="h-3.5 w-3.5" />,
        onClick: () => onDownloadXml(row),
      });
    }
    if (hasPdf) {
      actionItems.push({
        label: t("v2.invoices.actions.downloadPdf", "Tải PDF"),
        icon: <Download className="h-3.5 w-3.5" />,
        onClick: () => onDownloadPdf(row),
      });
    }
    if (canUpdate && !isCancelled) {
      actionItems.push({
        label: t("v2.invoices.actions.netOff", "Đối soát dòng tiền"),
        icon: <Scale className="h-3.5 w-3.5" />,
        onClick: () => onOpenNetOff(row),
      });
    }
    if (canDelete && isDraft) {
      actionItems.push({
        label: t("v2.invoices.actions.delete", "Xóa"),
        icon: <Trash2 className="h-3.5 w-3.5" />,
        variant: "danger",
        onClick: () => onRequestDelete(row),
      });
    }

    const configGroup: V2RowActionGroup = {
      groupLabel: t("v2.invoices.actionGroups.config", "Cấu hình"),
      items: [
        {
          label:
            direction === "IN"
              ? t("v2.invoices.actions.configIn", "Cấu hình hóa đơn mua vào")
              : t("v2.invoices.actions.configOut", "Cấu hình hóa đơn bán ra"),
          icon: <Settings className="h-3.5 w-3.5" />,
          onClick: () => onOpenConfig(direction),
        },
      ],
    };

    return [
      {
        groupLabel: t("v2.invoices.actionGroups.lookup", "Tra cứu"),
        items: lookupItems,
      },
      ...(actionItems.length
        ? [
            {
              groupLabel: t("v2.invoices.actionGroups.actions", "Thao tác"),
              items: actionItems,
            },
          ]
        : []),
      configGroup,
    ];
  };
