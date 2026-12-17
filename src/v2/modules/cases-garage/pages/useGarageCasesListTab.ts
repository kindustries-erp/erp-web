import * as React from "react";
import {
  buildGarageCaseColumns,
  buildGarageCaseRowActions,
  garageCaseStatusGroupItems,
  getGarageCaseRowClassName,
  useGarageCaseTableViews,
  type GarageCaseListItem,
} from "@/v2/core/cases-garage";
import type { V2ModuleListTab } from "@/v2/shared/components/templates/v2-module-page/V2ModulePage.type";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2MiniViewStore } from "@/v2/shared/stores/useV2MiniViewStore";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { casesApi } from "../api/casesApi";
import { GarageCasePaymentDetails } from "../components/garage-case-payment-details";
import { toCaseListParams } from "../api/caseListParams";
import { useCaseConfigMutation } from "../api/queries/useCaseConfigMutation";
import { useCaseConfigOptionsQuery } from "../api/queries/useCaseConfigOptionsQuery";
import { useCasesListQuery } from "../api/queries/useCasesListQuery";
import type { CaseListParams } from "../domain/caseQuery.type";
import {
  GarageCaseDrawerTab,
  useGarageCaseOpenParam,
} from "../hooks/useGarageCaseOpenParam";
import {
  GARAGE_CASES_TAB_KEY,
  useGarageCaseStatusGroup,
} from "../hooks/useGarageCaseStatusGroup";
import { useGarageCaseRowPrint } from "../hooks/useGarageCaseRowPrint";
import {
  buildGarageCasesBulkActions,
  buildGarageCasesToolbarCreate,
  MAX_COMPARE_CASES,
} from "./garageCasesTab.actions";
import {
  useGarageCasesBulkVoucher,
  type GarageCasesBulkVoucher,
} from "./useGarageCasesBulkVoucher";

export const GARAGE_CASES_TABLE_ID = "v2-garage-cases-table";
const OPTIONS_PAGE_SIZE = 20;

const toast = (title: string, variant: "success" | "destructive") =>
  useV2ToastStore.getState().showToast({ title, variant });

export interface GarageCasesListTabInput {
  onOpenExport: () => void;
  onOpenGuide?: () => void;
  /** Mở đối chiếu thu chi bằng Excel cho một phiếu; bỏ trống khi không có quyền. */
  onOpenReconcile?: (item: GarageCaseListItem) => void;
  /** Mở đối chiếu theo kỳ từ menu toolbar; bỏ trống khi không có quyền. */
  onOpenReconcilePeriod?: () => void;
}

export interface GarageCasesListTab {
  tab: V2ModuleListTab<GarageCaseListItem>;
  /** Tham số bảng đang gửi lên API; bảng chưa mở lần nào thì rỗng. */
  getTableParams: () => CaseListParams;
  /** Bộ điều khiển in A4 từ context menu của dòng. */
  rowPrinter: ReturnType<typeof useGarageCaseRowPrint>["printer"];
  /** Danh sách ID phiếu đang mở trong drawer so sánh 3 cột (null khi đóng). */
  compareIds: string[] | null;
  openCompare: (ids: string[]) => void;
  closeCompare: () => void;
  /** Tạo phiếu thu/chi từ các phiếu đang chọn (drawer thu chi do trang gắn). */
  bulkVoucher: GarageCasesBulkVoucher;
}

