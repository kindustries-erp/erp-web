import * as React from "react";
import {
  V2Badge,
  V2Button,
  V2Input,
  V2Stack,
  V2Text,
} from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { Fx570HistoryEntry } from "./fx570Calculator.type";
import { V2Fx570TapeLogRowActions } from "./V2Fx570TapeLogRowActions";

export interface V2Fx570TapeLogRowProps {
  entry: Fx570HistoryEntry;
  copiedId: string | null;
  hasTarget?: boolean;
  onReuseResult: (id: string) => void;
  onRecalculate: (id: string) => void;
  onInsertToTarget?: (rawValue: string) => void;
  onCopyRaw: (id: string, value: string) => void;
  onUpdateNote: (id: string, note: string) => void;
  onRemove: (id: string) => void;
}

export const V2Fx570TapeLogRow: React.FC<V2Fx570TapeLogRowProps> = ({
  entry,
  copiedId,
  hasTarget = false,
  onReuseResult,
  onRecalculate,
  onInsertToTarget,
  onCopyRaw,
  onUpdateNote,
  onRemove,
}) => {
  const { t } = useV2Translation();
  const [editingNote, setEditingNote] = React.useState(false);
  const [draftNote, setDraftNote] = React.useState(entry.note ?? "");

  const commitNote = () => {
    onUpdateNote(entry.id, draftNote);
    setEditingNote(false);
  };

  return (
    <V2Stack
      data-testid={`fx570-log-row-${entry.seq}`}
      className="group rounded-lg bg-muted px-2.5 py-2 gap-1 hover:bg-surface-hover transition-colors border border-item-border-subtle"
    >
      <div className="flex items-center justify-between gap-1.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <V2Badge
            variant="secondary"
            className="h-4 px-1 text-[9px] font-mono shrink-0"
          >
            #{entry.seq}
          </V2Badge>
          <V2Text
            as="span"
            variant="caption"
            color="muted"
            className="text-[9px] font-mono uppercase shrink-0"
          >
            {entry.angleMode}
          </V2Text>
          {entry.note && !editingNote && (
            <V2Text
              as="span"
              variant="caption"
              truncate
              className="text-[10px] text-primary font-medium"
            >
              • {entry.note}
            </V2Text>
          )}
        </div>

        <V2Fx570TapeLogRowActions
          entry={entry}
          isCopied={copiedId === entry.id}
          hasTarget={hasTarget}
          onReuseResult={onReuseResult}
          onRecalculate={onRecalculate}
          onInsertToTarget={onInsertToTarget}
          onCopyRaw={onCopyRaw}
          onToggleNote={() => {
            setDraftNote(entry.note ?? "");
            setEditingNote((v) => !v);
          }}
          onRemove={onRemove}
        />
      </div>

      {editingNote && (
        <V2Input
          size="sm"
          value={draftNote}
          onChange={(e) => setDraftNote(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") commitNote();
            if (e.key === "Escape") setEditingNote(false);
          }}
          onBlur={commitNote}
          placeholder={t(
            "v2.fx570Calculator.notePlaceholder",
            "Nhập ghi chú...",
          )}
          className="h-6 text-[11px]"
        />
      )}

      <div className="flex items-baseline justify-between gap-2">
        <V2Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={() => onRecalculate(entry.id)}
          className="h-auto px-1 py-0.5 font-mono text-[11px] text-muted-fg hover:text-foreground justify-start truncate max-w-[56%]"
        >
          {entry.expression}
        </V2Button>
        <V2Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={() => onReuseResult(entry.id)}
          className="h-auto px-1 py-0.5 font-mono text-xs font-semibold text-foreground hover:text-primary tabular-nums shrink-0"
        >
          = {entry.formattedValue}
        </V2Button>
      </div>
    </V2Stack>
  );
};
