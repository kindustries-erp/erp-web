import type {
  TraceabilityNodeType,
  TraceabilityStageKey,
} from "../../types/traceability.type";
import { getStageForDocType } from "../../utils/traceability.helper";

export interface BranchGroupTheme {
  containerCls: string;
  headerBarCls: string;
  levelBadgeCls: string;
  iconCls: string;
}

const STAGE_GROUP_ACCENTS: Record<
  TraceabilityStageKey,
  {
    border: string;
    bgL1: string;
    bgL2: string;
    headerBar: string;
    badge: string;
    icon: string;
  }
> = {
  ORDER_STOCK: {
    border: "border-emerald-500/40 dark:border-emerald-400/35",
    bgL1: "bg-emerald-500/[0.04] dark:bg-emerald-950/30",
    bgL2: "bg-emerald-500/[0.07] dark:bg-emerald-950/45",
    headerBar:
      "border-b border-emerald-500/20 bg-emerald-500/[0.06] dark:border-emerald-400/20 dark:bg-emerald-950/40",
    badge:
      "border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300",
    icon: "text-emerald-600 dark:text-emerald-400",
  },
  INVOICE: {
    border: "border-purple-500/40 dark:border-purple-400/35",
    bgL1: "bg-purple-500/[0.04] dark:bg-purple-950/30",
    bgL2: "bg-purple-500/[0.07] dark:bg-purple-950/45",
    headerBar:
      "border-b border-purple-500/20 bg-purple-500/[0.06] dark:border-purple-400/20 dark:bg-purple-950/40",
    badge:
      "border-purple-500/30 bg-purple-500/12 text-purple-700 dark:text-purple-300",
    icon: "text-purple-600 dark:text-purple-400",
  },
  PAYMENT: {
    border: "border-amber-500/40 dark:border-amber-400/35",
    bgL1: "bg-amber-500/[0.04] dark:bg-amber-950/30",
    bgL2: "bg-amber-500/[0.07] dark:bg-amber-950/45",
    headerBar:
      "border-b border-amber-500/20 bg-amber-500/[0.06] dark:border-amber-400/20 dark:bg-amber-950/40",
    badge:
      "border-amber-500/30 bg-amber-500/12 text-amber-700 dark:text-amber-300",
    icon: "text-amber-600 dark:text-amber-400",
  },
  GENERAL_LEDGER: {
    border: "border-teal-500/40 dark:border-teal-400/35",
    bgL1: "bg-teal-500/[0.04] dark:bg-teal-950/30",
    bgL2: "bg-teal-500/[0.07] dark:bg-teal-950/45",
    headerBar:
      "border-b border-teal-500/20 bg-teal-500/[0.06] dark:border-teal-400/20 dark:bg-teal-950/40",
    badge: "border-teal-500/30 bg-teal-500/12 text-teal-700 dark:text-teal-300",
    icon: "text-teal-600 dark:text-teal-400",
  },
};

/**
 * Trả về bộ class phân biệt trực quan giữa group cha (level 0), group con (level 1) và group cháu (level 2+).
 */
export function getBranchGroupTheme(
  nestLevel = 0,
  anchorDocType?: TraceabilityNodeType,
): BranchGroupTheme {
  if (nestLevel <= 0) {
    return {
      containerCls:
        "rounded-2xl border-[1.5px] border-dashed border-[color-mix(in_srgb,var(--foreground)_16%,var(--border))] bg-[color-mix(in_srgb,var(--foreground)_3%,var(--background))] dark:bg-[color-mix(in_srgb,var(--surface)_40%,transparent)]",
      headerBarCls: "px-4 py-2",
      levelBadgeCls: "border-border bg-muted text-muted-fg",
      iconCls: "text-muted-fg",
    };
  }

  const stageKey = anchorDocType
    ? getStageForDocType(anchorDocType).key
    : "INVOICE";
  const accent = STAGE_GROUP_ACCENTS[stageKey] ?? STAGE_GROUP_ACCENTS.INVOICE;
  const isDeep = nestLevel >= 2;

  return {
    containerCls: [
      isDeep
        ? "rounded-xl border-[1.5px] border-dotted"
        : "rounded-xl border-[1.5px] border-solid",
      accent.border,
      isDeep ? accent.bgL2 : accent.bgL1,
      "shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]",
    ].join(" "),
    headerBarCls: `rounded-t-[10px] px-3.5 py-1.5 ${accent.headerBar}`,
    levelBadgeCls: accent.badge,
    iconCls: accent.icon,
  };
}
