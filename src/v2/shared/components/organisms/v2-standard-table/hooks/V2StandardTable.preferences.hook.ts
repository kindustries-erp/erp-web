import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  createEmptyPreferences,
  localStorageColumnPreferences,
  resolveColumnOrder,
} from "../utils/v2ColumnPreferences";
import type {
  V2ColumnPreferences,
  V2ColumnPreferencesStorage,
} from "../V2StandardTable.type";

export interface UseV2ColumnPreferencesOptions {
  tableId: string;
  columnKeys: string[];
  /** Cột ẩn khi người dùng chưa chọn hiện/ẩn (`V2Column.defaultHidden`) */
  defaultHiddenKeys?: string[];
  storage?: V2ColumnPreferencesStorage;
}

export interface V2ColumnPreferencesApi {
  orderedKeys: string[];
  sizing: Record<string, number>;
  isCustomized: boolean;
  isVisible: (columnKey: string) => boolean;
  toggleColumn: (columnKey: string) => void;
  setOrder: (keys: string[]) => void;
  setSizing: (sizing: Record<string, number>) => void;
  /** Áp hiện/ẩn và thứ tự của một chế độ xem; bỏ key lạ, không để ẩn hết cột */
  applyView: (view: {
    visibility: Record<string, boolean>;
    order: string[];
  }) => void;
  reset: () => void;
}

export const useV2ColumnPreferences = ({
  tableId,
  columnKeys,
  defaultHiddenKeys,
  storage = localStorageColumnPreferences,
}: UseV2ColumnPreferencesOptions): V2ColumnPreferencesApi => {
  const hiddenKey = (defaultHiddenKeys ?? []).join("|");
  /** Hiện/ẩn theo lựa chọn đã lưu; chưa chọn thì theo `defaultHidden` của cột */
  const visibleIn = useCallback(
    (visibility: Record<string, boolean>, key: string) =>
      visibility[key] ?? !hiddenKey.split("|").includes(key),
    [hiddenKey],
  );
  const [prefs, setPrefs] = useState<V2ColumnPreferences>(
    () => storage.load(tableId) ?? createEmptyPreferences(),
  );
  const lastSaved = useRef(prefs);

  useEffect(() => {
    if (lastSaved.current === prefs) return;
    lastSaved.current = prefs;
    storage.save(tableId, prefs);
  }, [prefs, storage, tableId]);

  const orderedKeys = useMemo(
    () => resolveColumnOrder(prefs.order, columnKeys),
    [prefs.order, columnKeys],
  );

  const isVisible = useCallback(
    (columnKey: string) => visibleIn(prefs.visibility, columnKey),
    [prefs.visibility, visibleIn],
  );

  const toggleColumn = useCallback(
    (columnKey: string) =>
      setPrefs((current) => {
        const visibleCount = columnKeys.filter((key) =>
          visibleIn(current.visibility, key),
        ).length;
        const currentlyVisible = visibleIn(current.visibility, columnKey);
        if (currentlyVisible && visibleCount <= 1) return current;
        return {
          ...current,
          visibility: { ...current.visibility, [columnKey]: !currentlyVisible },
        };
      }),
    [columnKeys, visibleIn],
  );

  const setOrder = useCallback(
    (order: string[]) => setPrefs((current) => ({ ...current, order })),
    [],
  );

  const setSizing = useCallback(
    (sizing: Record<string, number>) =>
      setPrefs((current) => ({ ...current, sizing })),
    [],
  );

  const applyView = useCallback(
    (view: { visibility: Record<string, boolean>; order: string[] }) =>
      setPrefs((current) => {
        const known = new Set(columnKeys);
        const visibility = Object.fromEntries(
          Object.entries(view.visibility).filter(([key]) => known.has(key)),
        );
        const anyVisible = columnKeys.some((key) => visibleIn(visibility, key));
        return {
          ...current,
          visibility: anyVisible ? visibility : {},
          order: view.order.filter((key) => known.has(key)),
        };
      }),
    [columnKeys, visibleIn],
  );

  const reset = useCallback(() => {
    const empty = createEmptyPreferences();
    lastSaved.current = empty;
    setPrefs(empty);
    storage.clear(tableId);
  }, [storage, tableId]);

  const isCustomized =
    prefs.order.length > 0 ||
    Object.keys(prefs.visibility).length > 0 ||
    Object.keys(prefs.sizing).length > 0;

  return useMemo(
    () => ({
      orderedKeys,
      sizing: prefs.sizing,
      isCustomized,
      isVisible,
      toggleColumn,
      setOrder,
      setSizing,
      applyView,
      reset,
    }),
    [
      orderedKeys,
      prefs.sizing,
      isCustomized,
      isVisible,
      toggleColumn,
      setOrder,
      setSizing,
      applyView,
      reset,
    ],
  );
};
