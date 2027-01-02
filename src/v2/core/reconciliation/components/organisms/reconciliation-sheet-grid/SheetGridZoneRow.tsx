import type * as React from "react";
import { cn } from "@/v2/shared/utils/cn";
import type { SheetZoneBand } from "../../../domain/rules/sheetLayout.rule";
import { useReconciliationText } from "../../../hooks/useReconciliationText";
import { sheetRulerClass, sheetZoneClass } from "./SheetGrid.styles";

export interface SheetGridZoneRowProps {
  bands: SheetZoneBand[];
  offsets: Record<string, number>;
  /** Bề rộng phần cột ghim kể cả cột số dòng: chữ dừng ở đây khi cuộn. */
  pinnedWidth: number;
}

/** Dải trên cùng chia lưới thành ba khu vực: chỉ xem, điền ở đây, tự tính. Chữ bám mép trái khi cuộn ngang. */
export const SheetGridZoneRow: React.FC<SheetGridZoneRowProps> = ({
  bands,
  offsets,
  pinnedWidth,
}) => {
  const k = useReconciliationText();
  return (
    <tr>
      <th
        aria-hidden
        className={cn(sheetRulerClass(false), "left-0 top-0 z-[5]")}
      />
      {bands.map(({ key, zone, span, pinned, labelled }) => (
        <th
          key={key}
          scope="colgroup"
          colSpan={span}
          data-zone={zone}
          style={{ left: pinned ? offsets[key] : undefined }}
          className={sheetZoneClass(zone, pinned)}
        >
          {labelled && (
            <span
              className="sticky inline-block max-w-full truncate px-2 align-middle"
              style={{ left: pinned ? undefined : pinnedWidth }}
            >
              {k(`sheetGrid.zones.${zone}`)}
            </span>
          )}
        </th>
      ))}
    </tr>
  );
};
SheetGridZoneRow.displayName = "SheetGridZoneRow";
