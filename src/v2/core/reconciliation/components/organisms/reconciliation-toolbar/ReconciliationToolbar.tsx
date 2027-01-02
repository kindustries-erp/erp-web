import type * as React from "react";
import { History, Plus, Redo2, RefreshCw, Undo2, X } from "lucide-react";
import {
  SpreadsheetCommandBar,
  SpreadsheetToolbarButton,
} from "@/v2/core/spreadsheet-core";
import { V2Button, V2SearchInput } from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";
import type {
  ReconciliationQuickFilters,
  SetReconciliationQuickFilters,
} from "../../../domain/types/reconciliationUi.types";
import type { ReconciliationDraftStatus as DraftState } from "../../../hooks/useReconciliationDraft";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import { ReconciliationSheetShortcuts } from "../../molecules/reconciliation-sheet-shortcuts";
import { ReconciliationDraftStatus } from "./ReconciliationDraftStatus";
import {
  ReconciliationSheetFilter,
  type ReconciliationSheetFilterKind,
} from "./ReconciliationSheetFilter";
import { ReconciliationToolbarTitle } from "./ReconciliationToolbarTitle";

export interface ReconciliationToolbarProps {
  title: string;
  subtitle: string;
  ui: ReconciliationQuickFilters;
  setUi: SetReconciliationQuickFilters;
  /** Ô tìm, để Ctrl+F ở lưới đưa con trỏ tới. */
  searchRef?: React.RefObject<HTMLInputElement>;
  /** Bộ lọc nhanh của sheet đang xem. */
  filter: ReconciliationSheetFilterKind;
  /** Các kết luận lọc được, `all` đứng đầu; chữ ở `page.verdicts.<tên>`. */
  verdicts: readonly string[];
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
  /** Có: hiện nút thêm hàng. */
  onAddRow?: () => void;
  /** Nút riêng của module, đứng cuối thanh nhập (vd. nhận gợi ý). */
  action?: React.ReactNode;
  /** Các nút về cách xem và lấy số liệu ra. */
  tools?: React.ReactNode;
  refreshing: boolean;
  checking: boolean;
  onRefresh: () => void;
  onCheck: () => void;
  /** Mở lịch sử các lần ghi. */
  onHistory: () => void;
  onClose: () => void;
  k: (key: string, vars?: Record<string, unknown>) => string;
}

/** Khối lệnh hai dòng như Bảng tính cá nhân: tên kỳ, tìm, lọc, nháp, các lệnh; dưới là thanh nhập. */
export const ReconciliationToolbar: React.FC<ReconciliationToolbarProps> = (
  props,
) => {
  const { ui, setUi, canFill, filled, k } = props;
  const text = useReconciliationText();
  const toolbar = (
    <div className="flex w-max flex-nowrap items-center gap-1">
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
      <ReconciliationSheetFilter
        ui={ui}
        setUi={setUi}
        filter={props.filter}
        verdicts={props.verdicts}
        edited={filled}
        k={k}
      />
      {canFill && props.onAddRow && (
        <SpreadsheetToolbarButton
          label={k("page.addRow")}
          icon={<Plus className="h-3.5 w-3.5" />}
          onClick={props.onAddRow}
        />
      )}
      {props.tools}
      <SpreadsheetToolbarButton
        label={k("page.refresh")}
        icon={
          <RefreshCw
            className={cn("h-3.5 w-3.5", props.refreshing && "animate-spin")}
          />
        }
        disabled={props.refreshing || props.checking}
        onClick={props.onRefresh}
      />
      <SpreadsheetToolbarButton
        label={k("page.history")}
        icon={<History className="h-3.5 w-3.5" />}
        onClick={props.onHistory}
      />
    </div>
  );
  const end = (
    <>
      {canFill && (
        <ReconciliationDraftStatus
          draftStatus={props.draftStatus}
          savedAt={props.savedAt}
          onSaveDraft={props.onSaveDraft}
          k={k}
        />
      )}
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
      start={
        <ReconciliationToolbarTitle
          title={props.title}
          subtitle={props.subtitle}
        />
      }
      toolbar={toolbar}
      end={end}
      formula={
        canFill && props.action ? (
          <div className="flex items-center gap-2 pr-2">
            <div className="min-w-0 flex-1">{props.formula}</div>
            {props.action}
          </div>
        ) : (
          props.formula
        )
      }
    />
  );
};
ReconciliationToolbar.displayName = "ReconciliationToolbar";
