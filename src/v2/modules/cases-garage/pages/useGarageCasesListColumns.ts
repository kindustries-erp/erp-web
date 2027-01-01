import * as React from "react";
import {
  GarageCaseColumnKey,
  buildGarageCaseColumns,
  buildGarageCaseLeadInfo,
  buildGarageCaseRowActions,
  type GarageCaseListItem,
} from "@/v2/core/cases-garage";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2MiniViewStore } from "@/v2/shared/stores/useV2MiniViewStore";
import type { V2FetchOptionsParams } from "@/v2/shared/types/v2-table";
import { casesApi } from "../api/casesApi";
import { useCaseConfigOptionsQuery } from "../api/queries/useCaseConfigOptionsQuery";
import { GarageCasePaymentDetails } from "../components/garage-case-payment-details";
import type { GarageCaseSource } from "../domain/caseQuery.type";
import {
  GarageCaseDrawerTab,
  useGarageCaseOpenParam,
} from "../hooks/useGarageCaseOpenParam";
import type { GarageCasesListShared } from "./useGarageCasesListShared";

const OPTIONS_PAGE_SIZE = 20;

export interface GarageCasesListColumnsInput {
  caseSource: GarageCaseSource;
  shared: Pick<
    GarageCasesListShared,
    "printRow" | "saveConfig" | "isSavingConfig"
  >;
  canUpdate: boolean;
  canCreate: boolean;
  /** Mở đối chiếu thu chi bằng Excel cho một phiếu; bỏ trống khi không có quyền. */
  onOpenReconcile?: (item: GarageCaseListItem) => void;
  /** Mở hóa đơn nháp Viettel của phiếu (menu dòng, chỉ phiếu kết thúc có xuất hóa đơn). */
  onOpenEinvoice?: (item: GarageCaseListItem) => void;
}

const miniSubtitle = (item: GarageCaseListItem) =>
  [item.licensePlate, item.customerName].filter(Boolean).join(" · ");

/** Cột, menu thao tác dòng, nhấp đúp và tùy chọn lọc cột của bảng phiếu (dùng cho mọi tab danh sách). */
export function useGarageCasesListColumns({
  caseSource,
  shared,
  canUpdate,
  canCreate,
  onOpenReconcile,
  onOpenEinvoice,
}: GarageCasesListColumnsInput) {
  const { t, locale } = useV2Translation();
  const { open, openClone } = useGarageCaseOpenParam();
  const categories = useCaseConfigOptionsQuery().data?.categories;
  const { printRow, saveConfig, isSavingConfig } = shared;

  /** Tab không xuất hóa đơn Viettel (phiếu OJ) thì bỏ luôn cột HĐ Viettel. */
  const hasEinvoice = Boolean(onOpenEinvoice);

  const columns = React.useMemo(
    () =>
      buildGarageCaseColumns({
        t,
        locale,
        categories: categories ?? [],
        canUpdate,
        isSaving: isSavingConfig,
        onOpenDetail: (item) => open(item.id),
        renderPaymentDetails: (item, scope) =>
          React.createElement(GarageCasePaymentDetails, {
            caseId: item.id,
            scope,
          }),
        onOpenFinancials: (item) =>
          open(item.id, { tab: GarageCaseDrawerTab.FINANCIALS }),
        onChangeConfig: (item, payload) => saveConfig({ id: item.id, payload }),
      }).filter(
        ({ key }) => hasEinvoice || key !== GarageCaseColumnKey.EINVOICES,
      ),
    [
      t,
      locale,
      categories,
      canUpdate,
      isSavingConfig,
      open,
      saveConfig,
      hasEinvoice,
    ],
  );

  const leadInfo = React.useMemo(
    () => buildGarageCaseLeadInfo({ t, locale, categories: categories ?? [] }),
    [t, locale, categories],
  );

  const rowActions = React.useMemo(
    () =>
      buildGarageCaseRowActions({
        t,
        canUpdate,
        onOpenDetail: (item) => open(item.id),
        onOpenMiniView: (item) =>
          useV2MiniViewStore.getState().openMiniView({
            docType: "garage_case",
            recordId: item.id,
            title: item.caseCode,
            subtitle: miniSubtitle(item),
            statusLabel: item.statusName ?? item.status,
          }),
        onOpenMiniCanvas: (item) =>
          useV2MiniViewStore.getState().openMiniView({
            docType: "traceability_canvas",
            recordId: item.id,
            title: `${t("v2.traceability.drawerTitle", "Chứng từ liên kết")}: ${item.caseCode}`,
            subtitle: miniSubtitle(item),
            width: 520,
            height: 380,
            extraProps: { sourceType: "garage_case" },
          }),
        onOpenEdit: (item) => open(item.id, { edit: true }),
        onOpenFinancials: (item) =>
          open(item.id, { tab: GarageCaseDrawerTab.FINANCIALS }),
        canCreate,
        onClone: (item) => openClone(item.id),
        onReconcile: onOpenReconcile,
        onCreateEinvoice: onOpenEinvoice,
        onPrint: (item, kind) => {
          void printRow(item, kind);
        },
      }),
    [
      t,
      canUpdate,
      canCreate,
      open,
      openClone,
      printRow,
      onOpenReconcile,
      onOpenEinvoice,
    ],
  );

  const onRowClick = React.useCallback(
    (row: GarageCaseListItem) => open(row.id),
    [open],
  );

  const fetchOptions = React.useCallback(
    (opts: V2FetchOptionsParams) =>
      casesApi.columnOptions({
        column: opts.columnKey,
        search: opts.search,
        page: opts.pageParam,
        pageSize: OPTIONS_PAGE_SIZE,
        filters: opts.filtersStr,
        tableSearch: opts.tableSearch,
        caseSource,
      }),
    [caseSource],
  );

  return { columns, leadInfo, rowActions, onRowClick, fetchOptions };
}
