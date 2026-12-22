import * as React from "react";
import { V2Divider, V2Stack, V2Text } from "@/v2/shared/components/atoms";
import { copyTextToClipboard } from "@/v2/shared/components/atoms/v2-copy-button/V2CopyButton.helper";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { Fx570HistoryEntry } from "./fx570Calculator.type";
import { V2Fx570TapeLogRow } from "./V2Fx570TapeLogRow";
import { V2Fx570TapeLogToolbar } from "./V2Fx570TapeLogToolbar";

export interface V2Fx570TapeLogProps {
  history: Fx570HistoryEntry[];
  hasTarget?: boolean;
  onReuseResult: (id: string) => void;
  onRecalculate: (id: string) => void;
  onInsertToTarget?: (rawValue: string) => void;
  onUpdateNote: (id: string, note: string) => void;
  onRemoveEntry: (id: string) => void;
  onClearHistory: () => void;
}

export const V2Fx570TapeLog: React.FC<V2Fx570TapeLogProps> = ({
  history,
  hasTarget = false,
  onReuseResult,
  onRecalculate,
  onInsertToTarget,
  onUpdateNote,
  onRemoveEntry,
  onClearHistory,
}) => {
  const { t } = useV2Translation();
  const [filter, setFilter] = React.useState("");
  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [copiedAll, setCopiedAll] = React.useState(false);
  const listRef = React.useRef<HTMLDivElement>(null);

  const filtered = React.useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return history;
    return history.filter(
      (item) =>
        item.expression.toLowerCase().includes(q) ||
        item.formattedValue.toLowerCase().includes(q) ||
        item.rawValue.toLowerCase().includes(q) ||
        (item.note?.toLowerCase().includes(q) ?? false),
    );
  }, [history, filter]);

  React.useEffect(() => {
    if (!filter && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [history.length, filter]);

  const handleCopyRaw = React.useCallback((id: string, value: string) => {
    void copyTextToClipboard(value).then((ok) => {
      if (!ok) return;
      setCopiedId(id);
      setTimeout(
        () => setCopiedId((prev) => (prev === id ? null : prev)),
        1200,
      );
    });
  }, []);

  const handleCopyAll = React.useCallback(() => {
    if (filtered.length === 0) return;
    const text = filtered
      .map((item) => {
        const noteSuffix = item.note ? ` [${item.note}]` : "";
        return `#${item.seq} ${item.expression} = ${item.formattedValue}${noteSuffix}`;
      })
      .join("\n");
    void copyTextToClipboard(text).then((ok) => {
      if (!ok) return;
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 1200);
    });
  }, [filtered]);

  return (
    <V2Stack
      fill
      className="min-h-0 rounded-lg bg-surface overflow-hidden border border-item-border-subtle"
    >
      <V2Fx570TapeLogToolbar
        filter={filter}
        onFilterChange={setFilter}
        hasFiltered={filtered.length > 0}
        hasHistory={history.length > 0}
        copiedAll={copiedAll}
        onCopyAll={handleCopyAll}
        onClearHistory={onClearHistory}
      />

      <V2Divider orientation="horizontal" />

      <div
        ref={listRef}
        data-testid="fx570-tape-log"
        className="flex-1 min-h-0 overflow-y-auto p-1.5 space-y-1.5"
      >
        {filtered.length === 0 ? (
          <div className="py-6 px-2 text-center">
            <V2Text variant="caption" color="muted" className="text-[11px]">
              {history.length === 0
                ? t(
                    "v2.fx570Calculator.emptyLog",
                    "Nhập phép tính để tạo log nhiều dòng. Nhấn vào kết quả để kế thừa hoặc biểu thức để tính lại.",
                  )
                : t(
                    "v2.fx570Calculator.noMatchingLog",
                    "Không có dòng tính nào khớp từ khóa.",
                  )}
            </V2Text>
          </div>
        ) : (
          filtered.map((entry) => (
            <V2Fx570TapeLogRow
              key={entry.id}
              entry={entry}
              copiedId={copiedId}
              hasTarget={hasTarget}
              onReuseResult={onReuseResult}
              onRecalculate={onRecalculate}
              onInsertToTarget={onInsertToTarget}
              onCopyRaw={handleCopyRaw}
              onUpdateNote={onUpdateNote}
              onRemove={onRemoveEntry}
            />
          ))
        )}
      </div>
    </V2Stack>
  );
};
