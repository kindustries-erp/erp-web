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
import type { GarageCashflowListFilter } from "../../api/dtos/garageCashflow.dto";
import "../../garageCashflow.locale";
import { CASHFLOW_EXPORT_COLUMNS } from "./GarageCashflowExportDrawer.helper";
import { useGarageCashflowExportDrawer } from "./GarageCashflowExportDrawer.hook";

export interface GarageCashflowExportDrawerProps {
  onClose: () => void;
  /** Bộ lọc của tab đang xem */
  filter: GarageCashflowListFilter;
  /** Tên tab đang xem, hiện ở phần tóm tắt điều kiện */
  scopeLabel: string;
  /** Query bảng đang xem, cho chế độ "Theo filter hiện tại" */
  tableQuery: V2TableQuery | null;
}

const NOOP = () => undefined;

/** Xuất Excel phiếu thu chi garage. Cột cố định theo API nên chỉ hiển thị, không chọn. */
export function GarageCashflowExportDrawer({
  onClose,
  filter,
  scopeLabel,
  tableQuery,
}: GarageCashflowExportDrawerProps) {
  const { t } = useV2Translation();
  const vm = useGarageCashflowExportDrawer(filter, scopeLabel, tableQuery);
  const { period, history } = vm;
  const columns = [...CASHFLOW_EXPORT_COLUMNS];
  const columnGroups = [
    {
      key: "list",
      label: t("v2.garageCashflow.export.groupColumns"),
      columns: columns.map((key) => ({
        key,
        label: t(`v2.cashflowVouchers.fields.${key}`, key),
      })),
    },
  ];

  return (
    <V2ExportExcelDrawer
      open
      onClose={onClose}
      title={t("v2.garageCashflow.export.title")}
      subtitle={t("v2.garageCashflow.export.subtitle")}
      icon={<FileSpreadsheet className="h-4 w-4" />}
      columnGroups={columnGroups}
      selectedColumns={columns}
      defaultColumns={columns}
      onColumnsChange={NOOP}
      columnsTitle={t("v2.garageCashflow.export.columnsTitle")}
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
