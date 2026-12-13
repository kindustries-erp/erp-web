import * as React from "react";
import { X } from "lucide-react";
import { V2Button, V2NumberInput, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import "../../../netoff.locale";
import type { NetoffDraftListProps } from "./NetoffDraftList.type";

/** Phiếu nháp: số cấn từng chứng từ, tổng và số còn lại sau cấn. */
export const NetoffDraftList: React.FC<NetoffDraftListProps> = ({
  lines,
  summary,
  busy,
  onAmountChange,
  onRemove,
  onSubmit,
}) => {
  const { t } = useV2Translation();
  const k = (key: string, v?: Record<string, unknown>) =>
    t(`v2.netoff.${key}`, v);
  if (!lines.length) return null;

  return (
    <div className="flex flex-col gap-2">
      <V2Text as="p" weight="medium">
        {k("draft")}
      </V2Text>
      <ul className="flex flex-col gap-2">
        {lines.map((line) => {
          const error = summary.lineErrors[line.targetId];
          return (
            <li key={line.targetId} className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center justify-end gap-2">
                <V2Text
                  as="span"
                  className="w-full min-w-0 sm:w-auto sm:flex-1"
                >
                  {line.code} ·{" "}
                  {k("invoiceAmount", {
                    amount: formatAmount(line.remaining),
                  })}
                </V2Text>
                <V2NumberInput
                  className="w-36 text-right text-base sm:text-sm"
                  decimals={2}
                  value={line.amount}
                  onValueChange={(v) => onAmountChange(line.targetId, v)}
                  aria-label={k("draftAmount", { code: line.code })}
                />
                <V2Button
                  variant="ghost"
                  size="sm"
                  className="min-h-11 min-w-11 sm:min-h-0 sm:min-w-0"
                  aria-label={`${k("remove")} ${line.code}`}
                  onClick={() => onRemove(line.targetId)}
                >
                  <X className="h-4 w-4" />
                </V2Button>
              </div>
              {error && (
                <V2Text as="span" role="alert" color="destructive">
                  {k(`errors.${error}`)}
                </V2Text>
              )}
            </li>
          );
        })}
      </ul>
      <V2Text as="p">
        {k("total")}: {formatAmount(summary.total)} · {k("after")}:{" "}
        {formatAmount(summary.remainingAfter)}
      </V2Text>
      {summary.overSource && (
        <V2Text as="p" role="alert" color="destructive">
          {k("errors.overSource")}
        </V2Text>
      )}
      <V2Button
        className="min-h-11 self-start sm:min-h-0"
        disabled={busy || !summary.valid}
        onClick={onSubmit}
      >
        {k("submit")}
      </V2Button>
    </div>
  );
};
NetoffDraftList.displayName = "NetoffDraftList";
