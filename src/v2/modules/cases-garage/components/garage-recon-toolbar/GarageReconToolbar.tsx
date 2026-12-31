import type * as React from "react";
import { Plus, RefreshCw, X } from "lucide-react";
import { ReconciliationSheetShortcuts } from "@/v2/core/reconciliation";
import {
  V2Button,
  V2Combobox,
  V2SearchInput,
  V2Text,
} from "@/v2/shared/components";
import type { GarageReconVerdictFilter } from "../../domain/garageReconWebSheet.rule";
import type { GarageReconDraftStatus } from "../../hooks/useGarageReconDraft";
import type {
  GarageReconUiState,
  SetGarageReconUi,
} from "../../domain/garageReconUi.type";

export interface GarageReconToolbarProps {
  title: string;
  subtitle: string;
  ui: GarageReconUiState;
  setUi: SetGarageReconUi;
  /** Ô tìm, để Ctrl+F ở lưới đưa con trỏ tới. */
  searchRef?: React.RefObject<HTMLInputElement>;
  /** Đang xem sheet Đối soát: chỉ sheet này lọc được theo kết luận. */
  showVerdict: boolean;
  canFill: boolean;
  /** Số hàng đã điền. */
  filled: number;
  draftStatus: GarageReconDraftStatus;
  savedAt: string | null;
  onSaveDraft: () => void;
  onAddRow: () => void;
  refreshing: boolean;
  checking: boolean;
  onRefresh: () => void;
  onCheck: () => void;
  onClose: () => void;
  k: (key: string, vars?: Record<string, unknown>) => string;
}

const VERDICTS: GarageReconVerdictFilter[] = ["all", "open", "matched"];

const DraftStatus: React.FC<
  Pick<GarageReconToolbarProps, "draftStatus" | "savedAt" | "onSaveDraft" | "k">
> = ({ draftStatus, savedAt, onSaveDraft, k }) => {
  if (draftStatus === "clean" || draftStatus === "conflict") return null;
  const time = savedAt
    ? new Date(savedAt).toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";
  return (
    <div role="status" className="flex items-center gap-2">
      <V2Text
        variant="body-sm"
        color="muted"
        className={draftStatus === "error" ? "text-destructive" : undefined}
      >
        {draftStatus === "saving"
          ? k("page.saving")
          : draftStatus === "saved"
            ? k("page.saved", { time })
            : k("page.saveError")}
      </V2Text>
      {draftStatus === "error" && (
        <V2Button size="sm" variant="outline" onClick={onSaveDraft}>
          {k("page.saveRetry")}
        </V2Button>
      )}
    </div>
  );
};

/** Thanh trên của trang đối soát: tìm, lọc, trạng thái nháp và các lệnh. */
export const GarageReconToolbar: React.FC<GarageReconToolbarProps> = (
  props,
) => {
  const { ui, setUi, canFill, filled, k } = props;
  return (
    <header className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-2">
      <div className="mr-2 min-w-0">
        <V2Text as="h1" weight="semibold" truncate>
          {props.title}
        </V2Text>
        <V2Text variant="caption" color="muted" truncate>
          {props.subtitle}
        </V2Text>
      </div>
      <V2SearchInput
        inputRef={props.searchRef}
        value={ui.query}
        onChange={(query) => setUi({ query, highlight: null })}
      />
      {props.showVerdict && (
        <V2Combobox
          className="w-40"
          searchable={false}
          aria-label={k("page.verdictFilter")}
          value={ui.verdict}
          options={VERDICTS.map((value) => ({
            value,
            label: k(`page.verdicts.${value}`),
          }))}
          onValueChange={(value) =>
            setUi({ verdict: (value ?? "all") as GarageReconVerdictFilter })
          }
        />
      )}
      <div className="flex flex-wrap items-center gap-2 md:ml-auto">
        <DraftStatus {...props} />
        {canFill && <ReconciliationSheetShortcuts />}
        {canFill && (
          <V2Button
            size="sm"
            variant="outline"
            onClick={props.onAddRow}
            leftIcon={<Plus className="h-4 w-4" />}
          >
            {k("page.addRow")}
          </V2Button>
        )}
        <V2Button
          size="sm"
          variant="outline"
          isLoading={props.refreshing}
          disabled={props.refreshing || props.checking}
          onClick={props.onRefresh}
          leftIcon={<RefreshCw className="h-4 w-4" />}
        >
          {k("page.refresh")}
        </V2Button>
        {canFill && (
          <V2Button
            size="sm"
            isLoading={props.checking}
            disabled={!filled || props.checking || props.refreshing}
            onClick={props.onCheck}
          >
            {k("page.check", { count: filled })}
          </V2Button>
        )}
        <V2Button
          size="sm"
          variant="ghost"
          onClick={props.onClose}
          leftIcon={<X className="h-4 w-4" />}
        >
          {k("page.close")}
        </V2Button>
      </div>
    </header>
  );
};
GarageReconToolbar.displayName = "GarageReconToolbar";
