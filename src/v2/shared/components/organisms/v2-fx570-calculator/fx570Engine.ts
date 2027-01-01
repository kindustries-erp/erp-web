import type {
  Fx570AngleMode,
  Fx570ErrorCode,
  Fx570EvalOptions,
  Fx570EvalResult,
} from "./fx570Calculator.type";
import {
  type Fx570Locale,
  normalizeFx570ExpressionForEval,
} from "./fx570Format.util";

type Token =
  | { type: "number"; value: number }
  | { type: "ident"; value: string }
  | { type: "op"; value: string }
  | { type: "postfix"; value: string }
  | { type: "lparen" }
  | { type: "rparen" }
  | { type: "comma" };

const MAX_FACTORIAL = 170;
const TRIG_ZERO_EPSILON = 1e-12;

class EvalErrorWithCode extends Error {
  constructor(public readonly code: Fx570ErrorCode) {
    super(code);
  }
}

const CONSTANTS: Record<string, (ans: number, memory: number) => number> = {
  pi: () => Math.PI,
  π: () => Math.PI,
  e: () => Math.E,
  ans: (ans) => ans,
  m: (_ans, memory) => memory,
};

const ONE_ARG_FUNCS = new Set([
  "sin",
  "cos",
  "tan",
  "asin",
  "acos",
  "atan",
  "sinh",
  "cosh",
  "tanh",
  "asinh",
  "acosh",
  "atanh",
  "log",
  "ln",
  "sqrt",
  "cbrt",
  "abs",
  "exp",
  "pow10",
]);

const TWO_ARG_FUNCS = new Set(["ncr", "npr", "logbase", "nthroot"]);

function toRadians(val: number, mode: Fx570AngleMode): number {
  if (mode === "DEG") return (val * Math.PI) / 180;
  if (mode === "GRAD") return (val * Math.PI) / 200;
  return val;
}

function fromRadians(rad: number, mode: Fx570AngleMode): number {
  if (mode === "DEG") return (rad * 180) / Math.PI;
  if (mode === "GRAD") return (rad * 200) / Math.PI;
  return rad;
}

function cleanTrigZero(val: number): number {
  return Math.abs(val) < TRIG_ZERO_EPSILON ? 0 : val;
}

function factorial(n: number): number {
  if (!Number.isInteger(n) || n < 0 || n > MAX_FACTORIAL) {
    throw new EvalErrorWithCode("MathError");
  }
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

function permutations(n: number, r: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) {
    throw new EvalErrorWithCode("MathError");
  }
  if (n > MAX_FACTORIAL) throw new EvalErrorWithCode("MathError");
  let res = 1;
  for (let i = 0; i < r; i++) {
    res *= n - i;
    if (!Number.isFinite(res)) throw new EvalErrorWithCode("MathError");
  }
  return res;
}

function combinations(n: number, r: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(r) || n < 0 || r < 0 || r > n) {
    throw new EvalErrorWithCode("MathError");
  }
  const k = Math.min(r, n - r);
  let res = 1;
  for (let i = 1; i <= k; i++) {
    res = (res * (n - k + i)) / i;
    if (!Number.isFinite(res)) throw new EvalErrorWithCode("MathError");
  }
  return Math.round(res);
}

function normalizeExpression(raw: string, locale: Fx570Locale): string {
  const preNormalized = raw
    .trim()
    .replace(/^=+/, "")
    .replace(/×10\^/g, "*10^")
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/π/g, "pi")
    .replace(/sin⁻¹/g, "asin")
    .replace(/cos⁻¹/g, "acos")
    .replace(/tan⁻¹/g, "atan")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/⁻¹/g, "^(-1)")
    .replace(/∛/g, "cbrt")
    .replace(/√/g, "sqrt");
  return normalizeFx570ExpressionForEval(preNormalized, locale);
}

function isValueEnd(tok: Token | undefined): boolean {
  if (!tok) return false;
  if (
    tok.type === "number" ||
    tok.type === "rparen" ||
    tok.type === "postfix"
  ) {
    return true;
  }
  if (tok.type === "ident") {
    const lower = tok.value.toLowerCase();
    return lower in CONSTANTS;
  }
  return false;
}

function isValueStart(tok: Token): boolean {
  return tok.type === "number" || tok.type === "lparen" || tok.type === "ident";
}

