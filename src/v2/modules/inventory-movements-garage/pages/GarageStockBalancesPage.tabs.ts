import {
  AlertTriangle,
  Coins,
  LayoutGrid,
  Package,
  PackageCheck,
  PackageX,
  type LucideIcon,
} from "lucide-react";
import type { StockTab } from "@/v2/core/inventory-movements";
import { formatCompactCurrency } from "@/v2/shared/utils/formatCompactCurrency";
import type {
  V2StatusChipTone,
  V2TabMetric,
  V2TabTooltipRow,
} from "@/v2/shared/components/molecules/v2-tab-bar";

export interface GarageStockBalanceTabDef {
  tab: StockTab;
  key: string;
  label: string;
  icon: LucideIcon;
  tone: V2StatusChipTone;
}

/** Tab tồn kho Garage: nhãn fallback tiếng Việt, khóa i18n đặt theo `key`, `tone` là chấm màu của chip */
export const GARAGE_STOCK_BALANCE_TABS: readonly GarageStockBalanceTabDef[] = [
  {
    tab: "ALL",
    key: "all",
    label: "Tất cả",
    icon: LayoutGrid,
    tone: "neutral",
  },
  {
    tab: "IN_STOCK",
    key: "inStock",
    label: "Còn hàng",
    icon: PackageCheck,
    tone: "success",
  },
  {
    tab: "OUT_OF_STOCK",
    key: "outOfStock",
    label: "Hết hàng",
    icon: PackageX,
    tone: "muted",
  },
  {
    tab: "NEGATIVE",
    key: "negative",
    label: "Tồn âm",
    icon: AlertTriangle,
    tone: "warning",
  },
];

export { formatCompactCurrency } from "@/v2/shared/utils/formatCompactCurrency";

const numberFormatter = new Intl.NumberFormat("vi-VN");

type Translate = (key: string, fallback: string) => string;

/** Số liệu chip tồn kho (chỉ giá trị hiển thị; nhãn tooltip lấy từ buildGarageStockTabTooltipRows) */
export function buildGarageStockTabMetrics(
  tab: StockTab,
  totalQty?: number,
  totalValue?: number,
): V2TabMetric[] | undefined {
  if (totalQty === undefined) return undefined;
  if (tab === "ALL" || tab === "IN_STOCK") {
    const metrics: V2TabMetric[] = [
      { value: numberFormatter.format(totalQty), icon: Package },
    ];
    if (totalValue !== undefined && totalValue > 0) {
      metrics.push({
        value: formatCompactCurrency(totalValue),
        icon: Coins,
      });
    }
    return metrics;
  }
  // Tồn âm: tổng thật là số âm, overview không có số theo tab nên không hiện số cứng 0
  if (tab === "OUT_OF_STOCK") {
    return [
      { value: "0", icon: Package },
      { value: "0 ₫", icon: Coins },
    ];
  }
  return undefined;
}

/** Tooltip chip tồn kho: một nhóm có tiêu đề, mỗi số liệu là một dòng có nhãn và giá trị đầy đủ */
export function buildGarageStockTabTooltipRows(
  tab: StockTab,
  totalQty: number | undefined,
  totalValue: number | undefined,
  t: Translate,
): V2TabTooltipRow[] | undefined {
  if (!buildGarageStockTabMetrics(tab, totalQty, totalValue)) return undefined;
  const qty = tab === "OUT_OF_STOCK" ? 0 : (totalQty ?? 0);
  const value = tab === "OUT_OF_STOCK" ? 0 : (totalValue ?? 0);
  const unit = t("v2.inventoryMovements.balance.stats.unit", "sản phẩm");
  const rows: V2TabTooltipRow[] = [
    { label: t("v2.inventoryMovements.balance.stats.group", "Tồn kho") },
    {
      label: t("v2.inventoryMovements.balance.stats.totalQty", "Tổng tồn kho"),
      value: `${numberFormatter.format(qty)} ${unit}`,
      icon: Package,
    },
  ];
  if (tab === "OUT_OF_STOCK" || value > 0) {
    rows.push({
      label: t(
        "v2.inventoryMovements.balance.stats.totalValue",
        "Tổng giá trị tồn",
      ),
      value: `${numberFormatter.format(value)} ₫`,
      icon: Coins,
    });
  }
  return rows;
}
