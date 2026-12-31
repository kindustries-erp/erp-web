import { parseFormulaAst, type FormulaAstNode } from "./formula-parser";

const OPERATORS: Record<string, (a: number, b: number) => number> = {
  "+": (a, b) => a + b,
  "-": (a, b) => a - b,
  "*": (a, b) => a * b,
  "/": (a, b) => a / b,
};

function evaluate(node: FormulaAstNode): number {
  if (node.type === "number") return node.value;
  if (node.type === "percent") return evaluate(node.arg) / 100;
  if (node.type === "unary") {
    return node.op === "-" ? -evaluate(node.arg) : evaluate(node.arg);
  }
  if (node.type === "binary" && OPERATORS[node.op]) {
    return OPERATORS[node.op](evaluate(node.left), evaluate(node.right));
  }
  return NaN;
}

/**
 * Phép tính chỉ có số, vd. `=1.200.000+300000` hoặc `=(5000000-200000)*50%`. Có tham chiếu ô, hàm hay viết sai thì trả
 * `null`. Nhóm nghìn bằng dấu chấm được hiểu như trên màn hình.
 */
export function evaluateArithmetic(formula: string): number | null {
  const plain = formula
    .trim()
    .replace(/\d{1,3}(?:\.\d{3})+(?![\d.])/g, (group) =>
      group.replace(/\./g, ""),
    );
  if (!plain.startsWith("=")) return null;
  try {
    const value = evaluate(parseFormulaAst(plain));
    return Number.isFinite(value) ? value : null;
  } catch {
    return null;
  }
}