function tokenize(expr: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  const pushWithImplicitMul = (tok: Token) => {
    const prev = tokens[tokens.length - 1];
    if (isValueEnd(prev) && isValueStart(tok)) {
      tokens.push({ type: "op", value: "*" });
    }
    tokens.push(tok);
  };

  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    if ((ch >= "0" && ch <= "9") || ch === ".") {
      const start = i;
      let hasDot = ch === ".";
      i++;
      while (i < expr.length) {
        const c = expr[i];
        if (c >= "0" && c <= "9") {
          i++;
        } else if (c === "." && !hasDot) {
          hasDot = true;
          i++;
        } else {
          break;
        }
      }
      // Scientific notation e.g. 1.5e-3 or 2E6
      if (
        (expr[i] === "e" || expr[i] === "E") &&
        i + 1 < expr.length &&
        ((expr[i + 1] >= "0" && expr[i + 1] <= "9") ||
          ((expr[i + 1] === "+" || expr[i + 1] === "-") &&
            i + 2 < expr.length &&
            expr[i + 2] >= "0" &&
            expr[i + 2] <= "9"))
      ) {
        i++;
        if (expr[i] === "+" || expr[i] === "-") i++;
        while (i < expr.length && expr[i] >= "0" && expr[i] <= "9") i++;
      }

      const rawNum = expr.slice(start, i);
      if (rawNum === ".") throw new EvalErrorWithCode("SyntaxError");
      const val = Number(rawNum);
      if (!Number.isFinite(val)) throw new EvalErrorWithCode("MathError");
      pushWithImplicitMul({ type: "number", value: val });
      continue;
    }

    if (/[a-zA-Z]/.test(ch)) {
      const start = i;
      while (i < expr.length && /[a-zA-Z0-9_]/.test(expr[i])) i++;
      const word = expr.slice(start, i);
      const lower = word.toLowerCase();
      if (lower === "ncr" || lower === "npr") {
        // Support infix `5 nCr 2` as well as functional `nCr(5, 2)`
        const afterWs = expr.slice(i).trimStart();
        if (afterWs.startsWith("(")) {
          pushWithImplicitMul({ type: "ident", value: lower });
        } else {
          tokens.push({ type: "op", value: lower });
        }
      } else {
        pushWithImplicitMul({ type: "ident", value: lower });
      }
      continue;
    }

    if (ch === "(") {
      pushWithImplicitMul({ type: "lparen" });
      i++;
      continue;
    }
    if (ch === ")") {
      tokens.push({ type: "rparen" });
      i++;
      continue;
    }
    if (ch === ",") {
      tokens.push({ type: "comma" });
      i++;
      continue;
    }
    if (ch === "!" || ch === "%") {
      tokens.push({ type: "postfix", value: ch });
      i++;
      continue;
    }
    if (ch === "+" || ch === "-" || ch === "*" || ch === "/" || ch === "^") {
      tokens.push({ type: "op", value: ch });
      i++;
      continue;
    }

    throw new EvalErrorWithCode("SyntaxError");
  }

  return tokens;
}

function applyOneArgFunc(
  fn: string,
  arg: number,
  angleMode: Fx570AngleMode,
): number {
  switch (fn) {
    case "sin":
      return cleanTrigZero(Math.sin(toRadians(arg, angleMode)));
    case "cos":
      return cleanTrigZero(Math.cos(toRadians(arg, angleMode)));
    case "tan": {
      const rad = toRadians(arg, angleMode);
      const cosVal = Math.cos(rad);
      if (Math.abs(cosVal) < TRIG_ZERO_EPSILON) {
        throw new EvalErrorWithCode("MathError");
      }
      return cleanTrigZero(Math.sin(rad) / cosVal);
    }
    case "asin":
      if (arg < -1 || arg > 1) throw new EvalErrorWithCode("MathError");
      return fromRadians(Math.asin(arg), angleMode);
    case "acos":
      if (arg < -1 || arg > 1) throw new EvalErrorWithCode("MathError");
      return fromRadians(Math.acos(arg), angleMode);
    case "atan":
      return fromRadians(Math.atan(arg), angleMode);
    case "sinh":
      return Math.sinh(arg);
    case "cosh":
      return Math.cosh(arg);
    case "tanh":
      return Math.tanh(arg);
    case "asinh":
      return Math.asinh(arg);
    case "acosh":
      if (arg < 1) throw new EvalErrorWithCode("MathError");
      return Math.acosh(arg);
    case "atanh":
      if (arg <= -1 || arg >= 1) throw new EvalErrorWithCode("MathError");
      return Math.atanh(arg);
    case "log":
      if (arg <= 0) throw new EvalErrorWithCode("MathError");
      return Math.log10(arg);
    case "ln":
      if (arg <= 0) throw new EvalErrorWithCode("MathError");
      return Math.log(arg);
    case "sqrt":
      if (arg < 0) throw new EvalErrorWithCode("MathError");
      return Math.sqrt(arg);
    case "cbrt":
      return Math.cbrt(arg);
    case "abs":
      return Math.abs(arg);
    case "exp":
      return Math.exp(arg);
    case "pow10":
      return Math.pow(10, arg);
    default:
      throw new EvalErrorWithCode("SyntaxError");
  }
}

