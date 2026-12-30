import * as React from "react";
import { readV2ViewState } from "@/v2/shared/components";
import type { V2ColumnPreferencesStorage } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  v2ColumnPreferencesStorage,
  v2ViewPresetStorage,
} from "@/v2/shared/preferences/v2TablePreferenceStorages";
import {
  AUDIT_BALANCE_COLUMNS,
  GARAGE_CASE_VIEW_KEYS,
  GarageCaseViewKey,
  PREVIOUS_AUDIT_ORDERS,
  garageCaseViewColumns,
  isGarageCaseViewKey,
} from "./garageCaseViews.config";
import { GarageCaseColumnKey } from "./GarageCaseColumns.type";

/** View hệ thống đang dùng; đang ở view tùy chỉnh thì là view nền của nó. */
export function readGarageCaseBaseView(tableId: string): GarageCaseViewKey {
  const { activeKey, customViews } = readV2ViewState(
    tableId,
    v2ViewPresetStorage,
  );
  const custom = customViews.find((view) => view.key === activeKey);
  const key = custom ? custom.baseKey : activeKey;
  return isGarageCaseViewKey(key) ? key : GarageCaseViewKey.OVERVIEW;
}

/**
 * Khóa cột mới nhất của bố cục bảng (2026-12: cột HĐ Viettel). Cấu hình đã lưu chưa biết khóa
 * này là cấu hình cũ: dùng lại cột của view một lần (giữ độ rộng); view tùy chỉnh không bị đụng. Đổi bố
 * cục mặc định lần sau thì trỏ sang khóa cột mới của lần đó.
 */
export const GARAGE_CASE_COLUMNS_SCHEMA_KEY = GarageCaseColumnKey.EINVOICES;

const isCurrentSchema = (saved: {
  order: string[];
  visibility: Record<string, boolean>;
}) =>
  saved.order.includes(GARAGE_CASE_COLUMNS_SCHEMA_KEY) ||
  GARAGE_CASE_COLUMNS_SCHEMA_KEY in saved.visibility;

/**
 * Đang ở Đối soát (không phải view tùy chỉnh) và chưa tự kéo cột: thứ tự đã lưu đúng bằng một mặc định cũ. Bảng
 * chỉ lưu cột nó có, nên bỏ qua cột vắng mặt.
 */
function isUntouchedPreviousAudit(tableId: string, savedOrder: string[]) {
  const { activeKey } = readV2ViewState(tableId, v2ViewPresetStorage);
  if (activeKey !== GarageCaseViewKey.AUDIT) return false;
  const known = new Set(savedOrder);
  return PREVIOUS_AUDIT_ORDERS.some(
    (order) =>
      savedOrder.join() === order.filter((key) => known.has(key)).join(),
  );
}

/** Chưa lưu hoặc lưu theo bố cục cũ thì dùng cột của view đang chọn thay vì hiện tất cả.
 * Bảng đang ở Đối soát với thứ tự mặc định cũ thì đổi thứ tự và tắt hai cột còn lại, giữ phần khác. */
export const garageCaseColumnStorage: V2ColumnPreferencesStorage = {
  ...v2ColumnPreferencesStorage,
  load: (tableId) => {
    const saved = v2ColumnPreferencesStorage.load(tableId);
    if (saved && isCurrentSchema(saved)) {
      if (!isUntouchedPreviousAudit(tableId, saved.order)) return saved;
      const { order } = garageCaseViewColumns(GarageCaseViewKey.AUDIT);
      const visibility = { ...saved.visibility };
      for (const key of AUDIT_BALANCE_COLUMNS) visibility[key] = false;
      return { ...saved, order, visibility };
    }
    return {
      sizing: saved?.sizing ?? {},
      ...garageCaseViewColumns(readGarageCaseBaseView(tableId)),
    };
  },
};

const LABELS: Record<GarageCaseViewKey, [string, string]> = {
  [GarageCaseViewKey.OVERVIEW]: ["overview", "Tổng quan"],
  [GarageCaseViewKey.AUDIT]: ["audit", "Đối soát"],
  [GarageCaseViewKey.BUSINESS]: ["business", "Hiệu quả kinh doanh"],
  [GarageCaseViewKey.ALL_COLUMNS]: ["allColumns", "Tất cả cột"],
};

/** Bốn chế độ xem hệ thống cho bảng phiếu dịch vụ; view tùy chỉnh do `V2StandardTable` quản lý. */
export function useGarageCaseTableViews(tableId: string) {
  const { t } = useV2Translation();
  const [view, setView] = React.useState(() => readGarageCaseBaseView(tableId));
  const items = React.useMemo(
    () =>
      GARAGE_CASE_VIEW_KEYS.map((key) => ({
        key,
        label: t(`v2.garageCases.views.${LABELS[key][0]}`, LABELS[key][1]),
        columns: garageCaseViewColumns(key),
      })),
    [t],
  );

  const viewModes = React.useMemo(
    () => ({
      items,
      activeKey: view,
      onSelect: (key: string) => {
        if (isGarageCaseViewKey(key)) setView(key);
      },
    }),
    [items, view],
  );

  return React.useMemo(
    () => ({
      viewModes,
      preferencesStorage: garageCaseColumnStorage,
      viewPresetStorage: v2ViewPresetStorage,
    }),
    [viewModes],
  );
}
