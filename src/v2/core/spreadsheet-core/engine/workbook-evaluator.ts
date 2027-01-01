import { FormulaErrorCode } from "../domain/enums/spreadsheet.enum";
import type {
  CellRawData,
  CellScalarValue,
  EvaluatedCell,
  SpreadsheetSheet,
} from "../domain/types/spreadsheet.types";
import {
  expandRangeCoords,
  formatCellAddress,
  parseRangeRef,
} from "./cell-address";
import { formatEvaluatedValue } from "./cell-formatter";
import {
  FORMULA_FUNCTIONS,
  FormulaEvalError,
  type EvalArg,
  looseEqual,
  toBoolean,
  toNumber,
  toText,
} from "./formula-functions";
import {
  FormulaSyntaxError,
  parseFormulaAst,
  type FormulaAstNode,
} from "./formula-parser";
import { evaluateSubtotal, isSubtotalFormula } from "./formula-subtotal.helper";
import { rowPassesFilters } from "./spreadsheet-filter.helper";

function makeKey(sheetName: string, addr: string): string {
  return `${sheetName.toLowerCase()}!${addr.toUpperCase()}`;
}

/** Ô trống dùng chung một kết quả. */
const EMPTY_CELL: EvaluatedCell = {
  raw: "",
  value: null,
  display: "",
  isFormula: false,
};
/** Kết quả ô không phải công thức, theo chính đối tượng ô: sửa một ô không phải tính lại cả bảng. */
const plainCells = new WeakMap<CellRawData, EvaluatedCell>();
const formulaAsts = new WeakMap<CellRawData, FormulaAstNode>();

function evaluatePlainCell(cell: CellRawData): EvaluatedCell {
  const known = plainCells.get(cell);
  if (known) return known;
  const value = parseRawScalar(cell.raw);
  const result: EvaluatedCell = {
    raw: cell.raw,
    value,
    display: formatEvaluatedValue(value, cell.style),
    isFormula: false,
    style: cell.style,
  };
  plainCells.set(cell, result);
  return result;
}

function astOf(cell: CellRawData): FormulaAstNode {
  const known = formulaAsts.get(cell);
  if (known) return known;
  const ast = parseFormulaAst(cell.raw);
  formulaAsts.set(cell, ast);
  return ast;
}

function parseRawScalar(raw: string): CellScalarValue {
  if (raw === "") return null;
  if (raw.startsWith("'")) return raw.slice(1);
  const trimmed = raw.trim();
  if (trimmed === "") return raw;
  const upper = trimmed.toUpperCase();
  if (upper === "TRUE") return true;
  if (upper === "FALSE") return false;
  if (/^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?$/.test(trimmed)) {
    const n = Number(trimmed);
    if (Number.isFinite(n)) return n;
  }
  return raw;
}

/**
 * Kết quả của một sheet, ô nào được đọc mới tính. Bảng 10.000 dòng mà dựng kết quả cho cả 200.000 ô sau mỗi lần gõ thì
 * chậm, trong khi màn hình chỉ cần vài trăm ô. Đọc, duyệt khóa đều như object thường; ô không có thì `undefined`.
 */
function lazyResults(
  sheet: SpreadsheetSheet,
  evaluate: (sheet: SpreadsheetSheet, addr: string) => EvaluatedCell,
): Record<string, EvaluatedCell> {
  const has = (addr: string | symbol): addr is string =>
    typeof addr === "string" &&
    Object.prototype.hasOwnProperty.call(sheet.cells, addr);
  const read = (addr: string | symbol) =>
    has(addr) ? evaluate(sheet, addr) : undefined;
  return new Proxy<Record<string, EvaluatedCell>>(
    {},
    {
      get: (_, addr) => read(addr),
      has: (_, addr) => has(addr),
      ownKeys: () => Object.keys(sheet.cells),
      getOwnPropertyDescriptor: (_, addr) =>
        has(addr)
          ? { value: read(addr), enumerable: true, configurable: true }
          : undefined,
    },
  );
}

