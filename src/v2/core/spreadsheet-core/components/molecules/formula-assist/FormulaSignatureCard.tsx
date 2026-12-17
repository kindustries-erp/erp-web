import * as React from "react";
import type { FormulaDocEntry } from "../../../model";
import { V2Badge, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { SPREADSHEET_TONE as TONE } from "../../../utils/spreadsheetTone";

export const FORMULA_EMPHASIS = TONE.formulaEmphasis;
const EMPHASIS = FORMULA_EMPHASIS;

export interface FormulaSignatureCardProps {
  fn: FormulaDocEntry;
  paramIndex: number;
  className?: string;
}

/** Thẻ chú thích cú pháp hàm đang gõ, tô sáng tham số hiện tại. */
export const FormulaSignatureCard: React.FC<FormulaSignatureCardProps> = ({
  fn,
  paramIndex,
  className,
}) => {
  const { t } = useV2Translation();
  const activeParam =
    fn.params[Math.min(paramIndex, Math.max(0, fn.params.length - 1))];

  return (
    <div
      data-formula-assist="true"
      className={cn(
        "z-50 w-96 max-w-[92vw] rounded-xl border border-border bg-popover p-2.5 shadow-xl",
        className,
      )}
      onMouseDown={(e) => e.preventDefault()}
    >
      <div className="flex items-center justify-between gap-2">
        <V2Text
          as="span"
          variant="body-sm"
          weight="semibold"
          color="inherit"
          className={EMPHASIS}
        >
          {fn.signature}
        </V2Text>
        <V2Badge variant="outline" className="font-mono text-[10px]">
          {fn.name}
        </V2Badge>
      </div>
      <V2Text variant="body-sm" className="mt-1">
        {fn.summaryVi}
      </V2Text>

      {fn.params.length > 0 ? (
        <div className={cn(TONE.subtleBg, "mt-2 space-y-1 rounded-md p-2")}>
          {fn.params.map((param, idx) => {
            const isCurrent =
              idx === paramIndex ||
              (paramIndex >= fn.params.length && idx === fn.params.length - 1);
            return (
              <div
                key={param.name}
                className={cn(
                  "flex items-baseline gap-1.5 rounded-md px-1.5 py-0.5 text-[11px]",
                  isCurrent
                    ? cn(TONE.assistActive, "font-medium")
                    : "text-muted-foreground",
                )}
              >
                <V2Text
                  as="span"
                  weight="semibold"
                  color="inherit"
                  className={cn(EMPHASIS, "text-[11px]")}
                >
                  {param.name}
                  {param.optional
                    ? ` (${t("v2.spreadsheet.formula.optionalTag")})`
                    : ""}
                  :
                </V2Text>
                <V2Text as="span" color="inherit" className="text-[11px]">
                  {param.description}
                </V2Text>
              </div>
            );
          })}
        </div>
      ) : null}

      <div className="mt-2 flex items-center justify-between gap-2 border-t border-border pt-1.5 text-[11px] text-muted-foreground">
        <V2Text as="span" color="inherit" className="text-[11px]">
          {t("v2.spreadsheet.formula.exampleLabel")}:{" "}
          <V2Text as="code" variant="code">
            {fn.example}
          </V2Text>
        </V2Text>
        {activeParam ? (
          <V2Text
            as="span"
            color="inherit"
            truncate
            className={cn(EMPHASIS, "text-[10px]")}
          >
            #{paramIndex + 1} {activeParam.name}
          </V2Text>
        ) : null}
      </div>
    </div>
  );
};
