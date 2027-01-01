export interface V2CalculatorResult {
  expression: string;
  value: number;
  rawValue: string;
  formattedValue: string;
}

const VALID_EXPR_PATTERN = /^[0-9+\-*/×÷%().=\s]+$/;
const PERCENT_TERM_PATTERN = /^[0-9.]+%+$/;
const HAS_OPERATOR_PATTERN = /[+\-*/×÷%]/;

/**
 * Recursive-descent math expression parser (no `eval` or `Function`).
 * Supports `+`, `-`, `*` (`×`), `/` (`÷`), parentheses `( )`, unary `+/-`, and `%` (`/ 100`,
 * or a share of the left side right after `+`/`-`: `200 + 10%` = 220).
 */
export function evaluateCalculatorExpression(
  input: string,
  locale: "vi" | "en" = "vi",
): V2CalculatorResult | null {
  const trimmed = input.trim();
  if (!trimmed || !VALID_EXPR_PATTERN.test(trimmed)) return null;

  const normalized = trimmed
    .replace(/^=+/, "")
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/\s+/g, "");

  if (!normalized || !HAS_OPERATOR_PATTERN.test(normalized)) return null;
  // Reject plain signed number like "-123" or "+50" with no binary/percent operator
  if (/^[+-]?\d+(?:\.\d+)?$/.test(normalized)) return null;

  let pos = 0;

  const peek = () => normalized[pos];
  const consume = () => normalized[pos++];

  const parseNumber = (): number | null => {
    const start = pos;
    let hasDot = false;
    while (pos < normalized.length) {
      const ch = normalized[pos];
      if (ch >= "0" && ch <= "9") {
        pos++;
      } else if (ch === "." && !hasDot) {
        hasDot = true;
        pos++;
      } else {
        break;
      }
    }
    if (pos === start) return null;
    const raw = normalized.slice(start, pos);
    if (raw === ".") return null;
    const num = Number(raw);
    return Number.isFinite(num) ? num : null;
  };

  const parseFactor = (): number | null => {
    const ch = peek();
    if (ch === "+" || ch === "-") {
      consume();
      const inner = parseFactor();
      if (inner === null) return null;
      return ch === "-" ? -inner : inner;
    }

    let value: number | null;
    if (ch === "(") {
      consume();
      value = parseExpression();
      if (value === null || peek() !== ")") return null;
      consume();
    } else {
      value = parseNumber();
      if (value === null) return null;
    }

    while (peek() === "%") {
      consume();
      value = value / 100;
    }
    return value;
  };

  const parseTerm = (): number | null => {
    let left = parseFactor();
    if (left === null) return null;

    while (peek() === "*" || peek() === "/") {
      const op = consume();
      const right = parseFactor();
      if (right === null) return null;
      if (op === "/") {
        if (right === 0) return null;
        left = left / right;
      } else {
        left = left * right;
      }
    }
    return left;
  };

  const parseExpression = (): number | null => {
    let left = parseTerm();
    if (left === null) return null;

    while (peek() === "+" || peek() === "-") {
      const op = consume();
      const termStart = pos;
      const term: number | null = parseTerm();
      if (term === null) return null;
      // `a + 10%` cộng 10% của `a`, cùng quy tắc với máy tính fx-570ES
      const right: number = PERCENT_TERM_PATTERN.test(
        normalized.slice(termStart, pos),
      )
        ? left * term
        : term;
      left = op === "+" ? left + right : left - right;
    }
    return left;
  };

  const parsed = parseExpression();
  if (
    parsed === null ||
    pos !== normalized.length ||
    !Number.isFinite(parsed)
  ) {
    return null;
  }

  const clean = Number(parsed.toPrecision(12));
  const finalValue = Object.is(clean, -0) ? 0 : clean;
  const intlLocale = locale === "en" ? "en-US" : "vi-VN";
  const formattedValue = new Intl.NumberFormat(intlLocale, {
    maximumFractionDigits: 6,
  }).format(finalValue);

  return {
    expression: trimmed.replace(/^=+/, "").trim(),
    value: finalValue,
    rawValue: String(finalValue),
    formattedValue,
  };
}
