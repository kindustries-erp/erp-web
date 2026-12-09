import { FormulaErrorCode } from "../domain/enums/spreadsheet.enum";

export type FormulaAstNode =
  | { type: "number"; value: number }
  | { type: "string"; value: string }
  | { type: "boolean"; value: boolean }
  | { type: "error"; code: FormulaErrorCode }
  | { type: "ref"; ref: string }
  | { type: "unary"; op: "+" | "-"; arg: FormulaAstNode }
  | { type: "percent"; arg: FormulaAstNode }
  | {
      type: "binary";
      op: string;
      left: FormulaAstNode;
      right: FormulaAstNode;
    }
  | { type: "call"; name: string; args: FormulaAstNode[] };

export class FormulaSyntaxError extends Error {
  constructor(public readonly code: FormulaErrorCode = FormulaErrorCode.ERROR) {
    super(code);
  }
}

type TokenType =
  | "NUMBER"
  | "STRING"
  | "BOOLEAN"
  | "ERROR"
  | "REF"
  | "IDENT"
  | "OP"
  | "LPAREN"
  | "RPAREN"
  | "COMMA"
  | "PERCENT"
  | "EOF";

interface Token {
  type: TokenType;
  value: string;
}

const KNOWN_ERRORS = new Set<string>(Object.values(FormulaErrorCode));

export function tokenizeFormula(input: string): Token[] {
  const src = input.startsWith("=") ? input.slice(1) : input;
  const tokens: Token[] = [];
  let i = 0;

  while (i < src.length) {
    const ch = src[i];
    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }

    if (ch === '"') {
      let str = "";
      i += 1;
      while (i < src.length) {
        if (src[i] === '"') {
          if (src[i + 1] === '"') {
            str += '"';
            i += 2;
          } else {
            break;
          }
        } else {
          str += src[i];
          i += 1;
        }
      }
      if (i >= src.length || src[i] !== '"') {
        throw new FormulaSyntaxError(FormulaErrorCode.ERROR);
      }
      i += 1;
      tokens.push({ type: "STRING", value: str });
      continue;
    }

    if (ch === "#") {
      const errMatch = /^#[A-Z0-9/!?]+/i.exec(src.slice(i));
      const code = errMatch
        ? errMatch[0].toUpperCase()
        : FormulaErrorCode.ERROR;
      tokens.push({
        type: "ERROR",
        value: KNOWN_ERRORS.has(code) ? code : FormulaErrorCode.ERROR,
      });
      i += errMatch ? errMatch[0].length : 1;
      continue;
    }

    if (/\d/.test(ch) || (ch === "." && /\d/.test(src[i + 1] ?? ""))) {
      const numMatch = /^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/.exec(
        src.slice(i),
      );
      if (!numMatch) throw new FormulaSyntaxError(FormulaErrorCode.ERROR);
      tokens.push({ type: "NUMBER", value: numMatch[0] });
      i += numMatch[0].length;
      continue;
    }

    if (ch === "'") {
      const quotedSheet =
        /^'([^']+)'!(\$?[A-Z]+\$?\d+(?::\$?[A-Z]+\$?\d+)?)/i.exec(src.slice(i));
      if (!quotedSheet) throw new FormulaSyntaxError(FormulaErrorCode.REF);
      tokens.push({ type: "REF", value: quotedSheet[0] });
      i += quotedSheet[0].length;
      continue;
    }

    if (ch === "$" || /[A-Za-z_]/.test(ch)) {
      const rest = src.slice(i);
      const sheetRef =
        /^[A-Za-z0-9_.\u00C0-\u1EF9-]+!\$?[A-Z]+\$?\d+(?::\$?[A-Z]+\$?\d+)?/i.exec(
          rest,
        );
      if (sheetRef) {
        tokens.push({ type: "REF", value: sheetRef[0] });
        i += sheetRef[0].length;
        continue;
      }

      const rangeRef = /^\$?[A-Z]{1,3}\$?\d+:\$?[A-Z]{1,3}\$?\d+/i.exec(rest);
      if (rangeRef) {
        tokens.push({ type: "REF", value: rangeRef[0].toUpperCase() });
        i += rangeRef[0].length;
        continue;
      }

      const cellRef = /^\$?[A-Z]{1,3}\$?\d+(?![A-Za-z0-9_(])/i.exec(rest);
      if (cellRef) {
        tokens.push({ type: "REF", value: cellRef[0].toUpperCase() });
        i += cellRef[0].length;
        continue;
      }

      const ident = /^[A-Za-z_][A-Za-z0-9_.]*/.exec(rest);
      if (ident) {
        const upper = ident[0].toUpperCase();
        if (upper === "TRUE" || upper === "FALSE") {
          tokens.push({ type: "BOOLEAN", value: upper });
        } else {
          tokens.push({ type: "IDENT", value: upper });
        }
        i += ident[0].length;
        continue;
      }
    }

    const twoChar = src.slice(i, i + 2);
    if (twoChar === "<>" || twoChar === "<=" || twoChar === ">=") {
      tokens.push({ type: "OP", value: twoChar });
      i += 2;
      continue;
    }

    if ("+-*/^&=<>".includes(ch)) {
      tokens.push({ type: "OP", value: ch });
      i += 1;
      continue;
    }
    if (ch === "%") {
      tokens.push({ type: "PERCENT", value: "%" });
      i += 1;
      continue;
    }
    if (ch === "(") {
      tokens.push({ type: "LPAREN", value: "(" });
      i += 1;
      continue;
    }
    if (ch === ")") {
      tokens.push({ type: "RPAREN", value: ")" });
      i += 1;
      continue;
    }
    if (ch === "," || ch === ";") {
      tokens.push({ type: "COMMA", value: "," });
      i += 1;
      continue;
    }

    throw new FormulaSyntaxError(FormulaErrorCode.ERROR);
  }

  tokens.push({ type: "EOF", value: "" });
  return tokens;
}

