export type Fx570KeyAction =
  | { type: "insert"; text: string; cursorOffsetFromEnd?: number }
  | { type: "shift" }
  | { type: "mode" }
  | { type: "delete" }
  | { type: "clear" }
  | { type: "evaluate" }
  | { type: "cursorLeft" }
  | { type: "cursorRight" }
  | { type: "memoryAdd" }
  | { type: "memorySub" }
  | { type: "memoryRecall" }
  | { type: "memoryClear" };

export type Fx570KeyTone =
  | "shift"
  | "sci"
  | "num"
  | "op"
  | "danger"
  | "primary";

export interface Fx570KeyDef {
  id: string;
  label: string;
  shiftLabel?: string;
  tone: Fx570KeyTone;
  action: Fx570KeyAction;
  shiftAction?: Fx570KeyAction;
}

export const FX570_SCIENTIFIC_ROWS: Fx570KeyDef[][] = [
  [
    {
      id: "shift",
      label: "SHIFT",
      tone: "shift",
      action: { type: "shift" },
    },
    {
      id: "mode",
      label: "MODE",
      tone: "sci",
      action: { type: "mode" },
    },
    {
      id: "inv",
      label: "x⁻¹",
      shiftLabel: "x!",
      tone: "sci",
      action: { type: "insert", text: "⁻¹" },
      shiftAction: { type: "insert", text: "!" },
    },
    {
      id: "pow",
      label: "xʸ",
      shiftLabel: "ʸ√x",
      tone: "sci",
      action: { type: "insert", text: "^" },
      shiftAction: {
        type: "insert",
        text: "nthRoot(; )",
        cursorOffsetFromEnd: -3,
      },
    },
    {
      id: "logbase",
      label: "logₐ",
      shiftLabel: "◀",
      tone: "sci",
      action: {
        type: "insert",
        text: "logBase(; )",
        cursorOffsetFromEnd: -3,
      },
      shiftAction: { type: "cursorLeft" },
    },
    {
      id: "right",
      label: "▶",
      shiftLabel: "sinh",
      tone: "sci",
      action: { type: "cursorRight" },
      shiftAction: {
        type: "insert",
        text: "sinh()",
        cursorOffsetFromEnd: -1,
      },
    },
  ],
  [
    {
      id: "sqrt",
      label: "√",
      shiftLabel: "∛",
      tone: "sci",
      action: { type: "insert", text: "√()", cursorOffsetFromEnd: -1 },
      shiftAction: { type: "insert", text: "∛()", cursorOffsetFromEnd: -1 },
    },
    {
      id: "sq",
      label: "x²",
      shiftLabel: "x³",
      tone: "sci",
      action: { type: "insert", text: "²" },
      shiftAction: { type: "insert", text: "³" },
    },
    {
      id: "log",
      label: "log",
      shiftLabel: "10ˣ",
      tone: "sci",
      action: { type: "insert", text: "log()", cursorOffsetFromEnd: -1 },
      shiftAction: {
        type: "insert",
        text: "pow10()",
        cursorOffsetFromEnd: -1,
      },
    },
    {
      id: "ln",
      label: "ln",
      shiftLabel: "eˣ",
      tone: "sci",
      action: { type: "insert", text: "ln()", cursorOffsetFromEnd: -1 },
      shiftAction: {
        type: "insert",
        text: "exp()",
        cursorOffsetFromEnd: -1,
      },
    },
    {
      id: "lparen",
      label: "(",
      shiftLabel: ";",
      tone: "sci",
      action: { type: "insert", text: "(" },
      shiftAction: { type: "insert", text: "; " },
    },
    {
      id: "rparen",
      label: ")",
      shiftLabel: "%",
      tone: "sci",
      action: { type: "insert", text: ")" },
      shiftAction: { type: "insert", text: "%" },
    },
  ],
  [
    {
      id: "sin",
      label: "sin",
      shiftLabel: "sin⁻¹",
      tone: "sci",
      action: { type: "insert", text: "sin()", cursorOffsetFromEnd: -1 },
      shiftAction: {
        type: "insert",
        text: "sin⁻¹()",
        cursorOffsetFromEnd: -1,
      },
    },
    {
      id: "cos",
      label: "cos",
      shiftLabel: "cos⁻¹",
      tone: "sci",
      action: { type: "insert", text: "cos()", cursorOffsetFromEnd: -1 },
      shiftAction: {
        type: "insert",
        text: "cos⁻¹()",
        cursorOffsetFromEnd: -1,
      },
    },
    {
      id: "tan",
      label: "tan",
      shiftLabel: "tan⁻¹",
      tone: "sci",
      action: { type: "insert", text: "tan()", cursorOffsetFromEnd: -1 },
      shiftAction: {
        type: "insert",
        text: "tan⁻¹()",
        cursorOffsetFromEnd: -1,
      },
    },
    {
      id: "ncr",
      label: "nCr",
      shiftLabel: "nPr",
      tone: "sci",
      action: { type: "insert", text: " nCr " },
      shiftAction: { type: "insert", text: " nPr " },
    },
    {
      id: "mplus",
      label: "M+",
      shiftLabel: "M-",
      tone: "sci",
      action: { type: "memoryAdd" },
      shiftAction: { type: "memorySub" },
    },
    {
      id: "mr",
      label: "MR",
      shiftLabel: "MC",
      tone: "sci",
      action: { type: "memoryRecall" },
      shiftAction: { type: "memoryClear" },
    },
  ],
];

