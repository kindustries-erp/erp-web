import "../locales/invoicesSync.locale";
import * as React from "react";
import {
  Download,
  FileCheck2,
  FileText,
  KeyRound,
  Link2,
  RefreshCw,
} from "lucide-react";
import { V2Button, V2Dropdown, V2SplitButton } from "@/v2/shared/components";
import type { V2DropdownGroup } from "@/v2/shared/components";

type Translate = (key: string, fallback?: string) => string;

export type InvoiceHeaderOverlay =
  | "sync"
  | "exportExcel"
  | "exportFiles"
  | "portalLogin"
  | "originalPdf"
  | "matchAdjustments";

export interface InvoiceHeaderActionsProps {
  t: Translate;
  canUpdate: boolean;
  /** Số dòng đang chọn; > 0 và có quyền sửa thì hiện nút "Phân loại (n)" */
  selectedCount: number;
  onBulkCategory: () => void;
  onOpen: (overlay: InvoiceHeaderOverlay) => void;
  /** Có lượt đồng bộ đang chạy (kể cả chạy nền, cron): icon xoay kèm chấm báo */
  syncRunning?: boolean;
}

const icon = "h-4 w-4";

const RunningSyncIcon: React.FC<{ label: string }> = ({ label }) => (
  <span
    className="relative inline-flex"
    title={label}
    data-testid="invoices-sync-running"
  >
    <RefreshCw className={`${icon} animate-spin`} />
    <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-success animate-pulse" />
    <span className="sr-only">{label}</span>
  </span>
);

/**
 * Nút chia đôi của trang hóa đơn: nút chính "Đồng bộ"; menu nhóm "Tra cứu" (Xuất Excel, Xuất PDF)
 * và nhóm "Thao tác" (Đăng nhập Cổng Thuế, Đồng bộ & tải PDF gốc NCC, Ghép hóa đơn điều chỉnh) cần quyền sửa.
 * Không có quyền sửa thì nút chỉ mở menu "Thêm thao tác".
 */
export const InvoiceHeaderActions: React.FC<InvoiceHeaderActionsProps> = ({
  t,
  canUpdate,
  selectedCount,
  onBulkCategory,
  onOpen,
  syncRunning = false,
}) => {
  const k = (key: string, fallback: string) =>
    t(`v2.invoicesSync.header.${key}`, fallback);
  const groups: V2DropdownGroup[] = [
    {
      groupLabel: k("groupLookup", "Tra cứu"),
      items: [
        {
          key: "export-excel",
          label: k("exportExcel", "Xuất Excel"),
          icon: <Download className={icon} />,
          onClick: () => onOpen("exportExcel"),
        },
        {
          key: "export-files",
          label: k("exportFiles", "Xuất PDF"),
          icon: <FileText className={icon} />,
          onClick: () => onOpen("exportFiles"),
        },
      ],
    },
    {
      groupLabel: k("groupActions", "Thao tác"),
      hidden: !canUpdate,
      items: [
        {
          key: "portal-login",
          label: k("portalLogin", "Đăng nhập Cổng Thuế"),
          icon: <KeyRound className={icon} />,
          onClick: () => onOpen("portalLogin"),
        },
        {
          key: "original-pdf",
          label: k("originalPdf", "Đồng bộ & tải PDF gốc NCC"),
          icon: <FileCheck2 className={icon} />,
          onClick: () => onOpen("originalPdf"),
        },
        {
          key: "match-adjustments",
          label: k("matchAdjustments", "Ghép hóa đơn điều chỉnh"),
          icon: <Link2 className={icon} />,
          onClick: () => onOpen("matchAdjustments"),
        },
      ],
    },
  ];

  return (
    <div className="flex items-center gap-2">
      {canUpdate && selectedCount > 0 ? (
        <V2Button size="sm" variant="outline" onClick={onBulkCategory}>
          {t("v2.invoices.bulkCategory.action", "Phân loại")} ({selectedCount})
        </V2Button>
      ) : null}
      <V2SplitButton
        testId={canUpdate ? "invoices-sync" : "invoices-actions"}
        label={canUpdate ? k("sync", "Đồng bộ") : k("more", "Thêm thao tác")}
        icon={
          !canUpdate ? undefined : syncRunning ? (
            <RunningSyncIcon
              label={t(
                "v2.invoicesSync.runs.indicator",
                "Đang có lượt đồng bộ chạy",
              )}
            />
          ) : (
            <RefreshCw className={icon} />
          )
        }
        onClick={canUpdate ? () => onOpen("sync") : undefined}
        className="min-h-[44px] sm:min-h-0"
        renderMenu={(trigger) => (
          <V2Dropdown groups={groups} trigger={trigger} align="end" />
        )}
      />
    </div>
  );
};
InvoiceHeaderActions.displayName = "InvoiceHeaderActions";
