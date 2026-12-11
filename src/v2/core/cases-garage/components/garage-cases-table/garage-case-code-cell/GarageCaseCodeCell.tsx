import { V2TableText } from "@/v2/shared/components";
import type { GarageCaseListItem } from "../../../cases";
import { resolveCaseStatusTextClass } from "../../garage-case-status-badge/GarageCaseStatusBadge.helper";

export interface GarageCaseCodeCellProps {
  item: Pick<GarageCaseListItem, "caseCode" | "statusName">;
  onOpenDetail: () => void;
}

/** Số chứng từ (màu theo trạng thái, bấm để mở chi tiết, copy khi hover). */
export function GarageCaseCodeCell({
  item,
  onOpenDetail,
}: GarageCaseCodeCellProps) {
  return (
    <V2TableText
      text={item.caseCode || "—"}
      enableCopy={!!item.caseCode}
      onTextClick={onOpenDetail}
      onDetailClick={onOpenDetail}
      textClassName={resolveCaseStatusTextClass(item.statusName)}
      className="min-w-0"
    />
  );
}
