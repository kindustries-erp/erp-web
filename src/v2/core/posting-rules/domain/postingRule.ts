export const POSTING_SCOPES = ["INVOICE", "CASHFLOW"] as const;
export type PostingScope = (typeof POSTING_SCOPES)[number];
export const POSTING_DIRECTIONS = ["IN", "OUT"] as const;
export type PostingDirection = (typeof POSTING_DIRECTIONS)[number];
export const RULE_SIDES = ["DEBIT", "CREDIT"] as const;
export type RuleSide = (typeof RULE_SIDES)[number];
export const AMOUNT_BASES = ["TOTAL", "PRE_VAT", "VAT"] as const;
export type AmountBase = (typeof AMOUNT_BASES)[number];
export type AccountSource = "FIXED" | "MONEY";
/** Mã quy tắc mặc định */
export const DEFAULT_RULE_CODE = "*";

export interface PostingRuleLine {
  side: RuleSide;
  accountSource: AccountSource;
  accountId: string | null;
  accountCode?: string | null;
  accountName?: string | null;
  amountBase: AmountBase;
}

export interface PostingRule {
  id: string;
  scope: PostingScope;
  direction: PostingDirection;
  classificationCode: string;
  note: string | null;
  isActive: boolean;
  lines: PostingRuleLine[];
  updatedAt: string;
}

export interface PostingRuleFormLine extends PostingRuleLine {
  key: string;
}

export interface PostingRuleFormValue {
  scope: PostingScope;
  direction: PostingDirection;
  classificationCode: string;
  note: string;
  isActive: boolean;
  lines: PostingRuleFormLine[];
}

let lineSeq = 0;
export const createRuleLine = (
  input: Partial<PostingRuleLine> = {},
): PostingRuleFormLine => ({
  key: `rule-line-${++lineSeq}`,
  side: "DEBIT",
  accountSource: "FIXED",
  accountId: null,
  amountBase: "TOTAL",
  ...input,
});

export const emptyPostingRuleForm = (): PostingRuleFormValue => ({
  scope: "INVOICE",
  direction: "IN",
  classificationCode: "",
  note: "",
  isActive: true,
  lines: [
    createRuleLine({ side: "DEBIT" }),
    createRuleLine({ side: "CREDIT" }),
  ],
});

export const toPostingRuleForm = (rule: PostingRule): PostingRuleFormValue => ({
  scope: rule.scope,
  direction: rule.direction,
  classificationCode: rule.classificationCode,
  note: rule.note ?? "",
  isActive: rule.isActive,
  lines: rule.lines.map((line) => createRuleLine(line)),
});

export const toPostingRulePayload = (form: PostingRuleFormValue) => ({
  scope: form.scope,
  direction: form.direction,
  classificationCode: form.classificationCode.trim(),
  note: form.note.trim() || null,
  isActive: form.isActive,
  lines: form.lines.map((line) => ({
    side: line.side,
    accountSource: line.accountSource,
    accountId: line.accountSource === "MONEY" ? null : line.accountId,
    amountBase: line.amountBase,
  })),
});

export const isPostingRuleFormDirty = (
  form: PostingRuleFormValue,
  initial: PostingRuleFormValue,
) =>
  JSON.stringify(toPostingRulePayload(form)) !==
  JSON.stringify(toPostingRulePayload(initial));

const COVERAGE: Record<AmountBase, [number, number]> = {
  TOTAL: [1, 1],
  PRE_VAT: [1, 0],
  VAT: [0, 1],
};

const coverage = (lines: PostingRuleLine[], side: RuleSide) =>
  lines
    .filter((line) => line.side === side)
    .reduce(
      (sum, line) => [
        sum[0] + COVERAGE[line.amountBase][0],
        sum[1] + COVERAGE[line.amountBase][1],
      ],
      [0, 0],
    )
    .join(":");

export type PostingRuleError =
  | "code"
  | "sides"
  | "coverage"
  | "account"
  | "cashShape";

/** Cùng điều kiện với API để báo lỗi trước khi gửi */
export function validatePostingRuleForm(
  form: PostingRuleFormValue,
): PostingRuleError | null {
  if (!form.classificationCode.trim()) return "code";
  const debit = coverage(form.lines, "DEBIT");
  const credit = coverage(form.lines, "CREDIT");
  if (debit === "0:0" || credit === "0:0") return "sides";
  if (debit !== credit) return "coverage";
  if (form.lines.some((l) => l.accountSource === "FIXED" && !l.accountId))
    return "account";
  if (form.scope === "INVOICE")
    return form.lines.some((l) => l.accountSource === "MONEY")
      ? "cashShape"
      : null;
  const moneySide: RuleSide = form.direction === "IN" ? "DEBIT" : "CREDIT";
  const valid =
    form.lines.length === 2 &&
    form.lines.every(
      (l) =>
        l.amountBase === "TOTAL" &&
        (l.accountSource !== "MONEY" || l.side === moneySide),
    );
  return valid ? null : "cashShape";
}
