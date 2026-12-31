import type { DrawerRowConfig } from "@/v2/shared/components/molecules/v2-drawer-field";
import {
  buildGarageCaseCostParts,
  type GarageCaseCostPartKey,
  type GarageCaseGrossProfit,
} from "../../../cases";
import { formatQuoteMoney } from "../../garage-case-quote/garage-quote-summary/GarageQuoteSummary.sections";

type Translate = (key: string, fallback: string) => string;

const K = "v2.garageCaseSidePanel.performance.";

const COST_PART_LABELS: Record<GarageCaseCostPartKey, string> = {
  parts: "↳ Phụ tùng kho (1541)",
  outsource: "↳ Mua ngoài, dịch vụ (1542)",
  assessorCommission: "↳ HH giám định viên (1543)",
  brokerCommission: "↳ HH môi giới (1543)",
  commission: "↳ Hoa hồng (1543)",
  other: "↳ Khác",
  generalCommission: "↳ Nội bộ thanh toán (không vào phải trả)",
  unreconciled: "↳ Chênh lệch so với sổ",
};

/** Số lấy nguyên từ API lãi gộp; web không tự tính. */
export function buildGarageCasePerformanceRows(
  t: Translate,
  data: GarageCaseGrossProfit,
): DrawerRowConfig[] {
  const row = (
    key: string,
    fallback: string,
    value: string,
    extra: Partial<DrawerRowConfig> = {},
  ): DrawerRowConfig => ({
    key,
    label: t(`${K}${key}`, fallback),
    value,
    ...extra,
  });
  const negative = (data.profit ?? 0) < 0 ? "text-down-fg" : "";
  const total = { valueClassName: `font-semibold ${negative}`.trim() };

  return [
    row("revenue", "Doanh thu (chưa thuế)", formatQuoteMoney(data.revenue)),
    row("cost", "Tổng chi phí", formatQuoteMoney(data.cost)),
    ...buildGarageCaseCostParts(data).map(({ key, amount }) =>
      row(key, COST_PART_LABELS[key], formatQuoteMoney(amount), {
        hidden: !amount,
        labelClassName: "pl-2",
        valueClassName: key === "unreconciled" ? "text-warn-fg" : undefined,
      }),
    ),
    row("profit", "Lãi gộp", formatQuoteMoney(data.profit), total),
    row("margin", "Biên lãi", `${data.margin}%`, {
      ...total,
      hidden: data.margin === null,
    }),
    row(
      "discount",
      "Chiết khấu đã trừ khỏi doanh thu (TK 521)",
      formatQuoteMoney(data.discount),
      { hidden: !data.discount, multiline: true },
    ),
  ];
}