/** Kết quả tính theo `sheets` lúc gọi; coi các sheet là bất biến, sửa thì tạo sheet mới rồi gọi lại. */
export function evaluateWorkbook(
  sheets: SpreadsheetSheet[],
): Record<string, Record<string, EvaluatedCell>> {
  const sheetByName = new Map<string, SpreadsheetSheet>();
  for (const s of sheets) {
    sheetByName.set(s.name.toLowerCase(), s);
  }

  const cache = new Map<string, EvaluatedCell>();
  const visiting = new Set<string>();
  /** Nhiều công thức hay đọc cùng một vùng (SUMIFS): mỗi vùng chỉ gom giá trị một lần. */
  const ranges = new Map<string, EvalArg>();
  const hiddenRows = new Map<string, Set<number>>();
  const filteredRows = new Map<string, boolean>();

  /** Dòng ẩn tay và dòng bị lọc của mỗi sheet chỉ xét một lần, không xét lại ở từng ô. */
  const isHidden = (sheet: SpreadsheetSheet, row: number): boolean => {
    let rows = hiddenRows.get(sheet.id);
    if (!rows) {
      rows = new Set(sheet.hiddenRows ?? []);
      hiddenRows.set(sheet.id, rows);
    }
    return rows.has(row);
  };
  const isFilteredOut = (sheet: SpreadsheetSheet, row: number): boolean => {
    const key = `${sheet.id}!${row}`;
    const known = filteredRows.get(key);
    if (known !== undefined) return known;
    const out = !rowPassesFilters(
      sheet,
      row,
      (addr) => evaluateCell(sheet, addr).display,
    );
    filteredRows.set(key, out);
    return out;
  };

  const evaluateCell = (
    sheet: SpreadsheetSheet,
    addr: string,
  ): EvaluatedCell => {
    const upperAddr = addr.toUpperCase();
    const cellData: CellRawData | undefined = sheet.cells[upperAddr];
    if (!cellData) return EMPTY_CELL;
    const { raw, style } = cellData;
    if (!raw.startsWith("=")) return evaluatePlainCell(cellData);

    const key = makeKey(sheet.name, upperAddr);
    const cached = cache.get(key);
    if (cached) return cached;

    if (visiting.has(key)) {
      return {
        raw,
        value: FormulaErrorCode.CYCLE,
        display: FormulaErrorCode.CYCLE,
        error: FormulaErrorCode.CYCLE,
        isFormula: true,
        style,
      };
    }

    visiting.add(key);
    let result: EvaluatedCell;
    try {
      const value = evalNode(astOf(cellData), sheet);
      result = {
        raw,
        value,
        display: formatEvaluatedValue(value, style),
        isFormula: true,
        style,
      };
    } catch (err) {
      const code: FormulaErrorCode =
        err instanceof FormulaEvalError || err instanceof FormulaSyntaxError
          ? err.code
          : FormulaErrorCode.ERROR;
      result = {
        raw,
        value: code,
        display: code,
        error: code,
        isFormula: true,
        style,
      };
    } finally {
      visiting.delete(key);
    }

    cache.set(key, result);
    return result;
  };

  /**
   * subtotal = true (đối số của SUBTOTAL): luôn trả dạng vùng, bỏ dòng đang bị lọc ẩn
   * và bỏ ô mà bản thân là công thức SUBTOTAL. `skipManualHidden` (mã 101–111): bỏ cả dòng ẩn tay.
   */
  const resolveRefArg = (
    refStr: string,
    currentSheet: SpreadsheetSheet,
    subtotal = false,
    skipManualHidden = false,
  ): EvalArg => {
    const parsed = parseRangeRef(refStr);
    if (!parsed) throw new FormulaEvalError(FormulaErrorCode.REF);
    const targetSheet = parsed.sheetName
      ? sheetByName.get(parsed.sheetName.toLowerCase())
      : currentSheet;
    if (!targetSheet) throw new FormulaEvalError(FormulaErrorCode.REF);

    if (subtotal) {
      const values: CellScalarValue[] = [];
      for (const c of expandRangeCoords(parsed.start, parsed.end)) {
        const addr = formatCellAddress(c.row, c.col);
        if (skipManualHidden && isHidden(targetSheet, c.row)) continue;
        if (isSubtotalFormula(targetSheet.cells[addr]?.raw)) continue;
        if (isFilteredOut(targetSheet, c.row)) continue;
        const cell = evaluateCell(targetSheet, addr);
        if (cell.error) throw new FormulaEvalError(cell.error);
        values.push(cell.value);
      }
      return { kind: "range", values };
    }

    if (!parsed.isRange) {
      const addr = formatCellAddress(parsed.start.row, parsed.start.col);
      const cell = evaluateCell(targetSheet, addr);
      if (cell.error) throw new FormulaEvalError(cell.error);
      return { kind: "scalar", value: cell.value };
    }

    const rangeKey = `${targetSheet.id}!${[parsed.start, parsed.end].map((c) => formatCellAddress(c.row, c.col)).join(":")}`;
    const known = ranges.get(rangeKey);
    if (known) return known;
    const coords = expandRangeCoords(parsed.start, parsed.end);
    const values: CellScalarValue[] = coords.map((c) => {
      const addr = formatCellAddress(c.row, c.col);
      const cell = evaluateCell(targetSheet, addr);
      if (cell.error) throw new FormulaEvalError(cell.error);
      return cell.value;
    });
    const range: EvalArg = {
      kind: "range",
      values,
      rows: Math.abs(parsed.end.row - parsed.start.row) + 1,
      cols: Math.abs(parsed.end.col - parsed.start.col) + 1,
    };
    ranges.set(rangeKey, range);
    return range;
  };

  const evalNode = (
    node: FormulaAstNode,
    sheet: SpreadsheetSheet,
  ): CellScalarValue => {
    switch (node.type) {
      case "number":
      case "string":
      case "boolean":
        return node.value;
      case "error":
        throw new FormulaEvalError(node.code);
      case "ref": {
        const arg = resolveRefArg(node.ref, sheet);
        if (arg.kind === "range")
          throw new FormulaEvalError(FormulaErrorCode.VALUE);
        return arg.value;
      }
      case "unary": {
        const v = toNumber(evalNode(node.arg, sheet));
        return node.op === "-" ? -v : v;
      }
      case "percent":
        return toNumber(evalNode(node.arg, sheet)) / 100;
      case "binary":
        return evalBinary(node.op, node.left, node.right, sheet);
      case "call": {
        if (node.name === "IFERROR") {
          try {
            return node.args[0] ? evalNode(node.args[0], sheet) : null;
          } catch {
            return node.args[1] ? evalNode(node.args[1], sheet) : "";
          }
        }
        if (node.name === "IF") {
          const cond = node.args[0]
            ? toBoolean(evalNode(node.args[0], sheet))
            : false;
          if (cond) return node.args[1] ? evalNode(node.args[1], sheet) : true;
          return node.args[2] ? evalNode(node.args[2], sheet) : false;
        }
        if (node.name === "SUBTOTAL") {
          const code = node.args[0]
            ? toNumber(evalNode(node.args[0], sheet))
            : Number.NaN;
          const rest: EvalArg[] = node.args
            .slice(1)
            .map((argNode) =>
              argNode.type === "ref"
                ? resolveRefArg(argNode.ref, sheet, true, code > 100)
                : { kind: "scalar", value: evalNode(argNode, sheet) },
            );
          return evaluateSubtotal(code, rest);
        }
        const fn = FORMULA_FUNCTIONS[node.name];
        if (!fn) throw new FormulaEvalError(FormulaErrorCode.NAME);
        const args: EvalArg[] = node.args.map((argNode) =>
          argNode.type === "ref"
            ? resolveRefArg(argNode.ref, sheet)
            : { kind: "scalar", value: evalNode(argNode, sheet) },
        );
        return fn(args);
      }
    }
  };

  const evalBinary = (
    op: string,
    leftNode: FormulaAstNode,
    rightNode: FormulaAstNode,
    sheet: SpreadsheetSheet,
  ): CellScalarValue => {
    const left = evalNode(leftNode, sheet);
    const right = evalNode(rightNode, sheet);

    if (op === "&") return `${toText(left)}${toText(right)}`;
    if (op === "=") return looseEqual(left, right);
    if (op === "<>") return !looseEqual(left, right);
    if (["<", "<=", ">", ">="].includes(op)) {
      const a =
        typeof left === "string" && typeof right === "string"
          ? left
          : toNumber(left);
      const b =
        typeof left === "string" && typeof right === "string"
          ? right
          : toNumber(right);
      if (op === "<") return a < b;
      if (op === "<=") return a <= b;
      if (op === ">") return a > b;
      return a >= b;
    }

    const a = toNumber(left);
    const b = toNumber(right);
    if (op === "+") return a + b;
    if (op === "-") return a - b;
    if (op === "*") return a * b;
    if (op === "/") {
      if (b === 0) throw new FormulaEvalError(FormulaErrorCode.DIV0);
      return a / b;
    }
    if (op === "^") return Math.pow(a, b);
    throw new FormulaEvalError(FormulaErrorCode.ERROR);
  };

  const out: Record<string, Record<string, EvaluatedCell>> = {};
  for (const sheet of sheets) {
    out[sheet.id] = lazyResults(sheet, evaluateCell);
  }
  return out;
}
