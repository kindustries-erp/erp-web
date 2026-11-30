import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Progress } from "@/v2/shared/components/atoms/v2-progress";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import {
  formatGarageMoney,
  type GarageCaseCustomerCasesResponse,
} from "../../../cases";

export type GarageCustomerDebtSummaryProps =
  GarageCaseCustomerCasesResponse["extraData"];

const BUCKETS = [
  "days0To30",
  "days31To60",
  "days61To90",
  "daysOver90",
  "unknownAge",
] as const;

const BOX = "min-w-0 rounded-lg border border-border-light bg-surface p-2";

/** Đầu tab Khách hàng: định danh khách, thẻ công nợ và còn nợ theo tuổi. Số do API tính. */
export function GarageCustomerDebtSummary({
  customer,
  debt,
}: GarageCustomerDebtSummaryProps) {
  const { t } = useV2Translation();
  const label = (key: string, options?: Record<string, unknown>) =>
    t(`v2.garageCaseCustomer.${key}`, options);
  const days = (value: number | null) =>
    value === null ? "—" : label("days", { count: value });

  const cards = [
    ["totalReceivable", formatGarageMoney(debt.totalReceivable), ""],
    ["collected", formatGarageMoney(debt.collected), "text-up-fg"],
    [
      "outstanding",
      formatGarageMoney(debt.outstanding),
      debt.outstanding > 0 ? "text-warn-fg" : "",
    ],
    ["maxAge", days(debt.maxAgeDays), ""],
  ];
  const buckets = BUCKETS.filter(
    (key) => key !== "unknownAge" || debt.aging.unknownAge > 0,
  );

  return (
    <V2Stack gap="sm" data-testid="garage-customer-debt">
      <V2Stack className="flex-row flex-wrap items-center justify-between gap-2">
        <V2Stack gap="none" className="min-w-0">
          <V2Text variant="body-sm" weight="bold">
            {customer.name || label("unnamed")}
          </V2Text>
          <V2Stack className="flex-row flex-wrap items-center gap-1.5">
            {customer.code && (
              <>
                <V2Text variant="caption" color="muted">
                  {label("customerCode")}: {customer.code}
                </V2Text>
                <V2Badge variant="outline" size="xs">
                  {customer.accountKey}
                </V2Badge>
              </>
            )}
            <V2Text variant="caption" color="muted">
              {label("caseCount", { count: customer.caseCount })}
            </V2Text>
          </V2Stack>
          {!customer.code && (
            <V2Text variant="caption" className="text-warn-fg">
              {label("noCode")}
            </V2Text>
          )}
        </V2Stack>
        <V2Badge variant="outline">
          {label("recoveryRate")}:{" "}
          {debt.recoveryRate === null ? "—" : `${debt.recoveryRate}%`}
        </V2Badge>
      </V2Stack>

      <V2Stack className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {cards.map(([key, value, tone]) => (
          <V2Stack gap="none" key={key} className={BOX}>
            <V2Text variant="caption" color="muted">
              {label(key)}
            </V2Text>
            <V2Text
              variant="body-sm"
              weight="bold"
              className={cn("tabular-nums", tone)}
            >
              {value}
            </V2Text>
          </V2Stack>
        ))}
      </V2Stack>

      <V2Text variant="caption" weight="semibold">
        {label("agingTitle")}
      </V2Text>
      <V2Stack
        className={cn(
          "grid grid-cols-2 gap-2",
          buckets.length > 4 ? "sm:grid-cols-5" : "sm:grid-cols-4",
        )}
      >
        {buckets.map((key) => (
          <V2Stack gap="xs" key={key} className={BOX}>
            <V2Text variant="caption" color="muted">
              {label(`aging.${key}`)}
            </V2Text>
            <V2Text
              variant="caption"
              weight="semibold"
              className="tabular-nums"
            >
              {formatGarageMoney(debt.aging[key])}
            </V2Text>
            <V2Progress
              tone={key === "daysOver90" ? "rose" : "neutral"}
              value={
                debt.outstanding > 0
                  ? Math.min(100, (debt.aging[key] / debt.outstanding) * 100)
                  : 0
              }
            />
          </V2Stack>
        ))}
      </V2Stack>

      <V2Text variant="caption" color="muted">
        {label("scope", { count: debt.caseCount })}
      </V2Text>
    </V2Stack>
  );
}
