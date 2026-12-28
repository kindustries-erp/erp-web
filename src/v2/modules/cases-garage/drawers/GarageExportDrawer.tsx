import "../garageCaseExport.locale";
import "../garagePeriodReport.locale";
import {
  FileSpreadsheet,
  RefreshCw,
  V2Button,
  V2Text,
} from "@/v2/shared/components/atoms";
import { V2MultiCombobox } from "@/v2/shared/components/molecules";
import { V2ExportConditionSection } from "@/v2/shared/components/molecules/v2-export-condition-section";
import { V2ExportHistoryList } from "@/v2/shared/components/molecules/v2-export-history-list";
import { V2ExportExcelDrawer } from "@/v2/shared/components/organisms/v2-export-excel-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { CaseListParams } from "../domain/caseQuery.type";
import { PERIOD_REPORT_SECTIONS } from "../domain/periodReport.type";
import { CASE_EXPORT_DEFAULT_COLUMNS } from "./GarageCaseExportDrawer.columns.config";
import { GarageCaseExportPeriodExtras } from "./GarageCaseExportPeriodExtras";
import {
  useGarageExportDrawer,
  type GarageExportKind,
} from "./GarageExportDrawer.hook";
import { GarageExportKindField } from "./GarageExportKindField";

export interface GarageExportDrawerProps {
  onClose: () => void;
  /** Loại báo cáo chọn sẵn khi mở; người dùng đổi được ngay trong drawer. */
  defaultKind?: GarageExportKind;
  /** Tham số bảng đang xem (tab Phiếu dịch vụ), dùng cho chế độ "Theo filter hiện tại". */
  tableParams?: CaseListParams;
}

