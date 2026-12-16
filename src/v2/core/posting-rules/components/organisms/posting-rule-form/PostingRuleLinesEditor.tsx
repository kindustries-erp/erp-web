import { Plus, Trash2 } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Combobox } from "@/v2/shared/components/molecules/v2-combobox";
import { cn } from "@/v2/shared/utils/cn";
import { V2_FIELD_SIZE_CLASS } from "@/v2/shared/utils/v2FieldSize";
import {
  AMOUNT_BASES,
  RULE_SIDES,
  createRuleLine,
  type AmountBase,
  type PostingRuleFormLine,
  type RuleSide,
} from "../../../domain/postingRule";

const MONEY = "__money__";

export interface PostingRuleLinesEditorProps {
  lines: PostingRuleFormLine[];
  accounts: { value: string; label: string }[];
  /** Quy tắc dòng tiền được chọn "tài khoản tiền của chứng từ" */
  allowMoney: boolean;
  disabled: boolean;
  t: (key: string, fallback?: string) => string;
  onChange: (lines: PostingRuleFormLine[]) => void;
}

export function PostingRuleLinesEditor(props: PostingRuleLinesEditorProps) {
  const { lines, t, disabled } = props;
  const patch = (key: string, value: Partial<PostingRuleFormLine>) =>
    props.onChange(lines.map((l) => (l.key === key ? { ...l, ...value } : l)));
  const accountOptions = props.allowMoney
    ? [
        {
          value: MONEY,
          label: t("v2.postingRules.moneyOfDocument", "TK tiền của chứng từ"),
        },
        ...props.accounts,
      ]
    : props.accounts;

  return (
    <div className="space-y-2">
      {lines.map((line) => (
        <div
          key={line.key}
          className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 sm:grid-cols-[7rem_minmax(0,1fr)_10rem_auto]"
        >
          <V2Combobox
            aria-label={t("v2.postingRules.line.side", "Vế")}
            className={V2_FIELD_SIZE_CLASS}
            searchable={false}
            disabled={disabled}
            options={RULE_SIDES.map((side) => ({
              value: side,
              label: t(`v2.postingRules.sides.${side}`, side),
            }))}
            value={line.side}
            onValueChange={(v) => v && patch(line.key, { side: v as RuleSide })}
          />
          <V2Combobox
            aria-label={t("v2.postingRules.line.account", "Tài khoản")}
            className={V2_FIELD_SIZE_CLASS}
            disabled={disabled}
            options={accountOptions}
            value={
              line.accountSource === "MONEY" ? MONEY : (line.accountId ?? null)
            }
            placeholder={t(
              "v2.postingRules.line.accountPlaceholder",
              "Chọn tài khoản",
            )}
            onValueChange={(v) =>
              patch(line.key, {
                accountSource: v === MONEY ? "MONEY" : "FIXED",
                accountId: v === MONEY ? null : v,
              })
            }
          />
          <V2Combobox
            aria-label={t("v2.postingRules.line.amountBase", "Số tiền lấy")}
            className={cn(V2_FIELD_SIZE_CLASS, "col-span-2 sm:col-span-1")}
            searchable={false}
            disabled={disabled}
            options={AMOUNT_BASES.map((base) => ({
              value: base,
              label: t(`v2.postingRules.bases.${base}`, base),
            }))}
            value={line.amountBase}
            onValueChange={(v) =>
              v && patch(line.key, { amountBase: v as AmountBase })
            }
          />
          <V2Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label={t("v2.postingRules.line.remove", "Xóa dòng")}
            disabled={disabled || lines.length <= 2}
            onClick={() =>
              props.onChange(lines.filter((l) => l.key !== line.key))
            }
          >
            <Trash2 className="h-3.5 w-3.5" />
          </V2Button>
        </div>
      ))}
      <V2Button
        type="button"
        variant="outline"
        size="xs"
        disabled={disabled || lines.length >= 10}
        onClick={() => props.onChange([...lines, createRuleLine()])}
      >
        <Plus className="h-3.5 w-3.5" />
        {t("v2.postingRules.line.add", "Thêm dòng")}
      </V2Button>
    </div>
  );
}