function applyTwoArgFunc(fn: string, a: number, b: number): number {
  switch (fn) {
    case "ncr":
      return combinations(a, b);
    case "npr":
      return permutations(a, b);
    case "logbase":
      if (a <= 0 || a === 1 || b <= 0) throw new EvalErrorWithCode("MathError");
      return Math.log(b) / Math.log(a);
    case "nthroot":
      if (a === 0) throw new EvalErrorWithCode("MathError");
      if (b < 0 && !Number.isInteger(a)) {
        throw new EvalErrorWithCode("MathError");
      }
      if (b < 0 && Math.abs(a % 2) === 0) {
        throw new EvalErrorWithCode("MathError");
      }
      if (b < 0) return -Math.pow(-b, 1 / a);
      return Math.pow(b, 1 / a);
    default:
      throw new EvalErrorWithCode("SyntaxError");
  }
}

function evaluateTokens(
  tokens: Token[],
  angleMode: Fx570AngleMode,
  ans: number,
  memory: number,
): number {
  if (tokens.length === 0) throw new EvalErrorWithCode("SyntaxError");
  let pos = 0;
  const peek = (): Token | undefined => tokens[pos];
  const consume = (): Token => tokens[pos++];

  const parseExpression = (): number => {
    let left = parseTerm();
    while (true) {
      const tok = peek();
      if (tok?.type === "op" && (tok.value === "+" || tok.value === "-")) {
        consume();
        const termStart = pos;
        const term = parseTerm();
        // Như máy tính điện thoại: `a + 10%` cộng 10% của `a`
        const right = isPurePercentTerm(termStart) ? left * term : term;
        left = tok.value === "+" ? left + right : left - right;
      } else {
        break;
      }
    }
    return left;
  };

  const isPurePercentTerm = (start: number): boolean => {
    if (tokens[start]?.type !== "number" || pos < start + 2) return false;
    return tokens
      .slice(start + 1, pos)
      .every((tok) => tok.type === "postfix" && tok.value === "%");
  };

  const parseTerm = (): number => {
    let left = parseCombinatoric();
    while (true) {
      const tok = peek();
      if (tok?.type === "op" && (tok.value === "*" || tok.value === "/")) {
        consume();
        const right = parseCombinatoric();
        if (tok.value === "/") {
          if (right === 0) throw new EvalErrorWithCode("MathError");
          left = left / right;
        } else {
          left = left * right;
        }
      } else {
        break;
      }
    }
    return left;
  };

  const parseCombinatoric = (): number => {
    let left = parseUnary();
    while (true) {
      const tok = peek();
      if (tok?.type === "op" && (tok.value === "ncr" || tok.value === "npr")) {
        consume();
        const right = parseUnary();
        left =
          tok.value === "ncr"
            ? combinations(left, right)
            : permutations(left, right);
      } else {
        break;
      }
    }
    return left;
  };

  // Dấu âm đứng dưới lũy thừa như Casio: -3^2 = -9, (-3)^2 = 9
  const parsePower = (): number => {
    const base = parsePostfix();
    const tok = peek();
    if (tok?.type === "op" && tok.value === "^") {
      consume();
      const exp = parseUnary();
      if (base < 0 && !Number.isInteger(exp)) {
        throw new EvalErrorWithCode("MathError");
      }
      if (base === 0 && exp < 0) throw new EvalErrorWithCode("MathError");
      const res = Math.pow(base, exp);
      if (!Number.isFinite(res)) throw new EvalErrorWithCode("MathError");
      return res;
    }
    return base;
  };

  const parseUnary = (): number => {
    const tok = peek();
    if (tok?.type === "op" && (tok.value === "+" || tok.value === "-")) {
      consume();
      const inner = parseUnary();
      return tok.value === "-" ? -inner : inner;
    }
    return parsePower();
  };

  const parsePostfix = (): number => {
    let val = parsePrimary();
    while (true) {
      const tok = peek();
      if (tok?.type === "postfix") {
        consume();
        val = tok.value === "!" ? factorial(val) : val / 100;
      } else {
        break;
      }
    }
    return val;
  };

  const parsePrimary = (): number => {
    const tok = peek();
    if (!tok) throw new EvalErrorWithCode("SyntaxError");

    if (tok.type === "number") {
      consume();
      return tok.value;
    }

    if (tok.type === "lparen") {
      consume();
      const inner = parseExpression();
      const close = peek();
      if (close?.type !== "rparen") throw new EvalErrorWithCode("SyntaxError");
      consume();
      return inner;
    }

    if (tok.type === "ident") {
      consume();
      const name = tok.value.toLowerCase();

      if (name in CONSTANTS) {
        return CONSTANTS[name](ans, memory);
      }

      if (ONE_ARG_FUNCS.has(name)) {
        const next = peek();
        if (next?.type === "lparen") {
          consume();
          const arg = parseExpression();
          if (peek()?.type !== "rparen") {
            throw new EvalErrorWithCode("SyntaxError");
          }
          consume();
          return applyOneArgFunc(name, arg, angleMode);
        }
        // Allow `sin 30` or `sqrt 9` without parens
        const arg = parseUnary();
        return applyOneArgFunc(name, arg, angleMode);
      }

      if (TWO_ARG_FUNCS.has(name)) {
        if (peek()?.type !== "lparen") {
          throw new EvalErrorWithCode("SyntaxError");
        }
        consume();
        const arg1 = parseExpression();
        if (peek()?.type !== "comma") {
          throw new EvalErrorWithCode("SyntaxError");
        }
        consume();
        const arg2 = parseExpression();
        if (peek()?.type !== "rparen") {
          throw new EvalErrorWithCode("SyntaxError");
        }
        consume();
        return applyTwoArgFunc(name, arg1, arg2);
      }

      throw new EvalErrorWithCode("SyntaxError");
    }

    throw new EvalErrorWithCode("SyntaxError");
  };

  const result = parseExpression();
  if (pos !== tokens.length) throw new EvalErrorWithCode("SyntaxError");
  if (!Number.isFinite(result)) throw new EvalErrorWithCode("MathError");
  return result;
}