export const FX570_NUMPAD_ROWS: Fx570KeyDef[][] = [
  [
    {
      id: "7",
      label: "7",
      tone: "num",
      action: { type: "insert", text: "7" },
    },
    {
      id: "8",
      label: "8",
      tone: "num",
      action: { type: "insert", text: "8" },
    },
    {
      id: "9",
      label: "9",
      tone: "num",
      action: { type: "insert", text: "9" },
    },
    {
      id: "del",
      label: "DEL",
      tone: "danger",
      action: { type: "delete" },
    },
    {
      id: "ac",
      label: "AC",
      tone: "danger",
      action: { type: "clear" },
    },
  ],
  [
    {
      id: "4",
      label: "4",
      tone: "num",
      action: { type: "insert", text: "4" },
    },
    {
      id: "5",
      label: "5",
      tone: "num",
      action: { type: "insert", text: "5" },
    },
    {
      id: "6",
      label: "6",
      tone: "num",
      action: { type: "insert", text: "6" },
    },
    {
      id: "mul",
      label: "×",
      tone: "op",
      action: { type: "insert", text: " × " },
    },
    {
      id: "div",
      label: "÷",
      tone: "op",
      action: { type: "insert", text: " ÷ " },
    },
  ],
  [
    {
      id: "1",
      label: "1",
      tone: "num",
      action: { type: "insert", text: "1" },
    },
    {
      id: "2",
      label: "2",
      tone: "num",
      action: { type: "insert", text: "2" },
    },
    {
      id: "3",
      label: "3",
      tone: "num",
      action: { type: "insert", text: "3" },
    },
    {
      id: "add",
      label: "+",
      tone: "op",
      action: { type: "insert", text: " + " },
    },
    {
      id: "sub",
      label: "−",
      tone: "op",
      action: { type: "insert", text: " - " },
    },
  ],
  [
    {
      id: "0",
      label: "0",
      tone: "num",
      action: { type: "insert", text: "0" },
    },
    {
      id: "dot",
      label: ".",
      tone: "num",
      action: { type: "insert", text: "." },
    },
    {
      id: "exp10",
      label: "×10ˣ",
      shiftLabel: "π",
      tone: "num",
      action: { type: "insert", text: "×10^" },
      shiftAction: { type: "insert", text: "π" },
    },
    {
      id: "ans",
      label: "Ans",
      shiftLabel: "e",
      tone: "num",
      action: { type: "insert", text: "Ans" },
      shiftAction: { type: "insert", text: "e" },
    },
    {
      id: "eq",
      label: "=",
      tone: "primary",
      action: { type: "evaluate" },
    },
  ],
];
