import * as React from "react";
import { readV2ViewState } from "@/v2/shared/components";
import type { V2TableToolbarConfig } from "@/v2/shared/components/organisms/v2-standard-table";
import {
  v2ColumnPreferencesStorage,
  v2ViewPresetStorage,
} from "@/v2/shared/preferences/v2TablePreferenceStorages";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { CashflowSourceType } from "../../api/dtos/cashflowManagement.dto";
import {
  CASHFLOW_MANAGEMENT_VIEWS,
  CashflowManagementView,
  isCashflowManagementView,
} from "../../components/organisms/cashflow-management-table";
import { CASHFLOW_MANAGEMENT_TABS } from "./cashflowManagementList.config";

/** Chọn chế độ xem thì bỏ phần tự chỉnh, về bộ cột chuẩn trong `cashflowManagement.views.ts`. */
const STANDARD_COLUMNS = { visibility: {}, order: [] };

/**
 * Chế độ đang dùng; đang ở view tùy chỉnh thì là view nền của nó. Chưa chọn lần nào mà đã tự ẩn hoặc
 * sắp cột (từ trước khi có chế độ xem) thì mở ở Tất cả cột để giữ đúng bảng người đó đang quen.
 */
export function readCashflowManagementView(
  tableId: string,
): CashflowManagementView {
  const { activeKey, customViews } = readV2ViewState(
    tableId,
    v2ViewPresetStorage,
  );
  const custom = customViews.find((view) => view.key === activeKey);
  const key = custom ? custom.baseKey : activeKey;
  if (isCashflowManagementView(key)) return key;
  const saved = v2ColumnPreferencesStorage.load(tableId);
  const customized =
    !!saved &&
    (saved.order.length > 0 || Object.keys(saved.visibility).length > 0);
  return customized
    ? CashflowManagementView.ALL_COLUMNS
    : CashflowManagementView.OVERVIEW;
}

const readAll = () =>
  Object.fromEntries(
    CASHFLOW_MANAGEMENT_TABS.map((tab) => [
      tab.sourceType,
      readCashflowManagementView(tab.tableId),
    ]),
  ) as Record<CashflowSourceType, CashflowManagementView>;

/** Chế độ xem của bảng Sao kê và Sổ quỹ, mỗi bảng nhớ riêng; view tùy chỉnh do bảng quản lý. */
export function useCashflowManagementViews() {
  const { t } = useV2Translation();
  const [views, setViews] = React.useState(readAll);

  const items = React.useMemo(
    () =>
      CASHFLOW_MANAGEMENT_VIEWS.map((key) => ({
        key,
        label: t(`v2.cashflowManagement.views.${key}`),
        columns: STANDARD_COLUMNS,
      })),
    [t],
  );

  const viewModesOf = (
    source: CashflowSourceType,
  ): NonNullable<V2TableToolbarConfig["viewModes"]> => ({
    items,
    activeKey: views[source],
    onSelect: (key) => {
      if (isCashflowManagementView(key))
        setViews((current) => ({ ...current, [source]: key }));
    },
  });

  return { views, viewModesOf };
}
