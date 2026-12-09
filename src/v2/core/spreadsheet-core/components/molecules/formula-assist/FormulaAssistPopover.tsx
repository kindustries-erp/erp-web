import * as React from "react";
import {
  type ActiveFormulaContext,
  type FormulaDocEntry,
} from "../../../model";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { V2Button, V2Text } from "@/v2/shared/components";
import { cn } from "@/v2/shared/utils/cn";
import { FORMULA_EMPHASIS, FormulaSignatureCard } from "./FormulaSignatureCard";
import { SPREADSHEET_TONE as TONE } from "../../../utils/spreadsheetTone";

const EMPHASIS = FORMULA_EMPHASIS;

export interface FormulaAssistPopoverProps {
  context: ActiveFormulaContext;
  selectedIndex: number;
  onSelectFunction: (fnName: string) => void;
  className?: string;
}

export const FormulaAssistPopover: React.FC<FormulaAssistPopoverProps> = ({
  context,
  selectedIndex,
  onSelectFunction,
  className,
}) => {
  const { t } = useV2Translation();
  if (!context) return null;

  if (context.kind === "autocomplete") {
    return (
      <div
        data-formula-assist="true"
        className={cn(
          "z-50 w-80 max-w-[90vw] rounded-xl border border-border bg-popover p-1.5 shadow-xl",
          className,
        )}
        onMouseDown={(e) => e.preventDefault()}
      >
        <div className="mb-1 flex items-center justify-between px-2 py-0.5">
          <V2Text
            variant="caption"
            className="text-[11px] font-medium text-muted-foreground"
          >
            {t("v2.spreadsheet.formula.tabToSelect")}
          </V2Text>
        </div>
        <div className="flex flex-col gap-0.5">
          {context.matches.map((item: FormulaDocEntry, idx: number) => {
            const active = idx === selectedIndex;
            return (
              <V2Button
                key={item.name}
                type="button"
                variant="ghost"
                data-formula-option={item.name}
                onMouseDown={(e) => {
                  e.preventDefault();
                  onSelectFunction(item.name);
                }}
                className={cn(
                  "h-auto w-full flex-col items-start gap-0 whitespace-normal rounded-md px-2 py-1.5 text-left font-normal",
                  active ? TONE.assistActive : TONE.hoverBg,
                )}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <V2Text
                    as="span"
                    variant="body-sm"
                    weight="semibold"
                    color="inherit"
                    className={EMPHASIS}
                  >
                    {item.name}
                  </V2Text>
                  <V2Text
                    as="span"
                    variant="caption"
                    truncate
                    className="font-mono"
                  >
                    {item.signature}
                  </V2Text>
                </div>
                <V2Text as="span" variant="caption" truncate>
                  {item.summaryVi}
                </V2Text>
              </V2Button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <FormulaSignatureCard
      fn={context.fn}
      paramIndex={context.paramIndex}
      className={className}
    />
  );
};
