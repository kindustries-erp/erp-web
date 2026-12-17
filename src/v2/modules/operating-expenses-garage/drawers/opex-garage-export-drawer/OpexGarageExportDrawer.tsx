import type { OperatingExpenseListFilter } from "@/v2/core/operating-expenses";
import {
  FileSpreadsheet,
  RefreshCw,
  V2Button,
} from "@/v2/shared/components/atoms";
import { V2ExportConditionSection } from "@/v2/shared/components/molecules/v2-export-condition-section";
import { V2ExportHistoryList } from "@/v2/shared/components/molecules/v2-export-history-list";
import { V2ExportExcelDrawer } from "@/v2/shared/components/organisms/v2-export-excel-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import "../../opexGarage.locale";
import { OPEX_EXPORT_COLUMNS } from "./OpexGarageExportDrawer.helper";
import { useOpexGarageExportDrawer } from "./OpexGarageExportDrawer.hook";

export interface OpexGarageExportDrawerProps {
  onClose: () => void;
  /** Nhóm chi phí của tab đang xem */
  filter: OperatingExpenseListFilter;
  /** Query bảng đang xem, cho chế độ "Theo filter hiện tại" */
  tableQuery: V2TableQuery | null;
}

const COLUMN_LABEL: Record<string, string> = {
  categoryCode: "v2.opexGarage.export.categoryCode",
  fromVoucher: "v2.opexGarage.export.fromVoucher",
};
const NOOP = () => undefined;

/** Xuất Excel bảng kê chi phí garage. Cột cố định theo API nên chỉ hiển thị, không chọn. */
export function OpexGarageExportDrawer({
  onClose,
  filter,
  tableQuery,
}: OpexGarageExportDrawerProps) {
  const { t } = useV2Translation();
  const vm = useOpexGarageExportDrawer(filter, tableQuery);
  const { period, history } = vm;
  const columns = [...OPEX_EXPORT_COLUMNS];
  const columnGroups = [
    {
      key: "list",
      label: t("v2.opexGarage.export.groupColumns"),
      columns: columns.map((key) => ({
        key,
        label: t(
          COLUMN_LABEL[key] ?? `v2.operatingExpenses.fields.${key}`,
          key,
        ),
      })),
    },
  ];

  return (
    <V2ExportExcelDrawer
      open
      onClose={onClose}
      title={t("v2.opexGarage.export.title")}
      subtitle={t("v2.opexGarage.export.subtitle")}
      icon={<FileSpreadsheet className="h-4 w-4" />}
      columnGroups={columnGroups}
      selectedColumns={columns}
      defaultColumns={columns}
      onColumnsChange={NOOP}
      columnsTitle={t("v2.opexGarage.export.columnsTitle")}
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
          onStart={() => void vm.start()}
        />
      }
    />
  );
}
