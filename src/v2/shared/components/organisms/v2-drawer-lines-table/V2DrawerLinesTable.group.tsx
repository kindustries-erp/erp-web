import * as React from "react";
import type { V2DrawerLinesGroup } from "./V2DrawerLinesTable.type";

interface V2DrawerLinesGroupRowProps {
  group: V2DrawerLinesGroup;
  colSpan: number;
}

/** Hàng tiêu đề nhóm, chèn trước dòng đầu tiên của mỗi nhóm. */
export function V2DrawerLinesGroupRow({
  group,
  colSpan,
}: V2DrawerLinesGroupRowProps) {
  return (
    <tr
      data-line-group={group.key}
      className="border-b border-border bg-muted/50"
    >
      <th
        scope="colgroup"
        colSpan={colSpan}
        className="px-1.5 py-1 text-left text-xs font-semibold text-foreground"
      >
        {group.label}
      </th>
    </tr>
  );
}
