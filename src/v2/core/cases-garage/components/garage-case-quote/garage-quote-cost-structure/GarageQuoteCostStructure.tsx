import { V2Skeleton } from "@/v2/shared/components/atoms/v2-skeleton";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2DrawerRowList } from "@/v2/shared/components/molecules/v2-drawer-field";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { GarageCaseGrossProfit } from "../../../cases";
import { formatQuoteMoney } from "../garage-quote-summary/GarageQuoteSummary.sections";

export interface GarageQuoteCostStructureProps {
  grossProfit?: GarageCaseGrossProfit;
  loading?: boolean;
  failed?: boolean;
}

const PARTS = [
  ["parts", "Phụ tùng kho (1541)"],
  ["outsource", "Mua ngoài, dịch vụ (1542)"],
  ["commission", "Hoa hồng (1543)"],
  ["other", "Khác"],
] as const;

/** Cơ cấu chi phí của phiếu theo sổ chi phí; chỉ phiếu hoàn thành mới có số. */
export function GarageQuoteCostStructure({
  grossProfit,
  loading,
  failed,
}: GarageQuoteCostStructureProps) {
  const { t } = useV2Translation();
  const label = (key: string, fallback: string) =>
    t(`v2.garageCases.quote.cost.${key}`, fallback);

  if (loading) return <V2Skeleton className="h-24 w-full" />;

  const breakdown = grossProfit?.costBreakdown;
  if (failed || !grossProfit || !breakdown) {
    return (
      <V2Text
        variant="caption"
        color="muted"
        data-testid="garage-quote-cost-empty"
      >
        {failed
          ? label("failed", "Không tải được cơ cấu chi phí")
          : label(
              "notRecorded",
              "Chi phí và lãi chỉ ghi nhận khi phiếu hoàn thành",
            )}
      </V2Text>
    );
  }
  const margin = grossProfit.margin === null ? "" : ` (${grossProfit.margin}%)`;

  return (
    <V2Stack
      gap="xs"
      className="rounded-lg border border-border-light bg-surface p-3"
      data-testid="garage-quote-cost"
    >
      <V2Stack className="flex-row flex-wrap items-center justify-between gap-2">
        <V2Text variant="caption" weight="bold">
          {label("title", "Cơ cấu chi phí (sổ chi phí)")}
        </V2Text>
        {grossProfit.profit !== null && (
          <V2Text variant="caption" weight="semibold">
            {label("profit", "Lãi gộp")}: {formatQuoteMoney(grossProfit.profit)}
            {margin}
          </V2Text>
        )}
      </V2Stack>
      <V2DrawerRowList
        rows={[
          ...PARTS.map(([key, fallback]) => ({
            key,
            label: label(key, fallback),
            value: formatQuoteMoney(breakdown[key]),
          })),
          {
            key: "unreconciled",
            label: label("unreconciled", "Chênh lệch so với sổ"),
            value: formatQuoteMoney(breakdown.unreconciled),
            valueClassName: "text-warn-fg",
            hidden: !breakdown.unreconciled,
          },
          {
            key: "total",
            label: label("total", "Tổng chi phí"),
            value: formatQuoteMoney(grossProfit.cost),
            valueClassName: "font-semibold",
          },
          {
            key: "discount",
            label: label("discount", "Chiết khấu (giảm doanh thu, TK 521)"),
            value: formatQuoteMoney(grossProfit.discount),
            hidden: !grossProfit.discount,
          },
        ]}
      />
    </V2Stack>
  );
}
