import type * as React from "react";
import { Plus, Redo2, RefreshCw, Undo2, X } from "lucide-react";
import {
  ReconciliationSheetShortcuts,
  useReconciliationText,
} from "@/v2/core/reconciliation";
import {
  SpreadsheetCommandBar,
  SpreadsheetToolbarButton,
} from "@/v2/core/spreadsheet-core";
import {
  V2Button,
  V2Combobox,
  V2SearchInput,
  V2Text,
} from "@/v2/shared/components";
import type { GarageReconVerdictFilter } from "../../domain/garageReconWebSheet.rule";
import type { GarageReconDraftStatus as DraftState } from "../../hooks/useGarageReconDraft";
import type {
  GarageReconUiState,
  SetGarageReconUi,
} from "../../domain/garageReconUi.type";

import { GarageReconDraftStatus } from "./GarageReconDraftStatus";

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
  draftStatus: DraftState;
  savedAt: string | null;
  onSaveDraft: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  /** Ô địa chỉ và ô nhập của lưới. */
  formula: React.ReactNode;
  onAddRow: () => void;
  /** Nút chép số liệu sang Bảng tính cá nhân. */
  workbook?: React.ReactNode;
  refreshing: boolean;
  checking: boolean;
  onRefresh: () => void;
  onCheck: () => void;
  onClose: () => void;
  k: (key: string, vars?: Record<string, unknown>) => string;
}

const VERDICTS: GarageReconVerdictFilter[] = ["all", "open", "matched"];

/** Khối lệnh hai dòng như Bảng tính cá nhân: tên kỳ, tìm, lọc, nháp, các lệnh; dưới là thanh nhập. */
export const GarageReconToolbar: React.FC<GarageReconToolbarProps> = (
  props,
) => {
  const { ui, setUi, canFill, filled, k } = props;
  const text = useReconciliationText();
  const start = (
    <div className="min-w-0 max-w-[45vw] md:max-w-xs">
      <V2Text as="h1" variant="body-sm" weight="semibold" truncate>
        {props.title}
      </V2Text>
      <V2Text variant="caption" color="muted" truncate title={props.subtitle}>
        {props.subtitle}
      </V2Text>
    </div>
  );
  const toolbar = (
    <div className="flex w-max flex-nowrap items-center gap-2">
      {canFill && (
        <div className="flex items-center gap-0.5">
          <SpreadsheetToolbarButton
            label={text("sheetGrid.undo")}
            icon={<Undo2 className="h-3.5 w-3.5" />}
            disabled={!props.canUndo}
            onClick={props.onUndo}
          />
          <SpreadsheetToolbarButton
            label={text("sheetGrid.redo")}
            icon={<Redo2 className="h-3.5 w-3.5" />}
            disabled={!props.canRedo}
            onClick={props.onRedo}
          />
          <ReconciliationSheetShortcuts />
        </div>
      )}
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
      {props.workbook}
    </div>
  );
  const end = (
    <>
      <GarageReconDraftStatus
        draftStatus={props.draftStatus}
        savedAt={props.savedAt}
        onSaveDraft={props.onSaveDraft}
        k={k}
      />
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
    </>
  );
  return (
    <SpreadsheetCommandBar
      start={start}
      toolbar={toolbar}
      end={end}
      formula={props.formula}
    />
  );
};
GarageReconToolbar.displayName = "GarageReconToolbar";
