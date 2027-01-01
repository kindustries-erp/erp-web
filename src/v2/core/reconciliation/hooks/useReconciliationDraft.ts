import * as React from "react";
import { useMutation } from "@tanstack/react-query";

/** Phần của phiên web mà nháp cần. */
export interface ReconciliationDraftView<Row> {
  id: string;
  version: number;
  draft: Row[];
}
export type SaveReconciliationDraft<Row> = (
  id: string,
  version: number,
  rows: Row[],
) => Promise<{ version: number; savedAt: string }>;

const SAVE_DELAY_MS = 800;
const MAX_HISTORY = 50;

export type ReconciliationDraftStatus =
  | "clean"
  | "saving"
  | "saved"
  | "error"
  /** Nháp đã đổi ở tab hoặc máy khác: dừng lưu để không ghi đè. */
  | "conflict";

const isConflict = (error: unknown) =>
  (error as { response?: { status?: number } })?.response?.status === 409;

/**
 * Nháp của phiên web: sửa trên máy trước, tự lưu sau khi ngừng điền. Mỗi lúc chỉ một lệnh lưu chạy, vì lệnh sau cần
 * `version` của lệnh trước. Hoàn tác, làm lại (tối đa 50 bước) cũng là một lần sửa nên được lưu như thường.
 */
export function useReconciliationDraft<Row>(
  view: ReconciliationDraftView<Row>,
  save: SaveReconciliationDraft<Row>,
) {
  const [draft, setDraft] = React.useState(view.draft);
  const [status, setStatus] =
    React.useState<ReconciliationDraftStatus>("clean");
  const [savedAt, setSavedAt] = React.useState<string | null>(null);
  const latest = React.useRef(view.draft);
  const version = React.useRef(view.version);
  const dirty = React.useRef(false);
  const blocked = React.useRef(false);
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const running = React.useRef<Promise<boolean> | null>(null);
  const past = React.useRef<Row[][]>([]);
  const future = React.useRef<Row[][]>([]);
  /** Số bước còn hoàn tác, làm lại được; để bật tắt hai nút. */
  const [steps, setSteps] = React.useState({ undo: 0, redo: 0 });
  const { mutateAsync } = useMutation({
    mutationFn: (rows: Row[]) => save(view.id, version.current, rows),
  });

  /** Lưu hết phần chưa lưu; `false` là chưa lưu được. */
  const flush = React.useCallback((): Promise<boolean> => {
    clearTimeout(timer.current);
    if (running.current) return running.current;
    const run = async () => {
      while (dirty.current && !blocked.current) {
        dirty.current = false;
        setStatus("saving");
        try {
          const saved = await mutateAsync(latest.current);
          version.current = saved.version;
          setSavedAt(saved.savedAt);
          setStatus("saved");
        } catch (error) {
          dirty.current = true;
          blocked.current = isConflict(error);
          setStatus(blocked.current ? "conflict" : "error");
          return false;
        }
      }
      return !blocked.current;
    };
    running.current = run().finally(() => {
      running.current = null;
    });
    return running.current;
  }, [mutateAsync]);

  const replace = React.useCallback(
    (next: Row[]) => {
      latest.current = next;
      dirty.current = true;
      setDraft(next);
      setSteps({ undo: past.current.length, redo: future.current.length });
      if (blocked.current) return;
      setStatus("saving");
      clearTimeout(timer.current);
      timer.current = setTimeout(() => void flush(), SAVE_DELAY_MS);
    },
    [flush],
  );

  const change = React.useCallback(
    (update: (rows: Row[]) => Row[]) => {
      const next = update(latest.current);
      if (next === latest.current) return;
      past.current = [...past.current.slice(1 - MAX_HISTORY), latest.current];
      future.current = [];
      replace(next);
    },
    [replace],
  );
  /** Lấy bước gần nhất của `from`, cất bản đang có sang `to`. */
  const step = React.useCallback(
    (from: typeof past, to: typeof past) => {
      const target = from.current.pop();
      if (!target) return;
      to.current.push(latest.current);
      replace(target);
    },
    [replace],
  );
  const undo = React.useCallback(() => step(past, future), [step]);
  const redo = React.useCallback(() => step(future, past), [step]);

  React.useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty.current || running.current) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => {
      window.removeEventListener("beforeunload", warn);
      void flush();
    };
  }, [flush]);

  return {
    draft,
    status,
    savedAt,
    change,
    undo,
    redo,
    canUndo: steps.undo > 0,
    canRedo: steps.redo > 0,
    flush,
    getVersion: () => version.current,
  };
}
