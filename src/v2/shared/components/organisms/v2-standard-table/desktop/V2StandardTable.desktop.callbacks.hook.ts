import * as React from "react";
import type { RowSelectionState, Updater } from "@tanstack/react-table";
import type { V2ToggleRowOptions } from "../hooks/V2StandardTable.selection";

interface UseV2DesktopRowCallbacksParams<T> {
  getRowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  onRowDoubleClick?: (row: T) => void;
  rows: readonly T[];
  toggleKey: (
    key: string,
    checked: boolean,
    options?: V2ToggleRowOptions,
  ) => void;
  onRowSelectionChange: (updater: Updater<RowSelectionState>) => void;
}

/** Ổn định reference các callback dòng để React.memo của V2TableRow không bị vô hiệu hóa bởi inline props */
export function useV2DesktopRowCallbacks<T>({
  getRowKey,
  onRowClick,
  onRowDoubleClick,
  rows,
  toggleKey,
  onRowSelectionChange,
}: UseV2DesktopRowCallbacksParams<T>) {
  const getRowKeyRef = React.useRef(getRowKey);
  getRowKeyRef.current = getRowKey;
  const stableGetRowKey = React.useCallback(
    (row: T) => getRowKeyRef.current(row),
    [],
  );

  const hasRowClick = Boolean(onRowClick);
  const onRowClickRef = React.useRef(onRowClick);
  onRowClickRef.current = onRowClick;
  const stableOnRowClick = React.useMemo(
    () => (hasRowClick ? (row: T) => onRowClickRef.current?.(row) : undefined),
    [hasRowClick],
  );

  const hasRowDoubleClick = Boolean(onRowDoubleClick);
  const onRowDoubleClickRef = React.useRef(onRowDoubleClick);
  onRowDoubleClickRef.current = onRowDoubleClick;
  const stableOnRowDoubleClick = React.useMemo(
    () =>
      hasRowDoubleClick
        ? (row: T) => onRowDoubleClickRef.current?.(row)
        : undefined,
    [hasRowDoubleClick],
  );

  const visibleRowKeys = React.useMemo(
    () => rows.map(stableGetRowKey),
    [rows, stableGetRowKey],
  );

  const onToggleRowSelect = React.useCallback(
    (rowKey: string, checked: boolean, shiftKey: boolean) =>
      toggleKey(rowKey, checked, {
        shiftKey,
        visibleKeys: visibleRowKeys,
      }),
    [toggleKey, visibleRowKeys],
  );

  const clearSelection = React.useCallback(
    () => onRowSelectionChange({}),
    [onRowSelectionChange],
  );

  return {
    stableGetRowKey,
    stableOnRowClick,
    stableOnRowDoubleClick,
    onToggleRowSelect,
    clearSelection,
  };
}
