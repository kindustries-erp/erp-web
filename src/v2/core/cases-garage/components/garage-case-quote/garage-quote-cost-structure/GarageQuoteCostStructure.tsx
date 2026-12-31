import { V2Skeleton } from "@/v2/shared/components/atoms/v2-skeleton";
import { V2Stack } from "@/v2/shared/components/atoms/v2-stack";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2DrawerRowList } from "@/v2/shared/components/molecules/v2-drawer-field";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  buildGarageCaseCostParts,
  type GarageCaseCostPartKey,
  type GarageCaseGrossProfit,
} from "../../../cases";
import { formatQuoteMoney } from "../garage-quote-summary/GarageQuoteSummary.sections";

export interface GarageQuoteCostStructureProps {
  grossProfit?: GarageCaseGrossProfit;
  loading?: boolean;
  failed?: boolean;
}

const PART_LABELS: Record<GarageCaseCostPartKey, string> = {
  parts: "Phụ tùng kho (1541)",
  outsource: "Mua ngoài, dịch vụ (1542)",
  assessorCommission: "HH giám định viên (1543)",
  brokerCommission: "HH môi giới (1543)",
  commission: "Hoa hồng (1543)",
  other: "Khác",
  generalCommission: "Nội bộ thanh toán (không vào phải trả)",
  unreconciled: "Chênh lệch so với sổ",
};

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
          ...buildGarageCaseCostParts(grossProfit).map((part) => ({
            key: part.key,
            label: label(part.key, PART_LABELS[part.key]),
            value: formatQuoteMoney(part.amount),
            valueClassName:
              part.key === "unreconciled" ? "text-warn-fg" : undefined,
            hidden: part.optional && !part.amount,
          })),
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
