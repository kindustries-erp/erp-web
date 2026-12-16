import * as React from "react";
import { V2Button, V2Text } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import "../../../netoff.locale";
import type { NetoffPartnerSummaryProps } from "./NetoffPartnerSummary.type";

/** Công nợ của đối tượng và hai cách xử lý số tiền chưa cấn. */
export const NetoffPartnerSummary: React.FC<NetoffPartnerSummaryProps> = ({
  overview,
  sourceRemaining,
  actionable,
  proposalCount,
  debtLink,
  onDistribute,
}) => {
  const { t } = useV2Translation();
  const [kept, setKept] = React.useState(false);
  const k = (key: string, v?: Record<string, unknown>) =>
    t(`v2.netoff.partner.${key}`, v);
  const figures = [
    ["openTotal", formatAmount(overview.openTotal)],
    ["openCount", String(overview.openCount)],
    [
      "unallocated",
      overview.unallocated === null ? "—" : formatAmount(overview.unallocated),
    ],
  ];

  return (
    <section
      aria-label={k("title")}
      className="flex flex-col gap-2 rounded-md border border-border p-3"
    >
      <div className="flex flex-col">
        <V2Text as="span" weight="medium">
          {overview.name}
        </V2Text>
        {overview.taxCode && (
          <V2Text as="span" color="muted">
            {k("taxCode", { taxCode: overview.taxCode })}
          </V2Text>
        )}
      </div>
      <dl className="grid grid-cols-3 gap-2">
        {figures.map(([key, value]) => (
          <div key={key} className="flex min-w-0 flex-col">
            <dt>
              <V2Text as="span" color="muted">
                {k(key)}
              </V2Text>
            </dt>
            <dd className="break-words">
              <V2Text as="span" weight="medium">
                {value}
              </V2Text>
            </dd>
          </div>
        ))}
      </dl>
      {overview.otherPartnerCodes.length > 0 && (
        <V2Text as="p" role="alert" color="destructive">
          {k("otherPartner", {
            codes: overview.otherPartnerCodes.join(", "),
          })}
        </V2Text>
      )}
      {actionable && (
        <>
          <div className="flex flex-col gap-2 sm:flex-row">
            <V2Button
              size="sm"
              className="min-h-11 sm:min-h-0"
              disabled={proposalCount === 0}
              onClick={() => {
                setKept(false);
                onDistribute();
              }}
            >
              {k("autoDistribute")}
            </V2Button>
            <V2Button
              size="sm"
              variant="outline"
              className="min-h-11 sm:min-h-0"
              aria-pressed={kept}
              onClick={() => setKept((value) => !value)}
            >
              {k("keep")}
            </V2Button>
          </div>
          <V2Text as="p" color="muted">
            {k(proposalCount === 0 ? "nothingToDistribute" : "autoHint")}
          </V2Text>
        </>
      )}
      {actionable && kept && (
        <div role="status" className="flex flex-col gap-1">
          <V2Text as="p">
            {k("kept", {
              amount: formatAmount(sourceRemaining),
              name: overview.name,
            })}
          </V2Text>
          {debtLink}
        </div>
      )}
    </section>
  );
};
NetoffPartnerSummary.displayName = "NetoffPartnerSummary";