/** Cấu hình tab Phiếu dịch vụ: cột, chế độ xem, dữ liệu và thao tác trên dòng. */
export function useGarageCasesListTab({
  onOpenExport,
  onOpenGuide,
  onOpenReconcile,
  onOpenReconcilePeriod,
}: GarageCasesListTabInput): GarageCasesListTab {
  const { t, locale } = useV2Translation();
  const canUpdate = useV2HasPermission({
    collection: V2ErpResource.GARAGE,
    action: V2ErpAction.UPDATE,
  });
  const canCreate = useV2HasPermission({
    collection: V2ErpResource.GARAGE,
    action: V2ErpAction.CREATE,
  });
  const { open, openNew, openClone } = useGarageCaseOpenParam();
  const categories = useCaseConfigOptionsQuery().data?.categories;
  const views = useGarageCaseTableViews(GARAGE_CASES_TABLE_ID);
  const { statusGroup, setStatusGroup } = useGarageCaseStatusGroup();
  const [selectedKeys, setSelectedKeys] = React.useState<string[]>([]);
  const [compareIds, setCompareIds] = React.useState<string[] | null>(null);
  const openCompare = React.useCallback(
    (ids: string[]) => setCompareIds(ids.slice(0, MAX_COMPARE_CASES)),
    [],
  );
  const closeCompare = React.useCallback(() => setCompareIds(null), []);
  React.useEffect(() => {
    setSelectedKeys([]);
  }, [statusGroup]);
  const tableParams = React.useRef<CaseListParams>({});
  const getTableParams = React.useCallback(() => tableParams.current, []);
  const { printer: rowPrinter, printRow } = useGarageCaseRowPrint();
  const bulkVoucher = useGarageCasesBulkVoucher();
  const {
    rememberRows,
    openVoucher,
    canCreate: canCreateVoucher,
  } = bulkVoucher;

  const { save, isSaving } = useCaseConfigMutation({
    onSuccess: () =>
      toast(
        t("v2.garageCasesPage.toast.configSaved", "Đã lưu cấu hình phiếu"),
        "success",
      ),
    onError: (error) =>
      toast(
        extractV2ApiError(
          error,
          t(
            "v2.garageCasesPage.toast.configFailed",
            "Không lưu được cấu hình phiếu",
          ),
        ),
        "destructive",
      ),
  });

  const onListError = React.useCallback(
    (error: unknown) =>
      toast(
        extractV2ApiError(
          error,
          t(
            "v2.garageCasesPage.toast.loadFailed",
            "Không tải được danh sách phiếu",
          ),
        ),
        "destructive",
      ),
    [t],
  );

  const columns = React.useMemo(
    () =>
      buildGarageCaseColumns({
        t,
        locale,
        categories: categories ?? [],
        canUpdate,
        isSaving,
        onOpenDetail: (item) => open(item.id),
        renderPaymentDetails: (item, scope) =>
          React.createElement(GarageCasePaymentDetails, {
            caseId: item.id,
            scope,
          }),
        onOpenFinancials: (item) =>
          open(item.id, { tab: GarageCaseDrawerTab.FINANCIALS }),
        onChangeConfig: (item, payload) => save({ id: item.id, payload }),
      }),
    [t, locale, categories, canUpdate, isSaving, open, save],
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
            subtitle: [item.licensePlate, item.customerName]
              .filter(Boolean)
              .join(" · "),
            statusLabel: item.statusName ?? item.status,
          }),
        onOpenMiniCanvas: (item) =>
          useV2MiniViewStore.getState().openMiniView({
            docType: "traceability_canvas",
            recordId: item.id,
            title: `${t("v2.traceability.drawerTitle", "Chứng từ liên kết")}: ${item.caseCode}`,
            subtitle: [item.licensePlate, item.customerName]
              .filter(Boolean)
              .join(" · "),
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
        onPrint: (item, kind) => {
          void printRow(item, kind);
        },
      }),
    [t, canUpdate, canCreate, open, openClone, printRow, onOpenReconcile],
  );

  const handleRowDoubleClick = React.useCallback(
    (row: GarageCaseListItem) => open(row.id),
    [open],
  );

  const fetchOptions = React.useCallback(
    ({
      columnKey,
      search,
      pageParam,
      filtersStr,
    }: {
      columnKey: string;
      search: string;
      pageParam: number;
      filtersStr?: string;
    }) =>
      casesApi.columnOptions({
        column: columnKey,
        search,
        page: pageParam,
        pageSize: OPTIONS_PAGE_SIZE,
        filters: filtersStr,
      }),
    [],
  );

  const toolbar = React.useMemo(
    () => ({
      search: {
        placeholder: t(
          "v2.garageCasesPage.search.placeholder",
          "Tìm số chứng từ, biển số, số khung, khách hàng, SĐT, số tiền…",
        ),
      },
      filterPanel: {},
      enableFullscreen: true,
      tableSettings: true,
      viewModes: views.viewModes,
      filterGroup: {
        title: t("v2.table.filterGroupTitle", "Bộ lọc"),
        items: garageCaseStatusGroupItems(t),
        activeKey: statusGroup,
        onChange: setStatusGroup,
      },
      bulkActions: buildGarageCasesBulkActions({
        t,
        selectedCount: selectedKeys.length,
        onCompare: () =>
          setCompareIds(selectedKeys.slice(0, MAX_COMPARE_CASES)),
        voucher: {
          canCreate: canCreateVoucher,
          onCreate: (type) => openVoucher(type, selectedKeys),
        },
      }),
      create: buildGarageCasesToolbarCreate({
        t,
        canCreate,
        onCreate: () => openNew(),
        onOpenExport,
        onOpenGuide,
        onOpenReconcile: onOpenReconcilePeriod,
      }),
    }),
    [
      t,
      views.viewModes,
      statusGroup,
      setStatusGroup,
      selectedKeys,
      canCreateVoucher,
      openVoucher,
      canCreate,
      openNew,
      onOpenExport,
      onOpenGuide,
      onOpenReconcilePeriod,
    ],
  );

  const tab: V2ModuleListTab<GarageCaseListItem> = React.useMemo(
    () => ({
      key: GARAGE_CASES_TAB_KEY,
      resetKey: statusGroup,
      label: t("v2.garageCasesPage.tabs.cases", "Phiếu dịch vụ"),
      kind: "list",
      table: {
        tableId: GARAGE_CASES_TABLE_ID,
        columns,
        getRowKey: (row) => row.id,
        getRowClassName: getGarageCaseRowClassName,
        rowActions,
        onRowDoubleClick: handleRowDoubleClick,
        mode: "server",
        fetchOptions,
        preferencesStorage: views.preferencesStorage,
        viewPresetStorage: views.viewPresetStorage,
        emptyLabel: t("v2.garageCasesPage.empty", "Không có phiếu dịch vụ nào"),
        enableRowSelection: true,
        selectOnRowClick: true,
        selectedKeys,
        onSelectionChange: setSelectedKeys,
        selectionSummary: { primaryKey: "totalAmountWithTax" },
        toolbar,
      },
      useData: (query) => {
        const params = React.useMemo(
          () => toCaseListParams(query, statusGroup),
          [query],
        );
        React.useEffect(() => {
          tableParams.current = params;
        }, [params]);
        const data = useCasesListQuery(query, onListError, statusGroup);
        React.useEffect(() => rememberRows(data.items), [data.items]);
        return data;
      },
    }),
    [
      statusGroup,
      t,
      columns,
      rowActions,
      handleRowDoubleClick,
      fetchOptions,
      views.preferencesStorage,
      views.viewPresetStorage,
      selectedKeys,
      toolbar,
      onListError,
      rememberRows,
    ],
  );

  return {
    tab,
    getTableParams,
    rowPrinter,
    compareIds,
    openCompare,
    closeCompare,
    bulkVoucher,
  };
}
