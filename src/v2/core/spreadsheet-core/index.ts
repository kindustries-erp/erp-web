import "./spreadsheet.locale";

// Domain + engine + utils thuần
export * from "./model";
export * from "./utils/spreadsheetTone";
export { measureCellText } from "./utils/measureCellText";
export { writeClipboardText } from "./utils/writeClipboardText";

// Hooks và helper trạng thái
export * from "./hooks/spreadsheetState.helper";
export * from "./hooks/spreadsheetShortcuts.helper";
export * from "./hooks/useSpreadsheetDraft";
export { useSpreadsheetHistory } from "./hooks/useSpreadsheetHistory";
export { useSheetSwitch } from "./hooks/useSheetSwitch";
export {
  canTakeGridFocus,
  useGridKeyFallback,
} from "./hooks/useGridKeyFallback";
export { useSpreadsheetState } from "./hooks/useSpreadsheetState.hook";
export {
  SpreadsheetPivotNotice,
  useSpreadsheetPivotOps,
  type SpreadsheetPivotOps,
} from "./hooks/useSpreadsheetPivotOps";
export type {
  PivotRangeIssue,
  SpreadsheetPivotRangeOps,
} from "./hooks/useSpreadsheetPivotRange";
export { useSpreadsheetClipboard } from "./hooks/useSpreadsheetClipboard.hook";
export { useSpreadsheetStructureOps } from "./hooks/useSpreadsheetStructureOps";
export {
  useSpreadsheetFindReplace,
  type SpreadsheetFindReplace,
} from "./hooks/useSpreadsheetFindReplace";
export {
  useSpreadsheetEditOps,
  type SpreadsheetEditOps,
} from "./hooks/useSpreadsheetEditOps";
export {
  useFormulaInputKeys,
  type UseFormulaInputKeysParams,
  type UseFormulaInputKeysResult,
} from "./hooks/useFormulaInputKeys";

// UI
export * from "./components/molecules/formula-assist";
export * from "./components/molecules/formula-bar";
export * from "./components/molecules/sheet-tabs-bar";
export * from "./components/molecules/spreadsheet-toolbar";
export * from "./components/molecules/spreadsheet-crosshair";
export * from "./components/molecules/spreadsheet-note-editor";
export * from "./components/organisms/spreadsheet-command-bar";
export * from "./components/organisms/spreadsheet-grid";
export * from "./components/organisms/spreadsheet-find-replace";
export * from "./components/organisms/spreadsheet-context-menu";
export * from "./components/organisms/spreadsheet-pivot-panel";
export * from "./components/organisms/spreadsheet-download-menu";
