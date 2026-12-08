import React from "react";
import { ListTree } from "lucide-react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { cn } from "@/v2/shared/utils/cn";
import type { TraceabilityNode } from "../../types/traceability.type";
import type { TranslateFn } from "../../types/traceability.flow.type";
import { extractNodeBreakdownSections } from "../../utils/traceability.detail-rows";
import type { StageTheme } from "./V2TraceNodeCategoryHeader";
import { V2TraceTooltip } from "./traceNode.helper";

export interface V2TraceNodeDetailWingProps {
  node: TraceabilityNode;
  stageTheme: StageTheme;
  orientation?: "side" | "bottom";
  t: TranslateFn;
}

const TONE_CLASS = {
  default: "text-foreground font-semibold",
  success: "text-success font-semibold",
  warning: "text-warning font-semibold",
  muted: "text-muted-fg font-medium",
} as const;

/** Vùng thông tin chi tiết mở rộng bên phải card chính, phân tách bởi đường chia dọc */
export const V2TraceNodeDetailWing = React.memo(function V2TraceNodeDetailWing({
  node,
  stageTheme,
  orientation = "side",
  t,
}: V2TraceNodeDetailWingProps) {
  const sections = extractNodeBreakdownSections(node, t);
  const isGarage = node.docType === "GARAGE_CASE";
  const isBottom = orientation === "bottom";

  return (
    <div
      data-testid="v2-trace-node-details"
      data-orientation={orientation}
      className={cn(
        "flex shrink-0 flex-col",
        "bg-[color-mix(in_srgb,var(--surface)_90%,var(--muted))]",
        isBottom
          ? "w-full border-t border-[color-mix(in_srgb,var(--border)_90%,transparent)]"
          : cn(
              "border-l border-[color-mix(in_srgb,var(--border)_90%,transparent)]",
              isGarage ? "w-[360px]" : "w-[340px]",
            ),
      )}
    >
      <div
        className={cn(
          "flex items-center justify-between px-3 py-1.5",
          stageTheme.barCls,
        )}
      >
        <div className="flex min-w-0 items-center gap-1.5">
          <ListTree className="h-3 w-3 shrink-0 opacity-85" />
          <V2Text
            as="span"
            className={cn(
              "truncate font-mono text-[11px] font-bold tracking-wider uppercase",
              stageTheme.textCls,
            )}
          >
            {t("v2.traceability.node.detailWingTitle")}
          </V2Text>
        </div>
      </div>

      <div className="flex-1 space-y-2 p-2.5">
        {sections.map((section) => (
          <div
            key={section.key}
            className="rounded-lg border border-[color-mix(in_srgb,var(--border)_75%,transparent)] bg-[color-mix(in_srgb,var(--surface)_75%,transparent)] px-2.5 py-2"
          >
            {sections.length > 1 && (
              <V2Text
                as="div"
                className="mb-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-muted-fg"
              >
                {section.title}
              </V2Text>
            )}
            <div
              className={cn(
                "grid gap-x-3 gap-y-1",
                isBottom ? "grid-cols-1" : "grid-cols-2",
              )}
            >
              {section.rows.map((row) => (
                <div
                  key={row.key}
                  className={cn(
                    "flex min-w-0 items-baseline justify-between gap-2 overflow-hidden text-[11px] leading-snug",
                    !isBottom && row.fullWidth && "col-span-2",
                    row.dividerBefore &&
                      "mt-0.5 border-t border-[color-mix(in_srgb,var(--border)_75%,transparent)] pt-1.5",
                  )}
                >
                  <V2Text
                    as="span"
                    className={cn(
                      "text-muted-fg",
                      row.fullWidth ? "shrink-0" : "truncate",
                    )}
                  >
                    {row.label}
                  </V2Text>
                  <V2TraceTooltip
                    content={
                      row.fullWidth || row.value.length > 14
                        ? row.value
                        : undefined
                    }
                  >
                    <V2Text
                      as="span"
                      className={cn(
                        "min-w-0 truncate text-right font-mono",
                        row.fullWidth && "flex-1",
                        TONE_CLASS[row.tone ?? "default"],
                      )}
                    >
                      {row.value}
                    </V2Text>
                  </V2TraceTooltip>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
});
