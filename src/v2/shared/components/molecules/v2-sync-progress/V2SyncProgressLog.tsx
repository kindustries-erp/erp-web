import * as React from "react";
import { format } from "date-fns";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { cn } from "@/v2/shared/utils/cn";
import {
  buildSyncTerminalRows,
  getSyncLogClassName,
} from "./V2SyncProgress.helper";
import type { V2SyncProgressEntry } from "./V2SyncProgress.type";

export interface V2SyncProgressLogProps {
  logs: V2SyncProgressEntry[];
  emptyText: string;
  fillHeight?: boolean;
  /** Tự cuộn xuống dòng mới nhất (mặc định bật) */
  follow?: boolean;
  /** Gom dòng theo `group` và hiện nhãn bước `tag` */
  grouped?: boolean;
  className?: string;
}

const EntryLine: React.FC<{
  entry: V2SyncProgressEntry;
  nested?: boolean;
}> = ({ entry, nested }) => (
  <div className={cn("flex gap-2", nested && "pl-4")}>
    <V2Text as="span" variant="numeric" className="shrink-0 text-slate-400">
      [{format(new Date(entry.at), "HH:mm:ss")}]
    </V2Text>
    {entry.tag && (
      <V2Text as="span" variant="numeric" className="shrink-0 text-slate-500">
        [{entry.tag}]
      </V2Text>
    )}
    <V2Text
      as="span"
      variant="body-sm"
      className={cn("break-words font-mono", getSyncLogClassName(entry.level))}
    >
      {entry.message}
    </V2Text>
  </div>
);

/**
 * Console nhật ký: tự cuộn xuống dòng mới nhất.
 * Nền terminal luôn tối ở mọi theme nên dùng bảng màu slate/emerald/amber/rose cố định
 * (không có token theme cho nền này; token sáng/tối sẽ làm chữ khó đọc).
 */
export const V2SyncProgressLog: React.FC<V2SyncProgressLogProps> = ({
  logs,
  emptyText,
  fillHeight,
  follow = true,
  grouped = false,
  className,
}) => {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const rows = React.useMemo(
    () => (grouped ? buildSyncTerminalRows(logs) : null),
    [grouped, logs],
  );

  React.useEffect(() => {
    const el = containerRef.current;
    if (el && follow) el.scrollTop = el.scrollHeight;
  }, [logs.length, follow]);

  return (
    <div
      ref={containerRef}
      role="log"
      aria-live="polite"
      className={cn(
        "overflow-y-auto rounded-lg border border-slate-800 bg-slate-950 p-4 font-mono text-xs text-slate-100 space-y-1",
        fillHeight ? "min-h-0 flex-1" : "h-64",
        "dark:border-white/[0.06] dark:bg-black/40",
        className,
      )}
    >
      {logs.length === 0 ? (
        <V2Text variant="caption" className="text-slate-400">
          {emptyText}
        </V2Text>
      ) : rows ? (
        rows.map((row) =>
          row.kind === "group" ? (
            <div
              key={row.key}
              data-testid="sync-log-group"
              className="pt-1 font-semibold text-slate-300"
            >
              ▸ {row.label}
            </div>
          ) : (
            <EntryLine key={row.key} entry={row.entry} nested={row.nested} />
          ),
        )
      ) : (
        logs.map((log, idx) => (
          <EntryLine key={`${log.at}-${idx}`} entry={log} />
        ))
      )}
    </div>
  );
};
V2SyncProgressLog.displayName = "V2SyncProgressLog";
