import type { V2TableToolbarConfig } from "@/v2/shared/components/organisms/v2-standard-table";
import { V2_PERIOD_DATE_KEY } from "@/v2/shared/utils/v2MonthFilter";
import { buildV2CompareBulkActions } from "@/v2/shared/components/organisms/v2-standard-table/utils/v2CompareBulkAction";

/** Bộ lọc ghim sẵn cạnh ô tài khoản khi người dùng chưa tự chọn. */
export const CASHFLOW_DEFAULT_PINNED_FILTERS = [
  V2_PERIOD_DATE_KEY,
  "cashflowPurpose",
  "netoffStatus",
];

const MAX_COMPARE = 3;

export interface CashflowManagementToolbarInput {
  t: (key: string) => string;
  viewModes: V2TableToolbarConfig["viewModes"];
  selectedKeys: string[];
  onCompare: (ids: string[]) => void;
}

/** Toolbar của bảng Sao kê / Sổ quỹ: tìm kiếm, chế độ xem, hàng bộ lọc ghim, so sánh. */
export const buildCashflowManagementToolbar = ({
  t,
  viewModes,
  selectedKeys,
  onCompare,
}: CashflowManagementToolbarInput): V2TableToolbarConfig => ({
  search: { placeholder: t("v2.cashflowManagement.page.search") },
  viewModes,
  filterPanel: {
    pinnable: true,
    defaultPinnedKeys: CASHFLOW_DEFAULT_PINNED_FILTERS,
  },
  bulkActions: buildV2CompareBulkActions({
    groupLabel: t("v2.cashflowManagement.compare.groupLabel"),
    actionLabel: t("v2.cashflowManagement.compare.action"),
    needMinLabel: t("v2.cashflowManagement.compare.needMin"),
    exceedMaxLabel: t("v2.cashflowManagement.compare.exceedMax"),
    selectedCount: selectedKeys.length,
    onCompare: () => onCompare(selectedKeys.slice(0, MAX_COMPARE)),
  }),
});
