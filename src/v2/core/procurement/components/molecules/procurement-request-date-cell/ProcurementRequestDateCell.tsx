import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import type { ProcurementRequestRow } from "../../../procurement.types";
import { formatVnDate, formatVnTime } from "./procurementDateTime";

type T = (key: string, fallback: string) => string;

/**
 * Ngày đề nghị (ngày người lập chọn) kèm giờ gửi duyệt. Gửi khác ngày thì thêm dòng "Gửi: …".
 * Nháp chưa gửi chỉ hiện ngày.
 */
export function ProcurementRequestDateCell({
  row,
  t,
}: {
  row: ProcurementRequestRow;
  t: T;
}) {
  const date = formatVnDate(row.requestDate ?? row.createdAt);
  const sentAt = row.approval?.submit?.at;
  if (!sentAt) return <>{date}</>;
  if (formatVnDate(sentAt) === date)
    return <>{`${date} ${formatVnTime(sentAt)}`}</>;
  return (
    <div className="flex flex-col items-end leading-tight">
      <V2Text as="span" variant="body-sm">
        {date}
      </V2Text>
      <V2Text as="span" variant="caption" className="text-muted-fg">
        {`${t("v2.procurement.columns.sentAt", "Gửi")}: ${formatVnDate(sentAt)} ${formatVnTime(sentAt)}`}
      </V2Text>
    </div>
  );
}
