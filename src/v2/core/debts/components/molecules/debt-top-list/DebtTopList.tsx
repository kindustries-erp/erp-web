import * as React from "react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2Progress } from "@/v2/shared/components/atoms/v2-progress";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2EmptyState } from "@/v2/shared/components/molecules/v2-empty-state";
import { V2Panel } from "@/v2/shared/components/molecules/v2-panel";
import { useV2ChartTheme } from "@/v2/shared/hooks/useV2ChartTheme";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import { v2FlowColors } from "@/v2/shared/utils/v2ChartPalette";
import { formatAmount } from "@/v2/shared/utils/v2TableFormat";
import type { DebtTopGroup } from "../../../domain/types/debtAnalytics.types";
import type { DebtDirection } from "../../../domain/types/debtGroup.types";
import { DebtAgingBadge } from "../debt-aging-badge";

export interface DebtTopListProps {
  title: string;
  /** Chiều nợ, quyết định màu thanh; mặc định phải thu */
  direction?: DebtDirection;
  items?: DebtTopGroup[];
  loading?: boolean;
  /** Bấm một dòng để mở chi tiết nhóm; dòng thiếu `groupKey` không bấm được */
  onSelect?: (item: DebtTopGroup) => void;
  className?: string;
}

const label = (item: DebtTopGroup) =>
  item.partnerName || item.licensePlates?.join(", ") || item.partnerCode;

/** Danh sách nhóm nợ nhiều nhất: tên, biển số, còn nợ, quá hạn, tuổi nợ; thanh so với dòng lớn nhất. */
export const DebtTopList: React.FC<DebtTopListProps> = ({
  title,
  direction = "RECEIVABLE",
  items,
  loading = false,
  onSelect,
  className,
}) => {
  const { t } = useV2Translation();
  const rows = items ?? [];
  const colors = v2FlowColors(useV2ChartTheme().mode);
  const barColor = direction === "RECEIVABLE" ? colors.in : colors.out;
  const max = Math.max(1, ...rows.map((row) => row.balanceAmount));

  return (
    <div data-testid="debt-top-list" className={cn("min-w-0", className)}>
      <V2Panel elevated title={title} className="p-3">
        {loading ? (
          <div className="h-24 animate-pulse rounded bg-muted" />
        ) : rows.length === 0 ? (
          <V2EmptyState title={t("v2.debts.empty")} className="py-6" />
        ) : (
          <ol className="-mx-3 divide-y divide-border border-t border-border">
            {rows.map((item, i) => {
              const clickable = !!onSelect && !!item.groupKey;
              return (
                <li key={item.groupKey ?? `${item.partnerCode}-${i}`}>
                  <V2Button
                    type="button"
                    variant="ghost"
                    disabled={!clickable}
                    onClick={() => clickable && onSelect?.(item)}
                    className="h-auto min-h-[44px] w-full justify-start gap-3 rounded-none px-3 py-2 text-left font-normal disabled:cursor-default disabled:opacity-100"
                  >
                    <V2Text
                      as="span"
                      variant="body-sm"
                      color="muted"
                      className="w-5 shrink-0 tabular-nums"
                    >
                      {i + 1}
                    </V2Text>
                    <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <span className="flex items-center gap-3">
                        <span className="flex min-w-0 flex-1 flex-col">
                          <V2Text as="span" weight="medium" truncate>
                            {label(item)}
                          </V2Text>
                          <V2Text
                            as="span"
                            variant="body-sm"
                            color="muted"
                            truncate
                          >
                            {[
                              item.partnerName
                                ? item.licensePlates?.join(", ")
                                : "",
                              t("v2.debts.overview.cases", {
                                defaultValue: "{{count}} phiếu",
                                count: item.caseCount,
                              }),
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </V2Text>
                        </span>
                        <span className="flex shrink-0 flex-col items-end gap-0.5">
                          <V2Text
                            as="span"
                            weight="semibold"
                            className="tabular-nums"
                          >
                            {formatAmount(item.balanceAmount)}
                          </V2Text>
                          {item.overdueAmount > 0 && (
                            <V2Text
                              as="span"
                              variant="body-sm"
                              className="text-down-fg tabular-nums"
                            >
                              {t("v2.debts.overview.overdue")}{" "}
                              {formatAmount(item.overdueAmount)}
                            </V2Text>
                          )}
                        </span>
                        <DebtAgingBadge days={item.maxAgingDays} />
                      </span>
                      <V2Progress
                        value={(item.balanceAmount / max) * 100}
                        color={barColor}
                      />
                    </span>
                  </V2Button>
                </li>
              );
            })}
          </ol>
        )}
      </V2Panel>
    </div>
  );
};
