import { BookOpen, Settings2 } from "lucide-react";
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
      className="flex flex-col gap-2.5 rounded-lg border border-border bg-muted/30 p-3"
      data-testid="classification-accounts"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <BookOpen className="h-3.5 w-3.5 shrink-0 text-muted-fg" />
          <V2Text as="span" className="text-xs font-semibold text-foreground">
            {t("v2.postingRules.lookup.title", "Tài khoản hạch toán")}
          </V2Text>
          {status && (
            <V2Badge
              variant={rule ? "secondary" : "warning"}
              size="xs"
              className="shrink-0"
            >
              {status}
            </V2Badge>
          )}
        </div>
        <V2Button
          variant="ghost"
          size="xs"
          className="h-6 shrink-0 gap-1 px-2 text-xs text-muted-fg hover:text-foreground"
          onClick={() => openPostingRulesPage(isFallback)}
        >
          <Settings2 className="h-3 w-3" />
          {t("v2.postingRules.lookup.configure", "Cấu hình tài khoản")}
        </V2Button>
      </div>
      {rule && (
        <div className="flex flex-col gap-1.5 border-t border-border/60 pt-2">
          {(["DEBIT", "CREDIT"] as const).map((side) => (
            <div key={side} className="flex items-center gap-2 text-xs">
              <V2Badge
                variant={side === "DEBIT" ? "success" : "warning"}
                size="xs"
                className="min-w-8 justify-center shrink-0"
              >
                {t(`v2.postingRules.sides.${side}`, side)}
              </V2Badge>
              <V2Text as="span" className="text-xs font-medium text-foreground">
                {accountsOf(rule, side, money).join("; ")}
              </V2Text>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
