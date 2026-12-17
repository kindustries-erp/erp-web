import type { DebtDirection, DebtListFilter } from "@/v2/core/debts";
import {
  FileSpreadsheet,
  RefreshCw,
  V2Button,
  V2Text,
} from "@/v2/shared/components/atoms";
import { V2ExportConditionSection } from "@/v2/shared/components/molecules/v2-export-condition-section";
import { V2ExportHistoryList } from "@/v2/shared/components/molecules/v2-export-history-list";
import { V2RadioCardGroup } from "@/v2/shared/components/molecules/v2-radio-card-group";
import { V2ExportExcelDrawer } from "@/v2/shared/components/organisms/v2-export-excel-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { V2TableQuery } from "@/v2/shared/types/v2-table";
import {
  DEBTS_GARAGE_EXPORT_KINDS,
  type DebtsGarageExportKind,
} from "../../api/debtsGarageExportApi";
import "../../debtsGarage.locale";
import {
  DEBT_EXPORT_DIRECTIONS,
  debtExportColumnKeys,
} from "./DebtExportDrawer.helper";
import { useDebtExportDrawer } from "./DebtExportDrawer.hook";
import { DEBT_EXPORT_NO_PERIOD } from "./DebtExportDrawer.period";

export interface DebtExportDrawerProps {
  onClose: () => void;
  /** File chọn sẵn khi mở (theo tab đang xem) */
  initialKind: DebtsGarageExportKind;
  /** Cách gộp và phạm vi đang chọn trên trang */
  filter: DebtListFilter;
  /** Query bảng mới nhất theo chiều nợ, cho bộ lọc hiện tại */
  queries: Partial<Record<DebtDirection, V2TableQuery>>;
}

const NOOP = () => undefined;

/** Xuất Excel công nợ garage theo bộ lọc đang xem. Cột cố định theo API nên chỉ hiển thị. */
export function DebtExportDrawer({
  onClose,
  initialKind,
  filter,
  queries,
}: DebtExportDrawerProps) {
  const { t } = useV2Translation();
  const vm = useDebtExportDrawer(initialKind, filter, queries);
  const { history } = vm;
  const columnGroups = DEBT_EXPORT_DIRECTIONS[vm.kind].map((direction) => ({
    key: direction,
    label: t(`v2.debts.direction.${direction}`),
    columns: debtExportColumnKeys(direction, filter.groupBy).map((key) => ({
      key: `${direction}.${key}`,
      label: t(`v2.debts.${key}`),
    })),
  }));
  const columns = columnGroups.flatMap((g) => g.columns.map((c) => c.key));

  return (
    <V2ExportExcelDrawer
      open
      onClose={onClose}
      title={t("v2.debtsGarage.export.title")}
      subtitle={t("v2.debtsGarage.export.subtitle")}
      icon={<FileSpreadsheet className="h-4 w-4" />}
      columnGroups={columnGroups}
      selectedColumns={columns}
      defaultColumns={columns}
      onColumnsChange={NOOP}
      columnsTitle={t("v2.debtsGarage.export.columnsTitle")}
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
          {...DEBT_EXPORT_NO_PERIOD}
          exportMode="by-current-filter"
          showModeSelector={false}
          onExportModeChange={NOOP}
          filterSummaryRows={vm.filterSummaryRows}
          filterCount={vm.filterCount}
          starting={vm.starting}
          onStart={() => void vm.start()}
        >
          <div className="space-y-1.5">
            <V2Text variant="label">
              {t("v2.debtsGarage.export.kindLabel")}
            </V2Text>
            <V2RadioCardGroup
              name="debt-export-kind"
              ariaLabel={t("v2.debtsGarage.export.kindLabel")}
              options={DEBTS_GARAGE_EXPORT_KINDS.map((value) => ({
                value,
                label: t(`v2.debtsGarage.export.kinds.${value}`),
                description: t(`v2.debtsGarage.export.kindHints.${value}`),
              }))}
              value={vm.kind}
              onValueChange={vm.changeKind}
            />
          </div>
        </V2ExportConditionSection>
      }
    />
  );
}
