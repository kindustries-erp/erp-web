import {
  Copy,
  Eye,
  FileSpreadsheet,
  History,
  Pencil,
  PictureInPicture2,
  RefreshCw,
  Scale,
} from "lucide-react";
import type { V2RowAction, V2RowActionGroup } from "@/v2/shared/types/v2-table";
import type { CashflowManagementRow } from "../../../api/dtos/cashflowManagement.dto";
import type { CashflowDrawerTab } from "../../../drawers/cashflow-management-drawer/CashflowManagementDrawer.nav.hook";

type Translate = (key: string, fallback?: string) => string;

export interface BuildCashflowRowActionsParams {
  t: Translate;
  canUpdate: boolean;
  canReadInvoices: boolean;
  canReconcile: boolean;
  onOpenDetail: (
    row: CashflowManagementRow,
    options?: { tab?: CashflowDrawerTab; mode?: "view" | "edit" },
  ) => void;
  onOpenMiniView?: (row: CashflowManagementRow) => void;
  onCopyCode: (code: string) => void;
  onOpenExport: () => void;
  onOpenReconcile?: () => void;
}

const k = (key: string) => `v2.cashflowManagement.rowActions.${key}`;

/**
 * Menu dòng sao kê / sổ quỹ V2: chia 3 nhóm `Tra cứu`, `Thao tác`, `Tiện ích`,
 * lọc hành động theo quyền hiện hành.
 */
export const buildCashflowManagementRowActions =
  ({
    t,
    canUpdate,
    canReadInvoices,
    canReconcile,
    onOpenDetail,
    onOpenMiniView,
    onCopyCode,
    onOpenExport,
    onOpenReconcile,
  }: BuildCashflowRowActionsParams) =>
  (row: CashflowManagementRow): V2RowActionGroup[] => {
    const code = row.referenceNumber || row.voucherCode;

    const lookupItems: V2RowAction[] = [
      {
        label: t(k("viewDetail"), "Chi tiết giao dịch"),
        icon: <Eye className="h-3.5 w-3.5" />,
        onClick: () => onOpenDetail(row, { tab: "detail", mode: "view" }),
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
        label: t(k("viewNetoff"), "Đối soát & liên kết hóa đơn"),
        icon: <Scale className="h-3.5 w-3.5" />,
        onClick: () => onOpenDetail(row, { tab: "netoff", mode: "view" }),
      },
      ...(canReadInvoices
        ? [
            {
              label: t(k("viewHistory"), "Lịch sử cấn trừ"),
              icon: <History className="h-3.5 w-3.5" />,
              onClick: () =>
                onOpenDetail(row, { tab: "history", mode: "view" }),
            },
          ]
        : []),
      ...(code
        ? [
            {
              label: t(k("copyCode"), "Sao chép mã giao dịch"),
              icon: <Copy className="h-3.5 w-3.5" />,
              onClick: () => onCopyCode(code),
            },
          ]
        : []),
    ];

    const actionItems: V2RowAction[] = [];
    if (canUpdate) {
      actionItems.push({
        label: t(k("editLabels"), "Chỉnh sửa nhãn quản lý"),
        icon: <Pencil className="h-3.5 w-3.5" />,
        onClick: () => onOpenDetail(row, { tab: "detail", mode: "edit" }),
      });
    }

    const toolItems: V2RowAction[] = [
      {
        label: t(k("exportExcel"), "Xuất Excel"),
        icon: <FileSpreadsheet className="h-3.5 w-3.5" />,
        onClick: onOpenExport,
      },
      ...(canReconcile && onOpenReconcile
        ? [
            {
              label: t(k("reconcileAuto"), "Đối soát tự động"),
              icon: <RefreshCw className="h-3.5 w-3.5" />,
              onClick: onOpenReconcile,
            },
          ]
        : []),
    ];

    return [
      {
        groupLabel: t(k("lookupGroup"), "Tra cứu"),
        items: lookupItems,
      },
      ...(actionItems.length
        ? [
            {
              groupLabel: t(k("actionsGroup"), "Thao tác"),
              items: actionItems,
            },
          ]
        : []),
      {
        groupLabel: t(k("toolsGroup"), "Tiện ích"),
        items: toolItems,
      },
    ];
  };