/** Drawer Xuất Excel báo cáo Garage hợp nhất (Báo cáo theo kỳ, Bảng kê phiếu dịch vụ, Báo cáo lợi nhuận). */
export function GarageExportDrawer({
  onClose,
  defaultKind = "period",
  tableParams,
}: GarageExportDrawerProps) {
  const { t } = useV2Translation();
  const vm = useGarageExportDrawer({ defaultKind, tableParams });
  const { isPeriod, isProfit, casesVm, periodVm, profitVm, activeHistory } = vm;

  const sectionOptions = PERIOD_REPORT_SECTIONS.map((key) => ({
    value: key,
    label: t(`v2.garagePeriodReport.sections.${key}`, key),
  }));

  const topContent = (
    <div className="space-y-3">
      <GarageExportKindField value={vm.kind} onChange={vm.setKind} />

      {isPeriod ? (
        <div className="space-y-1.5">
          <V2Text variant="label">
            {t("v2.garagePeriodReport.groupTitle", "Nội dung báo cáo")}
          </V2Text>
          <V2MultiCombobox
            options={sectionOptions}
            value={periodVm.sections}
            onValueChange={periodVm.setSections}
            placeholder={t(
              "v2.garagePeriodReport.groupTitle",
              "Nội dung báo cáo",
            )}
            searchable={false}
          />
          <V2Text variant="caption" color="muted">
            {t(
              "v2.garagePeriodReport.periodHint",
              "Chọn một hoặc nhiều mục báo cáo kỳ.",
            )}
          </V2Text>
        </div>
      ) : (
        <V2Text variant="caption" color="muted">
          {isProfit
            ? t(
                "v2.garagePeriodReport.profitDescription",
                "Doanh thu, chi phí, lãi gộp từng phiếu đã hoàn thành, cộng theo tháng hoàn thành. Không gồm phiếu OJ.",
              )
            : t(
                "v2.garagePeriodReport.casesDescription",
                "Xuất bảng kê chi tiết từng phiếu dịch vụ theo kỳ hoặc theo bộ lọc đang xem.",
              )}
        </V2Text>
      )}
    </div>
  );

  return (
    <V2ExportExcelDrawer
      open
      onClose={onClose}
      title={t(
        "v2.garagePeriodReport.unifiedTitle",
        "Xuất Excel báo cáo Garage",
      )}
      subtitle={t(
        "v2.garagePeriodReport.unifiedSubtitle",
        "Chọn loại báo cáo rồi chọn kỳ. Dù mở từ tab nào, cùng loại và cùng kỳ sẽ ra cùng một file. Tải lại file đã tạo trong 24 tiếng",
      )}
      icon={<FileSpreadsheet className="h-4 w-4" />}
      showColumnSelector={vm.kind === "cases"}
      columnGroups={casesVm.columnGroups}
      selectedColumns={casesVm.selectedColumns}
      defaultColumns={CASE_EXPORT_DEFAULT_COLUMNS}
      onColumnsChange={casesVm.setSelectedColumns}
      columnsTitle={t("v2.exportExcel.columnSelector.title", "Cột xuất Excel")}
      historyTitle={t("v2.exportExcel.history.title", "Lịch sử xuất file")}
      historyExtra={
        <V2Button
          size="icon-xs"
          variant="ghost"
          aria-label={t("v2.exportExcel.history.refresh", "Làm mới lịch sử")}
          disabled={activeHistory.loading}
          onClick={activeHistory.refresh}
        >
          <RefreshCw
            className={
              activeHistory.loading ? "h-3.5 w-3.5 animate-spin" : "h-3.5 w-3.5"
            }
          />
        </V2Button>
      }
      history={
        <V2ExportHistoryList
          items={activeHistory.items}
          isLoading={activeHistory.loading}
          emptyLabel={t(
            "v2.exportExcel.history.empty",
            "Chưa có file xuất nào",
          )}
          downloadLabel={t("v2.exportExcel.history.download", "Tải file")}
          downloadingLabel={t(
            "v2.exportExcel.history.downloading",
            "Đang tải...",
          )}
          downloadingId={activeHistory.downloadingId}
          onDownload={activeHistory.download}
          page={activeHistory.page}
          pageSize={activeHistory.pageSize}
          total={activeHistory.total}
          onPageChange={activeHistory.setPage}
          onPageSizeChange={activeHistory.setPageSize}
        />
      }
      conditions={
        isPeriod ? (
          <V2ExportConditionSection
            topContent={topContent}
            {...periodVm.period}
            exportMode="by-period"
            onExportModeChange={periodVm.period.setExportMode}
            allowCurrentFilter={false}
            starting={periodVm.starting}
            startDisabled={periodVm.sections.length === 0}
            onStart={periodVm.start}
          >
            <V2Text variant="caption" color="muted">
              {t(
                "v2.garagePeriodReport.baselineNote",
                "Đã thu, đã chi theo ngày giao dịch phiếu thu chi xưởng; nợ còn mở và tuổi nợ tính đến ngày xuất; kết quả kinh doanh tính theo tháng chứa ngày kết thúc kỳ.",
              )}
            </V2Text>
          </V2ExportConditionSection>
        ) : isProfit ? (
          <V2ExportConditionSection
            topContent={topContent}
            {...profitVm.period}
            exportMode="by-period"
            onExportModeChange={profitVm.period.setExportMode}
            showModeSelector={false}
            starting={profitVm.starting}
            onStart={profitVm.start}
          />
        ) : (
          <V2ExportConditionSection
            topContent={topContent}
            {...casesVm.period}
            onExportModeChange={casesVm.period.setExportMode}
            allowCurrentFilter={vm.allowCurrentFilter}
            filterSummaryRows={casesVm.filterSummaryRows}
            filterCount={casesVm.filterCount}
            starting={casesVm.starting}
            startDisabled={casesVm.selectedColumns.length === 0}
            onStart={casesVm.start}
          >
            {casesVm.period.exportMode === "by-period" ? (
              <GarageCaseExportPeriodExtras
                value={casesVm.extras}
                onChange={casesVm.setExtras}
                classificationOptions={casesVm.classificationOptions}
              />
            ) : null}
          </V2ExportConditionSection>
        )
      }
    />
  );
}
