import * as React from "react";
import type { SelectionRange, SpreadsheetSheet } from "../model";
import { updateCellInSheet } from "./spreadsheetState.helper";

/**
 * Nháp bảng tính lưu trong sessionStorage, để không mất dữ liệu khi đổi tab ERP
 * (shell unmount trang) hoặc F5. Đóng tab trình duyệt thì nháp mất theo.
 */
export interface SpreadsheetDraft {
  v: 1;
  workbookId: string | null;
  title: string;
  sheets: SpreadsheetSheet[];
  activeSheetId: string;
  selection: SelectionRange;
  isDirty: boolean;
  /** `updatedAt` của bản server mà nháp dựa trên; null khi chưa lưu hoặc nháp cũ. */
  baseUpdatedAt?: string | null;
}

export type SpreadsheetDraftSnapshot = Omit<SpreadsheetDraft, "v">;

/** Ô đang gõ dở lúc rời trang: được áp vào nháp như đã commit. */
export interface PendingCellEdit {
  sheetId: string;
  addr: string;
  value: string;
}

const DEBOUNCE_MS = 400;

/** `prefix` do module cấp (core không biết tên module), ví dụ `v2.<module>.draft:`. */
export const spreadsheetDraftKey = (prefix: string, instanceIndex?: number) =>
  `${prefix}${instanceIndex ?? 0}`;

function parseSpreadsheetDraft(raw: string | null): SpreadsheetDraft | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<SpreadsheetDraft>;
    if (
      parsed?.v !== 1 ||
      !Array.isArray(parsed.sheets) ||
      parsed.sheets.length === 0
    )
      return null;
    return parsed as SpreadsheetDraft;
  } catch {
    return null;
  }
}

/**
 * Đọc nháp theo `key`. Không có thì đọc lần lượt `legacyKeys` (key cũ trước khi đổi tên module):
 * gặp nháp hợp lệ thì chuyển sang `key` và xóa key cũ, để chỉ khôi phục một lần.
 */
export function readSpreadsheetDraft(
  key: string,
  legacyKeys: readonly string[] = [],
): SpreadsheetDraft | null {
  try {
    const current = parseSpreadsheetDraft(window.sessionStorage.getItem(key));
    if (current) return current;
    for (const legacyKey of legacyKeys) {
      const legacy = parseSpreadsheetDraft(
        window.sessionStorage.getItem(legacyKey),
      );
      window.sessionStorage.removeItem(legacyKey);
      if (legacy) {
        window.sessionStorage.setItem(key, JSON.stringify(legacy));
        return legacy;
      }
    }
    return null;
  } catch {
    return null;
  }
}

export function clearSpreadsheetDraft(key: string): void {
  try {
    window.sessionStorage.removeItem(key);
  } catch {
    /* sessionStorage không dùng được: bỏ qua */
  }
}

/** Trả false khi ghi lỗi (thường là tràn quota). */
export function writeSpreadsheetDraft(
  key: string,
  snapshot: SpreadsheetDraftSnapshot,
): boolean {
  try {
    window.sessionStorage.setItem(key, JSON.stringify({ v: 1, ...snapshot }));
    return true;
  } catch {
    return false;
  }
}

export function applyPendingEdit(
  snapshot: SpreadsheetDraftSnapshot,
  pending: PendingCellEdit | null,
): SpreadsheetDraftSnapshot {
  if (!pending) return snapshot;
  return {
    ...snapshot,
    isDirty: true,
    sheets: snapshot.sheets.map((s) =>
      s.id === pending.sheetId
        ? updateCellInSheet(s, pending.addr, pending.value)
        : s,
    ),
  };
}

export interface UseSpreadsheetDraftParams {
  storageKey: string;
  snapshot: SpreadsheetDraftSnapshot;
  pending: PendingCellEdit | null;
  /** Gọi một lần khi ghi nháp lỗi (ví dụ tràn quota) để báo người dùng. */
  onWriteError?: () => void;
}

/** Ghi nháp có debounce; flush ngay khi unmount (kèm ô đang gõ dở). */
export function useSpreadsheetDraft({
  storageKey,
  snapshot,
  pending,
  onWriteError,
}: UseSpreadsheetDraftParams) {
  const latestRef = React.useRef({ snapshot, pending });
  latestRef.current = { snapshot, pending };
  const errorReportedRef = React.useRef(false);
  const onErrorRef = React.useRef(onWriteError);
  onErrorRef.current = onWriteError;

  const flush = React.useCallback(() => {
    const { snapshot: snap, pending: pend } = latestRef.current;
    const ok = writeSpreadsheetDraft(storageKey, applyPendingEdit(snap, pend));
    if (!ok && !errorReportedRef.current) {
      errorReportedRef.current = true;
      onErrorRef.current?.();
    }
  }, [storageKey]);

  React.useEffect(() => {
    const timer = window.setTimeout(flush, DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [flush, snapshot, pending]);

  React.useEffect(() => {
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, [flush]);

  return { flush, clear: () => clearSpreadsheetDraft(storageKey) };
}
