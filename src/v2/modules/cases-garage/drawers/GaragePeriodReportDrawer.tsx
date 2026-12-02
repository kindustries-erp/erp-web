import "../garagePeriodReport.locale";
import {
  FileSpreadsheet,
  RefreshCw,
  V2Button,
} from "@/v2/shared/components/atoms";
import { V2ExportConditionSection } from "@/v2/shared/components/molecules/v2-export-condition-section";
import { V2ExportHistoryList } from "@/v2/shared/components/molecules/v2-export-history-list";
import { V2ExportExcelDrawer } from "@/v2/shared/components/organisms/v2-export-excel-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { PERIOD_REPORT_SECTIONS } from "../domain/periodReport.type";
import { useGaragePeriodReportDrawer } from "./GaragePeriodReportDrawer.hook";

export interface GaragePeriodReportDrawerProps {
  onClose: () => void;
}

/** Xuất Excel báo cáo kỳ garage (6 mục như V1) từ tab Tổng quan; file gồm mọi chi nhánh. */
export function GaragePeriodReportDrawer({
  onClose,
}: GaragePeriodReportDrawerProps) {
  const { t } = useV2Translation();
  const vm = useGaragePeriodReportDrawer();
  const { period, history } = vm;

  return (
    <V2ExportExcelDrawer
      open
      onClose={onClose}
      title={t("v2.garagePeriodReport.title", "Xuất Excel báo cáo kỳ")}
      subtitle={t("v2.garagePeriodReport.subtitle")}
      icon={<FileSpreadsheet className="h-4 w-4" />}
      columnGroups={vm.sectionGroups}
      selectedColumns={vm.sections}
      defaultColumns={[...PERIOD_REPORT_SECTIONS]}
      onColumnsChange={vm.setSections}
      columnsTitle={t("v2.garagePeriodReport.sectionsTitle", "Mục báo cáo")}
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
          exportMode="by-period"
          onExportModeChange={period.setExportMode}
          showModeSelector={false}
          starting={vm.starting}
          startDisabled={vm.sections.length === 0}
          onStart={vm.start}
        />
      }
    />
  );
}
