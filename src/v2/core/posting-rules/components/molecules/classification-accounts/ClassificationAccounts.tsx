import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useRuleLookupQuery } from "../../../api/queries/useRuleLookupQuery";
import { openPostingRulesPage } from "../../../domain/openPostingRules";
import type { PostingRule, RuleSide } from "../../../domain/postingRule";
import {
  findPostingRule,
  type PostingRuleKey,
} from "../../../domain/ruleLookup";

const accountsOf = (rule: PostingRule, side: RuleSide, moneyLabel: string) =>
  rule.lines
    .filter((line) => line.side === side)
    .map((line) =>
      line.accountSource === "MONEY"
        ? moneyLabel
        : [line.accountCode, line.accountName].filter(Boolean).join(" "),
    );

/**
 * Tài khoản Nợ, Có mà flow hạch toán sẽ dùng cho phân loại đang chọn.
 * Ẩn khi không đọc được quy tắc (không có quyền cấu hình kế toán).
 */
export function ClassificationAccounts(props: PostingRuleKey) {
  const { t } = useV2Translation();
  const rules = useRuleLookupQuery();
  if (!rules.data) return null;

  const { rule, isFallback } = findPostingRule(rules.data, props);
  const money = t("v2.postingRules.moneyOfDocument", "TK tiền của chứng từ");
  const status = !rule
    ? t("v2.postingRules.lookup.missing", "Chưa cấu hình")
    : isFallback
      ? t("v2.postingRules.lookup.fallback", "Mặc định")
      : null;

  return (
    <div
      className="rounded-md border border-border bg-muted/40 p-2"
      data-testid="classification-accounts"
    >
      <div className="flex items-center justify-between gap-2">
        <V2Text as="span" className="text-xs font-medium">
          {t("v2.postingRules.lookup.title", "Tài khoản hạch toán")}
        </V2Text>
        {status && (
          <V2Badge variant={rule ? "secondary" : "warning"}>{status}</V2Badge>
        )}
      </div>
      {rule &&
        (["DEBIT", "CREDIT"] as const).map((side) => (
          <V2Text key={side} as="p" className="text-xs">
            {t(`v2.postingRules.sides.${side}`, side)}:{" "}
            {accountsOf(rule, side, money).join("; ")}
          </V2Text>
        ))}
      <V2Button
        variant="link"
        size="sm"
        className="h-auto px-0"
        onClick={() => openPostingRulesPage(isFallback)}
      >
        {t("v2.postingRules.lookup.configure", "Cấu hình tài khoản")}
      </V2Button>
    </div>
  );
}