export function formatFx570Number(
  value: number,
  locale: "vi" | "en" = "vi",
): { rawValue: string; formattedValue: string } {
  const clean = Number(value.toPrecision(12));
  const finalValue = Object.is(clean, -0) ? 0 : clean;
  const rawValue = String(finalValue);

  if (
    finalValue !== 0 &&
    (Math.abs(finalValue) >= 1e12 || Math.abs(finalValue) < 1e-8)
  ) {
    return {
      rawValue,
      formattedValue: finalValue.toExponential(8).replace(/\.?0+e/, "e"),
    };
  }

  const intlLocale = locale === "en" ? "en-US" : "vi-VN";
  const formattedValue = new Intl.NumberFormat(intlLocale, {
    maximumFractionDigits: 10,
  }).format(finalValue);
  return { rawValue, formattedValue };
}

/**
 * Pure scientific calculator evaluator for Casio fx-570ES expressions (no `eval` or `Function`).
 */
export function evaluateFx570Expression(
  input: string,
  options: Fx570EvalOptions = {},
): Fx570EvalResult {
  const { angleMode = "DEG", ans = 0, memory = 0, locale = "vi" } = options;
  const displayExpr = input.trim().replace(/^=+/, "").trim();

  if (!displayExpr) {
    return {
      ok: false,
      expression: displayExpr,
      errorCode: "SyntaxError",
    };
  }

  try {
    const normalized = normalizeExpression(displayExpr, locale);
    const tokens = tokenize(normalized);
    const value = evaluateTokens(tokens, angleMode, ans, memory);
    const { rawValue, formattedValue } = formatFx570Number(value, locale);
    return {
      ok: true,
      expression: displayExpr,
      value: Number(rawValue),
      rawValue,
      formattedValue,
    };
  } catch (err) {
    if (err instanceof EvalErrorWithCode) {
      return {
        ok: false,
        expression: displayExpr,
        errorCode: err.code,
      };
    }
    return {
      ok: false,
      expression: displayExpr,
      errorCode: "SyntaxError",
    };
  }
}
