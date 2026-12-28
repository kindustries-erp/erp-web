import * as React from "react";
import { formatGarageMoney } from "@/v2/core/cases-garage";
import { V2Button, V2Text } from "@/v2/shared/components";
import { formatIsoDateForDisplay } from "@/v2/shared/components/molecules/v2-form-field";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../garageCashflow.locale";
import { GarageCashflowStatementPicker } from "../garage-cashflow-statement-link";
import type { GarageCashflowStatementFieldController } from "./GarageCashflowStatementField.hook";

export interface GarageCashflowStatementFieldProps {
  field: GarageCashflowStatementFieldController;
  disabled?: boolean;
}

/** Một dòng dưới bốn ô chính: gắn phiếu với dòng sao kê, sổ quỹ (không bắt buộc). */
export const GarageCashflowStatementField: React.FC<
  GarageCashflowStatementFieldProps
> = ({ field, disabled }) => {
  const { t } = useV2Translation();
  const k = (key: string, params?: Record<string, unknown>) =>
    t(`v2.garageCashflow.statementField.${key}`, params);
  if (!field.visible) return null;
  const { line, matchCount } = field;
  const hint =
    matchCount === null
      ? null
      : matchCount
        ? k("matches", { count: matchCount })
        : k("noMatch");
  const action = field.hiddenLine ? null : line ? (
    <V2Button
      size="xs"
      variant="outline"
      disabled={disabled}
      onClick={field.clear}
    >
      {k("remove")}
    </V2Button>
  ) : (
    <V2Button
      size="xs"
      variant="outline"
      disabled={disabled}
      onClick={field.openPicker}
    >
      {k("choose")}
    </V2Button>
  );
  return (
    <div
      className="flex flex-col gap-1"
      data-testid="garage-cashflow-statement-field"
    >
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <V2Text variant="label">{k("label")}</V2Text>
        <V2Text variant="caption" color="muted">
          {k("optional")}
        </V2Text>
        <V2Text variant="body-sm" className="min-w-0 flex-1 basis-48">
          {field.hiddenLine
            ? k("hidden")
            : line
              ? [
                  line.voucherCode,
                  formatIsoDateForDisplay(line.transDate),
                  formatGarageMoney(line.amount),
                ]
                  .filter(Boolean)
                  .join(" · ")
              : hint}
        </V2Text>
        {action}
      </div>
      {field.over && line && (
        <V2Text variant="caption" color="destructive" role="alert">
          {k("over", { amount: formatGarageMoney(line.remainingAmount) })}
        </V2Text>
      )}
      {field.otherAccount && (
        <V2Text variant="caption" color="warning" role="status">
          {k("otherAccount")}
        </V2Text>
      )}
      {field.picking && (
        <GarageCashflowStatementPicker
          voucher={field.voucherRef}
          description={
            field.voucherRef.amount
              ? formatGarageMoney(field.voucherRef.amount)
              : undefined
          }
          affectsPosting={field.affectsPosting}
          saving={false}
          onClose={field.closePicker}
          onConfirm={field.choose}
        />
      )}
    </div>
  );
};
GarageCashflowStatementField.displayName = "GarageCashflowStatementField";
