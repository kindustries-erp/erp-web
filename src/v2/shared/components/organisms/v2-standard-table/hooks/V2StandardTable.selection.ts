import { useCallback, useMemo, useRef, useState } from "react";
import type { RowSelectionState, Updater } from "@tanstack/react-table";

export interface V2ToggleRowOptions {
  shiftKey?: boolean;
  visibleKeys?: readonly string[];
}

/** Chọn dòng theo key: controlled khi có `selectedKeys`, ngược lại tự giữ state */
export const useV2RowSelection = (
  selectedKeys: string[] | undefined,
  onSelectionChange?: (keys: string[]) => void,
) => {
  const [internalKeys, setInternalKeys] = useState<string[]>([]);
  const keys = selectedKeys ?? internalKeys;

  const keysRef = useRef(keys);
  keysRef.current = keys;

  const selectedKeysPropRef = useRef(selectedKeys);
  selectedKeysPropRef.current = selectedKeys;

  const onSelectionChangeRef = useRef(onSelectionChange);
  onSelectionChangeRef.current = onSelectionChange;

  const anchorKeyRef = useRef<string | null>(null);

  const rowSelection = useMemo<RowSelectionState>(
    () => Object.fromEntries(keys.map((key) => [key, true])),
    [keys],
  );

  const rowSelectionRef = useRef(rowSelection);
  rowSelectionRef.current = rowSelection;

  const commitKeys = useCallback((nextKeys: string[]) => {
    if (selectedKeysPropRef.current === undefined) {
      setInternalKeys(nextKeys);
    }
    onSelectionChangeRef.current?.(nextKeys);
  }, []);

  const onRowSelectionChange = useCallback(
    (updater: Updater<RowSelectionState>) => {
      const next =
        typeof updater === "function"
          ? updater(rowSelectionRef.current)
          : updater;
      const nextKeys = Object.keys(next).filter((key) => next[key]);
      if (nextKeys.length === 0) {
        anchorKeyRef.current = null;
      }
      commitKeys(nextKeys);
    },
    [commitKeys],
  );

  const toggleKey = useCallback(
    (key: string, checked: boolean, options?: V2ToggleRowOptions) => {
      const currentKeys = keysRef.current;
      const visibleKeys = options?.visibleKeys;
      const anchorKey = anchorKeyRef.current;

      if (options?.shiftKey && anchorKey && visibleKeys?.length) {
        const start = visibleKeys.indexOf(anchorKey);
        const end = visibleKeys.indexOf(key);
        if (start !== -1 && end !== -1) {
          const from = Math.min(start, end);
          const to = Math.max(start, end);
          const rangeKeys = visibleKeys.slice(from, to + 1);
          const keySet = new Set(currentKeys);
          if (checked) {
            for (const item of rangeKeys) keySet.add(item);
          } else {
            for (const item of rangeKeys) keySet.delete(item);
          }
          anchorKeyRef.current = key;
          commitKeys(Array.from(keySet));
          return;
        }
      }

      anchorKeyRef.current = key;
      if (checked) {
        if (currentKeys.includes(key)) return;
        commitKeys([...currentKeys, key]);
        return;
      }
      commitKeys(currentKeys.filter((item) => item !== key));
    },
    [commitKeys],
  );

  return useMemo(
    () => ({
      rowSelection,
      onRowSelectionChange,
      keys,
      toggleKey,
      selectedCount: keys.length,
    }),
    [rowSelection, onRowSelectionChange, keys, toggleKey],
  );
};
