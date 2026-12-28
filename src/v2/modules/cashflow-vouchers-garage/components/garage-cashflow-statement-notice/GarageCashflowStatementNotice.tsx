import * as React from "react";
import { AlertTriangle } from "lucide-react";
import { V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import "../../garageCashflow.locale";
import type { GarageCashflowStatementSource } from "../../drawers/garage-cashflow-drawer/GarageCashflowDrawer.type";

export interface GarageCashflowStatementNoticeProps {
  source: GarageCashflowStatementSource;
}

/** Đầu form phiếu thu lập từ sao kê: dòng tiền gốc và lời nhắc khi chưa chắc đó là tiền của phiếu. */
export const GarageCashflowStatementNotice: React.FC<
  GarageCashflowStatementNoticeProps
> = ({ source }) => {
  const { t } = useV2Translation();
  const k = (key: string, params?: Record<string, unknown>) =>
    t(`v2.garageCashflow.statement.${key}`, params);
  const { caution, description } = source;
  return (
    <div
      className={cn(
        "flex flex-col gap-0.5 rounded-lg border px-3 py-2",
        caution ? "border-warning bg-warning-bg" : "border-border bg-muted",
      )}
      data-testid="garage-cashflow-statement-notice"
    >
      <V2Text as="span" className="text-xs font-semibold">
        {k("title", { code: source.code ?? "" }).trim()}
        {" · "}
        {source.senderName ?? k("noSender")}
      </V2Text>
      {description && (
        <V2Text
          as="span"
          title={description}
          className="line-clamp-2 break-words text-xs text-muted-fg"
        >
          {description}
        </V2Text>
      )}
      <V2Text
        as="span"
        role={caution ? "status" : undefined}
        className={cn(
          "text-xs",
          caution ? "font-medium text-warning" : "text-muted-fg",
        )}
      >
        {caution && (
          <AlertTriangle
            aria-hidden
            className="mr-1 inline h-3.5 w-3.5 align-text-bottom"
          />
        )}
        {k(caution ?? "hint")}
      </V2Text>
    </div>
  );
};
GarageCashflowStatementNotice.displayName = "GarageCashflowStatementNotice";
