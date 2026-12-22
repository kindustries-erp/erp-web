import * as React from "react";
import { V2Stack, V2Text } from "@/v2/shared/components/atoms";
import type { ChipTooltip } from "./TabBarChipTooltip.helper";
import { TabBarChipTooltipRow } from "./TabBarChipTooltipRow";

/** Nội dung tooltip của chip: tiêu đề đậm, rồi từng dòng số liệu. */
export const TabBarChipTooltip: React.FC<ChipTooltip> = ({ title, rows }) => (
  <V2Stack gap="none" className="min-w-[260px]">
    {title && (
      <V2Text
        as="span"
        variant="tab-pill"
        color="inherit"
        className="mb-1 border-b border-[color:var(--tooltip-border,var(--border))] pb-1.5 font-bold text-[length:calc(15px*var(--app-font-scale,1))] leading-[calc(22px*var(--app-font-scale,1))]"
      >
        {title}
      </V2Text>
    )}
    {rows.map((row, idx) => (
      <TabBarChipTooltipRow key={idx} row={row} first={idx === 0} />
    ))}
  </V2Stack>
);

TabBarChipTooltip.displayName = "TabBarChipTooltip";
