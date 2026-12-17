import React from "react";
import { BookOpen, CreditCard, Package, Receipt } from "lucide-react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type {
  TraceabilityNodeType,
  TraceabilityStageKey,
} from "../../types/traceability.type";
import { getStageForDocType } from "../../utils/traceability.helper";

export interface V2TraceNodeCategoryHeaderProps {
  docType: TraceabilityNodeType;
}

export interface StageTheme {
  barCls: string;
  textCls: string;
  numCls: string;
  borderLeftCls: string;
  accentStripCls: string;
  icon: React.ReactNode;
}

const STAGE_THEMES: Record<TraceabilityStageKey, StageTheme> = {
  ORDER_STOCK: {
    barCls:
      "bg-emerald-500/10 dark:bg-emerald-950/40 border-b border-emerald-500/20 dark:border-emerald-800/40",
    textCls: "text-emerald-800 dark:text-emerald-300",
    numCls: "text-emerald-700/80 dark:text-emerald-400/80",
    borderLeftCls: "border-l-emerald-500 dark:border-l-emerald-400",
    accentStripCls: "bg-emerald-500 dark:bg-emerald-400",
    icon: (
      <Package className="h-3 w-3 shrink-0 text-emerald-600 dark:text-emerald-400" />
    ),
  },
  INVOICE: {
    barCls:
      "bg-purple-500/10 dark:bg-purple-950/40 border-b border-purple-500/20 dark:border-purple-800/40",
    textCls: "text-purple-800 dark:text-purple-300",
    numCls: "text-purple-700/80 dark:text-purple-400/80",
    borderLeftCls: "border-l-purple-500 dark:border-l-purple-400",
    accentStripCls: "bg-purple-500 dark:bg-purple-400",
    icon: (
      <Receipt className="h-3 w-3 shrink-0 text-purple-600 dark:text-purple-400" />
    ),
  },
  PAYMENT: {
    barCls:
      "bg-amber-500/10 dark:bg-amber-950/40 border-b border-amber-500/20 dark:border-amber-800/40",
    textCls: "text-amber-800 dark:text-amber-300",
    numCls: "text-amber-700/80 dark:text-amber-400/80",
    borderLeftCls: "border-l-amber-500 dark:border-l-amber-400",
    accentStripCls: "bg-amber-500 dark:bg-amber-400",
    icon: (
      <CreditCard className="h-3 w-3 shrink-0 text-amber-600 dark:text-amber-400" />
    ),
  },
  GENERAL_LEDGER: {
    barCls:
      "bg-teal-500/10 dark:bg-teal-950/40 border-b border-teal-500/20 dark:border-teal-800/40",
    textCls: "text-teal-800 dark:text-teal-300",
    numCls: "text-teal-700/80 dark:text-teal-400/80",
    borderLeftCls: "border-l-teal-500 dark:border-l-teal-400",
    accentStripCls: "bg-teal-500 dark:bg-teal-400",
    icon: (
      <BookOpen className="h-3 w-3 shrink-0 text-teal-600 dark:text-teal-400" />
    ),
  },
};

export function getStageTheme(stageKey: TraceabilityStageKey): StageTheme {
  return STAGE_THEMES[stageKey] ?? STAGE_THEMES.ORDER_STOCK;
}

/** Dải Header phân loại trên đỉnh thẻ chứng từ theo chuẩn Foundry AI Node Editor */
export const V2TraceNodeCategoryHeader = React.memo(
  function V2TraceNodeCategoryHeader({
    docType,
  }: V2TraceNodeCategoryHeaderProps) {
    const { t } = useV2Translation();
    const stage = getStageForDocType(docType);
    const theme = getStageTheme(stage.key);
    const stageTitle =
      docType === "GARAGE_CASE"
        ? t("v2.traceability.stage.garageCaseShort")
        : t(stage.shortTitleKey);

    return (
      <div
        data-testid="v2-trace-node-category-header"
        className={cn(
          "flex items-center justify-between px-3 py-1.5 transition-colors duration-200",
          theme.barCls,
        )}
      >
        <div className="flex min-w-0 items-center gap-1.5">
          {theme.icon}
          <V2Text
            as="span"
            className={cn(
              "truncate font-mono text-[11px] font-bold tracking-wider uppercase",
              theme.textCls,
            )}
          >
            {stageTitle}
          </V2Text>
        </div>
        <V2Text
          as="span"
          className={cn(
            "font-mono text-[11px] font-bold tracking-tight",
            theme.numCls,
          )}
        >
          #{stage.stageNo}
        </V2Text>
      </div>
    );
  },
);
