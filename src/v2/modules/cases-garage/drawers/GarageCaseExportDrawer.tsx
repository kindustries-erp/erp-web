import "../garageCaseExport.locale";
import {
  FileSpreadsheet,
  RefreshCw,
  V2Button,
} from "@/v2/shared/components/atoms";
import { V2ExportConditionSection } from "@/v2/shared/components/molecules/v2-export-condition-section";
import { V2ExportHistoryList } from "@/v2/shared/components/molecules/v2-export-history-list";
import { V2ExportExcelDrawer } from "@/v2/shared/components/organisms/v2-export-excel-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { CaseListParams } from "../domain/caseQuery.type";
import { CASE_EXPORT_DEFAULT_COLUMNS } from "./GarageCaseExportDrawer.columns.config";
import { useGarageCaseExportDrawer } from "./GarageCaseExportDrawer.hook";
import { GarageCaseExportPeriodExtras } from "./GarageCaseExportPeriodExtras";

export interface GarageCaseExportDrawerProps {
  onClose: () => void;
  /** Tham số bảng đang xem, dùng cho chế độ "Theo filter hiện tại". */
  tableParams: CaseListParams;
}

/** Xuất Excel bảng kê phiếu dịch vụ; trang không chọn chi nhánh nên file gồm mọi chi nhánh. */
export function GarageCaseExportDrawer({
  onClose,
  tableParams,
}: GarageCaseExportDrawerProps) {
  const { t } = useV2Translation();
  const vm = useGarageCaseExportDrawer(tableParams);
  const { period, history } = vm;

  return (
    <V2ExportExcelDrawer
      open
      onClose={onClose}
      title={t("v2.garageCaseExport.title", "Xuất Excel bảng kê phiếu dịch vụ")}
      subtitle={t(
        "v2.garageCaseExport.subtitle",
        "Tạo file theo kỳ hoặc theo bộ lọc của bảng và tải lại file đã tạo.",
      )}
      icon={<FileSpreadsheet className="h-4 w-4" />}
      columnGroups={vm.columnGroups}
      selectedColumns={vm.selectedColumns}
      defaultColumns={CASE_EXPORT_DEFAULT_COLUMNS}
      onColumnsChange={vm.setSelectedColumns}
      columnsTitle={t("v2.exportExcel.columnSelector.title", "Cột xuất Excel")}
      historyTitle={t("v2.exportExcel.history.title", "Lịch sử xuất file")}
      historyExtra={
        <V2Button
          size="icon-xs"
          variant="ghost"
          aria-label={t("v2.exportExcel.history.refresh", "Làm mới lịch sử")}
          disabled={history.loading}
          onClick={history.refresh}
        >
          <RefreshCw
            className={
              history.loading ? "h-3.5 w-3.5 animate-spin" : "h-3.5 w-3.5"
            }
          />
        </V2Button>
      }
      history={
        <V2ExportHistoryList
          items={history.items}
          isLoading={history.loading}
          emptyLabel={t(
            "v2.exportExcel.history.empty",
            "Chưa có file xuất nào",
          )}
          downloadLabel={t("v2.exportExcel.history.download", "Tải file")}
          downloadingLabel={t(
            "v2.exportExcel.history.downloading",
            "Đang tải...",
          )}
          downloadingId={history.downloadingId}
          onDownload={history.download}
          page={history.page}
          pageSize={history.pageSize}
          total={history.total}
          onPageChange={history.setPage}
          onPageSizeChange={history.setPageSize}
        />
      }
      conditions={
        <V2ExportConditionSection
          {...period}
          onExportModeChange={period.setExportMode}
          filterSummaryRows={vm.filterSummaryRows}
          filterCount={vm.filterCount}
          starting={vm.starting}
          startDisabled={vm.selectedColumns.length === 0}
          onStart={vm.start}
        >
          {period.exportMode === "by-period" ? (
            <GarageCaseExportPeriodExtras
              value={vm.extras}
              onChange={vm.setExtras}
              classificationOptions={vm.classificationOptions}
            />
          ) : null}
        </V2ExportConditionSection>
      }
    />
  );
}
