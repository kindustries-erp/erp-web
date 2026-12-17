import {
  createRuleLine,
  DEFAULT_RULE_CODE,
  emptyPostingRuleForm,
  type PostingDirection,
  type PostingRule,
  type PostingRuleFormValue,
  type PostingScope,
} from "./postingRule";

export interface PostingRuleKey {
  scope: PostingScope;
  direction: PostingDirection;
  /** `null` = chứng từ chưa phân loại */
  classificationCode: string | null;
}

/** Một phân loại chưa có quy tắc riêng đang dùng (`GET .../coverage`) */
export interface PostingRuleCoverageItem {
  scope: PostingScope;
  direction: PostingDirection;
  classificationCode: string;
  label: string | null;
  documentCount: number;
  inactiveRuleId: string | null;
}

/** Quy tắc flow hạch toán sẽ dùng: đúng mã trước, không có thì quy tắc mặc định `*` */
export function findPostingRule(rules: PostingRule[], key: PostingRuleKey) {
  const pick = (code: string) =>
    rules.find(
      (rule) =>
        rule.isActive &&
        rule.scope === key.scope &&
        rule.direction === key.direction &&
        rule.classificationCode === code,
    );
  const exact = key.classificationCode
    ? pick(key.classificationCode)
    : undefined;
  const rule = exact ?? pick(DEFAULT_RULE_CODE) ?? null;
  return { rule, isFallback: !exact };
}

/** Giá trị điền sẵn khi tạo quy tắc cho một phân loại chưa cấu hình */
export function prefillRuleForm(
  item: PostingRuleCoverageItem,
): PostingRuleFormValue {
  const base = {
    ...emptyPostingRuleForm(),
    scope: item.scope,
    direction: item.direction,
    classificationCode: item.classificationCode,
  };
  if (item.scope !== "CASHFLOW") return base;
  const moneySide = item.direction === "IN" ? "DEBIT" : "CREDIT";
  return {
    ...base,
    lines: (["DEBIT", "CREDIT"] as const).map((side) =>
      createRuleLine({
        side,
        accountSource: side === moneySide ? "MONEY" : "FIXED",
      }),
    ),
  };
}