class Parser {
  private pos = 0;

  constructor(private readonly tokens: Token[]) {}

  private peek(): Token {
    return this.tokens[this.pos] ?? { type: "EOF", value: "" };
  }

  private consume(): Token {
    const tok = this.peek();
    this.pos += 1;
    return tok;
  }

  parse(): FormulaAstNode {
    const node = this.parseComparison();
    if (this.peek().type !== "EOF") {
      throw new FormulaSyntaxError(FormulaErrorCode.ERROR);
    }
    return node;
  }

  private parseComparison(): FormulaAstNode {
    let left = this.parseConcat();
    while (
      this.peek().type === "OP" &&
      ["=", "<>", "<", "<=", ">", ">="].includes(this.peek().value)
    ) {
      const op = this.consume().value;
      const right = this.parseConcat();
      left = { type: "binary", op, left, right };
    }
    return left;
  }

  private parseConcat(): FormulaAstNode {
    let left = this.parseAdditive();
    while (this.peek().type === "OP" && this.peek().value === "&") {
      const op = this.consume().value;
      const right = this.parseAdditive();
      left = { type: "binary", op, left, right };
    }
    return left;
  }

  private parseAdditive(): FormulaAstNode {
    let left = this.parseMultiplicative();
    while (
      this.peek().type === "OP" &&
      (this.peek().value === "+" || this.peek().value === "-")
    ) {
      const op = this.consume().value;
      const right = this.parseMultiplicative();
      left = { type: "binary", op, left, right };
    }
    return left;
  }

  private parseMultiplicative(): FormulaAstNode {
    let left = this.parsePower();
    while (
      this.peek().type === "OP" &&
      (this.peek().value === "*" || this.peek().value === "/")
    ) {
      const op = this.consume().value;
      const right = this.parsePower();
      left = { type: "binary", op, left, right };
    }
    return left;
  }

  private parsePower(): FormulaAstNode {
    let left = this.parseUnary();
    if (this.peek().type === "OP" && this.peek().value === "^") {
      const op = this.consume().value;
      const right = this.parsePower();
      left = { type: "binary", op, left, right };
    }
    return left;
  }

  private parseUnary(): FormulaAstNode {
    if (
      this.peek().type === "OP" &&
      (this.peek().value === "+" || this.peek().value === "-")
    ) {
      const op = this.consume().value as "+" | "-";
      return { type: "unary", op, arg: this.parseUnary() };
    }
    return this.parsePostfix();
  }

  private parsePostfix(): FormulaAstNode {
    let node = this.parsePrimary();
    while (this.peek().type === "PERCENT") {
      this.consume();
      node = { type: "percent", arg: node };
    }
    return node;
  }

  private parsePrimary(): FormulaAstNode {
    const tok = this.peek();
    if (tok.type === "NUMBER") {
      this.consume();
      return { type: "number", value: Number(tok.value) };
    }
    if (tok.type === "STRING") {
      this.consume();
      return { type: "string", value: tok.value };
    }
    if (tok.type === "BOOLEAN") {
      this.consume();
      return { type: "boolean", value: tok.value === "TRUE" };
    }
    if (tok.type === "ERROR") {
      this.consume();
      return { type: "error", code: tok.value as FormulaErrorCode };
    }
    if (tok.type === "REF") {
      this.consume();
      return { type: "ref", ref: tok.value };
    }
    if (tok.type === "IDENT") {
      this.consume();
      if (this.peek().type !== "LPAREN") {
        throw new FormulaSyntaxError(FormulaErrorCode.NAME);
      }
      this.consume(); // (
      const args: FormulaAstNode[] = [];
      if (this.peek().type !== "RPAREN") {
        args.push(this.parseComparison());
        while (this.peek().type === "COMMA") {
          this.consume();
          args.push(this.parseComparison());
        }
      }
      if (this.peek().type !== "RPAREN") {
        throw new FormulaSyntaxError(FormulaErrorCode.ERROR);
      }
      this.consume(); // )
      return { type: "call", name: tok.value, args };
    }
    if (tok.type === "LPAREN") {
      this.consume();
      const expr = this.parseComparison();
      if (this.peek().type !== "RPAREN") {
        throw new FormulaSyntaxError(FormulaErrorCode.ERROR);
      }
      this.consume();
      return expr;
    }
    throw new FormulaSyntaxError(FormulaErrorCode.ERROR);
  }
}

export function parseFormulaAst(formula: string): FormulaAstNode {
  const tokens = tokenizeFormula(formula);
  return new Parser(tokens).parse();
}

export function extractAstRefs(
  node: FormulaAstNode,
  out = new Set<string>(),
): Set<string> {
  switch (node.type) {
    case "ref":
      out.add(node.ref);
      break;
    case "unary":
    case "percent":
      extractAstRefs(node.arg, out);
      break;
    case "binary":
      extractAstRefs(node.left, out);
      extractAstRefs(node.right, out);
      break;
    case "call":
      node.args.forEach((arg) => extractAstRefs(arg, out));
      break;
    default:
      break;
  }
  return out;
}
