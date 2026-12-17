import React, { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { V2StandardTable } from "@/v2/shared/components/organisms/v2-standard-table";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import {
  filterGarageCases,
  calculateFunnelStatusCounts,
  groupCasesByVehicle,
  countDistinctVehicles,
} from "./GarageCasesTableTab.helper";
import { useCategoryFilter } from "./GarageCasesTableTab.hook";
import { GarageCasesTableTitleExtra } from "./GarageCasesTableTab.titleExtra";
import { GarageVehicleCasesExpanded } from "./GarageVehicleCasesExpanded";
import { buildGarageCaseFilterTabs } from "./GarageCasesTableTab.subtabs";
import { createGarageCasesColumns } from "./GarageCasesTableTab.columns";
import { GarageCasesTableToolbar } from "./GarageCasesTableToolbar";
import type {
  GarageCasesTableTabProps,
  GarageCaseDetailRow,
} from "./GarageCasesTableTab.type";

export const GarageCasesTableTab: React.FC<GarageCasesTableTabProps> = ({
  cases,
  onOpenCaseDetail,
  showProfitMetrics = false,
  classification,
  funnelCounts,
  isFunnelScope,
  initialCategoryFilter,
  vehicleTotal,
  fillHeight = false,
  debtType = "receivables",
  onDebtTypeChange,
}) => {
  const { t } = useTranslation(["garage", "debts", "common"]);
  const isFunnelMode = Boolean(
    isFunnelScope || (classification && classification !== "ALL"),
  );

  const { categoryFilter, setCategoryFilter } = useCategoryFilter({
    initialCategoryFilter,
    showProfitMetrics,
    isFunnelMode,
  });
  const [search, setSearch] = useState("");
  const isPayable = !showProfitMetrics && debtType === "payables";

  const funnelStatusCounts = useMemo(
    () => calculateFunnelStatusCounts(cases),
    [cases],
  );

  const { filteredCases, totalRemaining, totalBilled } = useMemo(
    () =>
      filterGarageCases(cases, {
        showProfitMetrics,
        isPayable,
        categoryFilter,
        search,
        isFunnelStatusFilter: isFunnelMode,
      }),
    [cases, showProfitMetrics, isPayable, categoryFilter, search, isFunnelMode],
  );

  // Checkpoint: mỗi hàng một XE (gom các lệnh đã lọc); công nợ giữ nguyên hàng theo phiếu.
  const rows = useMemo(
    () =>
      showProfitMetrics ? groupCasesByVehicle(filteredCases) : filteredCases,
    [showProfitMetrics, filteredCases],
  );

  const columns = useMemo(
    () =>
      createGarageCasesColumns({
        isPayable,
        onOpenCaseDetail,
        showProfitMetrics,
        t,
      }),
    [isPayable, onOpenCaseDetail, showProfitMetrics, t],
  );

  const filterTabs = useMemo(
    () =>
      buildGarageCaseFilterTabs({
        isFunnelMode,
        showProfitMetrics,
        isPayable,
        cases,
        t,
        funnelCounts,
        funnelStatusCounts,
      }),
    [
      isFunnelMode,
      showProfitMetrics,
      isPayable,
      cases,
      t,
      funnelCounts,
      funnelStatusCounts,
    ],
  );

  const sectionTitle = showProfitMetrics
    ? t("cases.title.periodCases", "Danh sách vụ việc dịch vụ trong kỳ")
    : isPayable
      ? t(
          "debts.detailDrawer.unpaidPayableCases",
          "Danh sách phiếu còn phải chi",
        )
      : t(
          "debts.detailDrawer.unpaidReceivableCases",
          "Danh sách phiếu còn phải thu",
        );

  return (
    <div
      className={
        fillHeight
          ? "flex flex-col gap-3 flex-1 min-h-0"
          : "flex flex-col gap-3"
      }
    >
      <GarageCasesTableToolbar
        filterTabs={filterTabs}
        categoryFilter={categoryFilter}
        onCategoryChange={setCategoryFilter}
        search={search}
        onSearchChange={setSearch}
        debtType={showProfitMetrics ? undefined : debtType}
        onDebtTypeChange={onDebtTypeChange}
        fillHeight={fillHeight}
      />

      <DrawerSection
        title={sectionTitle}
        titleExtra={
          <GarageCasesTableTitleExtra
            showProfitMetrics={showProfitMetrics}
            rowCount={rows.length}
            caseCount={filteredCases.length}
            loadedVehicles={countDistinctVehicles(cases)}
            vehicleTotal={vehicleTotal}
            totalBilled={totalBilled}
            totalRemaining={totalRemaining}
            t={t}
          />
        }
        collapsible
        defaultCollapsed={false}
        fillHeight={fillHeight}
        className={fillHeight ? "mb-0" : undefined}
      >
        <V2StandardTable<GarageCaseDetailRow>
          tableId="garage-cases-detail-table"
          mode="client"
          columns={columns}
          items={rows}
          getRowKey={(row) => row.rowKey}
          canExpandRow={(row) => (row.childCases?.length ?? 0) > 1}
          renderExpandedRow={(row) => (
            <GarageVehicleCasesExpanded
              row={row}
              onOpenCaseDetail={onOpenCaseDetail}
              showProfitMetrics={showProfitMetrics}
              t={t}
            />
          )}
          initialQuery={{ pageSize: 10, page: 1 }}
          className={fillHeight ? "flex-1 min-h-0" : undefined}
          emptyLabel={t(
            "cases.emptyLabel",
            "Không có vụ việc nào phù hợp với bộ lọc",
          )}
        />
      </DrawerSection>
    </div>
  );
};
