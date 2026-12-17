import * as React from "react";
import {
  findSpreadsheetMatches,
  parseCellAddress,
  replaceInSpreadsheet,
  SpreadsheetFindScope,
  type EvaluatedCell,
  type SelectionRange,
  type SpreadsheetSheet,
} from "../model";

export interface UseSpreadsheetFindReplaceParams {
  activeSheet: SpreadsheetSheet;
  activeEvalMap: Record<string, EvaluatedCell>;
  setSelection: (range: SelectionRange) => void;
  updateActiveSheet: (
    updater: (sheet: SpreadsheetSheet) => SpreadsheetSheet,
  ) => void;
}

/** Trạng thái tìm/thay thế (Ctrl+F, Ctrl+H). Thay tất cả là một lần commit, undo một bước. */
export function useSpreadsheetFindReplace({
  activeSheet,
  activeEvalMap,
  setSelection,
  updateActiveSheet,
}: UseSpreadsheetFindReplaceParams) {
  const [open, setOpen] = React.useState(false);
  const [showReplace, setShowReplace] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [replacement, setReplacement] = React.useState("");
  const [matchCase, setMatchCase] = React.useState(false);
  const [scope, setScope] = React.useState(SpreadsheetFindScope.VALUES);
  const [index, setIndex] = React.useState(0);

  const opts = React.useMemo(() => ({ matchCase, scope }), [matchCase, scope]);
  const matches = React.useMemo(
    () => findSpreadsheetMatches(activeSheet, activeEvalMap, query, opts),
    [activeSheet, activeEvalMap, query, opts],
  );

  const goTo = (i: number) => {
    if (matches.length === 0) return;
    const next = ((i % matches.length) + matches.length) % matches.length;
    setIndex(next);
    const p = parseCellAddress(matches[next]);
    if (!p) return;
    const cell = { row: p.row, col: p.col };
    setSelection({ start: cell, end: cell });
  };

  const replaceIn = (addrs: string[]) => {
    updateActiveSheet(
      (s) => replaceInSpreadsheet(s, addrs, query, replacement, opts).sheet,
    );
  };

  return {
    open,
    showReplace,
    openPanel: (withReplace: boolean) => {
      setOpen(true);
      setShowReplace(withReplace);
    },
    close: () => setOpen(false),
    query,
    setQuery: (q: string) => {
      setQuery(q);
      setIndex(0);
    },
    replacement,
    setReplacement,
    matchCase,
    toggleMatchCase: () => setMatchCase((v) => !v),
    scope,
    toggleScope: () =>
      setScope((s) =>
        s === SpreadsheetFindScope.VALUES
          ? SpreadsheetFindScope.FORMULAS
          : SpreadsheetFindScope.VALUES,
      ),
    matches,
    index: matches.length ? Math.min(index, matches.length - 1) : -1,
    next: () => goTo(index + 1),
    prev: () => goTo(index - 1),
    replaceCurrent: () => {
      if (matches.length)
        replaceIn([matches[Math.min(index, matches.length - 1)]]);
    },
    replaceAll: () => replaceIn(matches),
  };
}

export type SpreadsheetFindReplace = ReturnType<
  typeof useSpreadsheetFindReplace
>;
