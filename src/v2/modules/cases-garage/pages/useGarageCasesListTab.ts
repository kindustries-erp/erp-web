import * as React from "react";
import {
  getGarageCaseRowClassName,
  useGarageCaseTableViews,
  type GarageCaseListItem,
} from "@/v2/core/cases-garage";
import type { V2ModuleListTab } from "@/v2/shared/components/templates/v2-module-page/V2ModulePage.type";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { GarageCaseSourceSwitch } from "../components/garage-case-source-switch";
import { toCaseListParams } from "../api/caseListParams";
import { useCasesListQuery } from "../api/queries/useCasesListQuery";
import type { CaseListParams } from "../domain/caseQuery.type";
import { useGarageCaseDefaultFilter } from "../hooks/useGarageCaseDefaultFilter";
import { useGarageCaseOpenParam } from "../hooks/useGarageCaseOpenParam";
import { useGarageCaseStatusGroup } from "../hooks/useGarageCaseStatusGroup";
import type { GarageCasesListTabConfig } from "./garageCasesListTab.config";
import type { GarageCasesToolbarSync } from "./garageCasesTab.actions";
import { buildGarageCasesListToolbar } from "./garageCasesTab.toolbar";
import { useGarageCaseEinvoiceModal } from "./useGarageCaseEinvoiceModal";
import { useGarageCasesListColumns } from "./useGarageCasesListColumns";
import type { GarageCasesListShared } from "./useGarageCasesListShared";

export interface GarageCasesListTabInput {
  config: GarageCasesListTabConfig;
  shared: GarageCasesListShared;
  onOpenExport: () => void;
  onOpenGuide?: () => void;
  /** Mở đối chiếu thu chi bằng Excel cho một phiếu; bỏ trống khi không có quyền. */
  onOpenReconcile?: (item: GarageCaseListItem) => void;
  /** Mở đối chiếu theo kỳ từ menu toolbar; bỏ trống khi không có quyền. */
  onOpenReconcilePeriod?: () => void;
  /** Nút chính đồng bộ KGara (tab Phiếu dịch vụ OJ khi TK2 đang bật và có quyền). */
  sync?: GarageCasesToolbarSync;
}

export interface GarageCasesListTab {
  tab: V2ModuleListTab<GarageCaseListItem>;
  /** Tham số bảng đang gửi lên API; bảng chưa mở lần nào thì chỉ có `caseSource`. */
  getTableParams: () => CaseListParams;
  /** Hộp hóa đơn nháp Viettel mở từ menu dòng (khi `config.allowEinvoice`). */
  overlay: React.ReactNode;
}

/** Một tab danh sách phiếu (Phiếu dịch vụ hoặc Phiếu dịch vụ OJ): cột, chế độ xem, dữ liệu và thao tác. */
export function useGarageCasesListTab({
  config,
  shared,
  onOpenExport,
  onOpenGuide,
  onOpenReconcile,
  onOpenReconcilePeriod,
  sync,
}: GarageCasesListTabInput): GarageCasesListTab {
  const { t } = useV2Translation();
  const canUpdate = useV2HasPermission({
    collection: V2ErpResource.GARAGE,
    action: V2ErpAction.UPDATE,
  });
  const canCreate = useV2HasPermission({
    collection: V2ErpResource.GARAGE,
    action: V2ErpAction.CREATE,
  });
  const { openNew } = useGarageCaseOpenParam();
  const views = useGarageCaseTableViews(config.tableId);
  const { statusGroup, setStatusGroup } = useGarageCaseStatusGroup(
    config.tabKey,
  );
  const { initialQuery, rememberQuery, resetKey } = useGarageCaseDefaultFilter(
    config.tabKey,
    statusGroup,
    config.hasDefaultFilter,
  );
  const [selectedKeys, setSelectedKeys] = React.useState<string[]>([]);
  React.useEffect(() => {
    setSelectedKeys([]);
  }, [resetKey]);
  const { caseSource } = config;
  const tableParams = React.useRef<CaseListParams>({ caseSource });
  const getTableParams = React.useCallback(() => tableParams.current, []);
  const { openCompare, bulkVoucher, onListError } = shared;
  const {
    rememberRows,
    openVoucher,
    canCreate: canCreateVoucher,
  } = bulkVoucher;
  const einvoice = useGarageCaseEinvoiceModal();
  const { columns, leadInfo, rowActions, onRowClick, fetchOptions } =
    useGarageCasesListColumns({
      caseSource,
      shared,
      canUpdate,
      canCreate,
      onOpenReconcile,
      onOpenEinvoice: config.allowEinvoice
        ? einvoice.onOpenEinvoice
        : undefined,
    });

  const toolbar = React.useMemo(
    () =>
      buildGarageCasesListToolbar({
        t,
        viewModes: views.viewModes,
        statusGroup,
        setStatusGroup,
        selectedKeys,
        openCompare,
        voucher: { canCreate: canCreateVoucher, onCreate: openVoucher },
        create: config.allowCreate
          ? { canCreate, onCreate: () => openNew() }
          : undefined,
        sync,
        onOpenExport,
        onOpenGuide,
        onOpenReconcile: onOpenReconcilePeriod,
      }),
    [
      t,
      views.viewModes,
      statusGroup,
      setStatusGroup,
      selectedKeys,
      openCompare,
      canCreateVoucher,
      openVoucher,
      config.allowCreate,
      canCreate,
      openNew,
      sync,
      onOpenExport,
      onOpenGuide,
      onOpenReconcilePeriod,
    ],
  );

  const tab: V2ModuleListTab<GarageCaseListItem> = React.useMemo(
    () => ({
      key: config.tabKey,
      resetKey,
      initialQuery,
      label: t(config.labelKey, config.labelFallback),
      kind: "list",
      table: {
        tableId: config.tableId,
        columns,
        getRowKey: (row) => row.id,
        getRowClassName: getGarageCaseRowClassName,
        leadInfo,
        rowActions,
        onRowClick,
        mode: "server",
        fetchOptions,
        preferencesStorage: views.preferencesStorage,
        viewPresetStorage: views.viewPresetStorage,
        emptyLabel: t("v2.garageCasesPage.empty", "Không có phiếu dịch vụ nào"),
        enableRowSelection: true,
        selectedKeys,
        onSelectionChange: setSelectedKeys,
        selectionSummary: { primaryKey: "totalAmountWithTax" },
        toolbar,
        toolbarExtra: React.createElement(GarageCaseSourceSwitch),
      },
      useData: (query) => {
        React.useEffect(() => rememberQuery(query), [query]);
        const params = React.useMemo(
          () => toCaseListParams(query, statusGroup, caseSource),
          [query],
        );
        React.useEffect(() => {
          tableParams.current = params;
        }, [params]);
        const data = useCasesListQuery(
          query,
          onListError,
          statusGroup,
          caseSource,
        );
        React.useEffect(() => rememberRows(data.items), [data.items]);
        return data;
      },
    }),
    [
      config.tabKey,
      config.labelKey,
      config.labelFallback,
      config.tableId,
      caseSource,
      statusGroup,
      initialQuery,
      rememberQuery,
      resetKey,
      t,
      columns,
      leadInfo,
      rowActions,
      onRowClick,
      fetchOptions,
      views.preferencesStorage,
      views.viewPresetStorage,
      selectedKeys,
      toolbar,
      onListError,
      rememberRows,
    ],
  );

  return { tab, getTableParams, overlay: einvoice.overlay };
}
