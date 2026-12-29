import {
  GarageCaseColumnKey,
  garageCaseStatusGroupItems,
} from "@/v2/core/cases-garage";
import type { V2TableToolbarConfig } from "@/v2/shared/components/organisms/v2-standard-table";
import {
  buildGarageCasesBulkActions,
  buildGarageCasesToolbarCreate,
  MAX_COMPARE_CASES,
  type GarageCasesToolbarSync,
} from "./garageCasesTab.actions";

/** Bộ lọc ghim sẵn cạnh nút Garage/OJ khi người dùng chưa tự chọn. */
const DEFAULT_PINNED_FILTERS: string[] = [
  GarageCaseColumnKey.PERIOD_DATE,
  GarageCaseColumnKey.STATUS_NAME,
];

type Translate = (key: string, fallback?: string) => string;

export interface BuildGarageCasesListToolbarInput {
  t: Translate;
  viewModes: V2TableToolbarConfig["viewModes"];
  statusGroup: string;
  setStatusGroup: (value: string) => void;
  selectedKeys: string[];
  openCompare: (ids: string[]) => void;
  voucher: {
    canCreate: boolean;
    onCreate: (type: "RECEIPT" | "PAYMENT", ids: string[]) => void;
  };
  /** Tạo phiếu nhập tay; tab Phiếu dịch vụ OJ không tạo phiếu (phiếu mới thuộc tab Phiếu dịch vụ). */
  create?: { canCreate: boolean; onCreate: () => void };
  /** Nút chính đồng bộ KGara của tab (chỉ tab Phiếu dịch vụ OJ, khi TK2 đang bật). */
  sync?: GarageCasesToolbarSync;
  onOpenExport: () => void;
  onOpenGuide?: () => void;
  onOpenReconcile?: () => void;
}

/** Toolbar của một tab danh sách phiếu: tìm kiếm, nhóm trạng thái, thao tác hàng loạt, nút chính. */
export function buildGarageCasesListToolbar({
  t,
  viewModes,
  statusGroup,
  setStatusGroup,
  selectedKeys,
  openCompare,
  voucher,
  create,
  sync,
  onOpenExport,
  onOpenGuide,
  onOpenReconcile,
}: BuildGarageCasesListToolbarInput): V2TableToolbarConfig {
  return {
    search: {
      placeholder: t(
        "v2.garageCasesPage.search.placeholder",
        "Tìm số chứng từ, biển số, số khung, khách hàng, SĐT, số tiền…",
      ),
    },
    filterPanel: {
      pinnable: true,
      defaultPinnedKeys: DEFAULT_PINNED_FILTERS,
    },
    enableFullscreen: true,
    tableSettings: true,
    viewModes,
    filterGroup: {
      title: t("v2.table.filterGroupTitle", "Bộ lọc"),
      items: garageCaseStatusGroupItems(t),
      activeKey: statusGroup,
      onChange: setStatusGroup,
    },
    bulkActions: buildGarageCasesBulkActions({
      t,
      selectedCount: selectedKeys.length,
      onCompare: () => openCompare(selectedKeys.slice(0, MAX_COMPARE_CASES)),
      voucher: {
        canCreate: voucher.canCreate,
        onCreate: (type) => voucher.onCreate(type, selectedKeys),
      },
    }),
    create: buildGarageCasesToolbarCreate({
      t,
      canCreate: create?.canCreate ?? false,
      onCreate: create?.onCreate ?? (() => undefined),
      sync,
      onOpenExport,
      onOpenGuide,
      onOpenReconcile,
    }),
  };
}
