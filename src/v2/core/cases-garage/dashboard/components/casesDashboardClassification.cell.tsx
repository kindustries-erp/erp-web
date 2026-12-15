import { Building2, Tag, Wrench, Zap, type LucideIcon } from "lucide-react";
import { V2Text } from "@/v2/shared/components/atoms";
import { formatCompactCurrency } from "@/v2/shared/utils/formatCompactCurrency";
import { formatNumber } from "@/v2/shared/utils/v2TableFormat";
import type {
  CasesDashboardClassKey,
  CasesDashboardClassStageCell,
} from "../casesDashboard.type";

export const CLASS_DOT_COLORS: Record<CasesDashboardClassKey, string> = {
  SUA_CHUA_CHUNG: "bg-emerald-500",
  KY_GUI_NOI_BO: "bg-amber-500",
  OJ_NGOAI: "bg-violet-500",
  KHAC: "bg-teal-500",
};

export const CLASS_ICONS: Record<CasesDashboardClassKey, LucideIcon> = {
  SUA_CHUA_CHUNG: Wrench,
  KY_GUI_NOI_BO: Building2,
  OJ_NGOAI: Zap,
  KHAC: Tag,
};

export function ClassificationStageCell({
  cell,
  unit,
  tone = "text-foreground",
}: {
  cell?: CasesDashboardClassStageCell;
  unit: string;
  tone?: string;
}) {
  const v = cell?.vehicles ?? 0;
  const a = cell?.amount ?? 0;
  return (
    <div className="flex flex-col items-end">
      <V2Text
        as="span"
        variant="body-sm"
        weight="semibold"
        className={`tabular-nums ${v > 0 ? tone : "text-muted-foreground"}`}
      >
        {formatNumber(v)} {unit}
      </V2Text>
      <V2Text
        as="span"
        variant="caption"
        color="muted"
        className="text-[11px] tabular-nums"
      >
        {a > 0 ? formatCompactCurrency(a) : "0"}
      </V2Text>
    </div>
  );
}
