import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type { Fx570ErrorCode } from "./fx570Calculator.type";

export interface V2Fx570DisplayResultRowProps {
  errorCode: Fx570ErrorCode | null;
  justEvaluated: boolean;
  resultFormatted: string | null;
  previewFormatted: string | null;
}

export const V2Fx570DisplayResultRow: React.FC<
  V2Fx570DisplayResultRowProps
> = ({ errorCode, justEvaluated, resultFormatted, previewFormatted }) => {
  const { t } = useV2Translation();
  const errorLabel =
    errorCode === "MathError"
      ? t("v2.fx570Calculator.mathError", "Math ERROR")
      : errorCode === "SyntaxError"
        ? t("v2.fx570Calculator.syntaxError", "Syntax ERROR")
        : null;
  const resultPrefix = errorLabel
    ? ""
    : justEvaluated
      ? "="
      : previewFormatted
        ? t("v2.fx570Calculator.preview", "Xem trước")
        : "";
  const resultValueText =
    errorLabel ??
    (justEvaluated
      ? resultFormatted
      : previewFormatted
        ? `≈ ${previewFormatted}`
        : "0");

  return (
    <div className="flex items-baseline justify-between gap-2 min-h-[26px] px-0.5">
      <V2Text
        as="span"
        variant="caption"
        color="muted"
        className="text-[10px] shrink-0"
      >
        {resultPrefix}
      </V2Text>
      <V2Text
        as="div"
        variant="body-sm"
        data-testid="fx570-result-display"
        className={cn(
          "font-mono tabular-nums text-right truncate flex-1",
          errorLabel
            ? "text-destructive font-semibold text-xs"
            : justEvaluated
              ? "text-foreground font-bold text-lg"
              : "text-muted-fg font-medium text-xs",
        )}
      >
        {resultValueText}
      </V2Text>
    </div>
  );
};
