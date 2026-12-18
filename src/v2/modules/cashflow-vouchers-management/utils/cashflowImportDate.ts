import { formatDateTimeParts } from "@/v2/shared/components/atoms/v2-table-date-cell/v2TableDate";

const VN_TIME_ZONE = "Asia/Ho_Chi_Minh";

/** dd/MM/yyyy theo giờ VN; `withTime` thêm HH:mm. */
export const formatImportDate = (
  value: string | null | undefined,
  withTime = false,
): string => {
  const parts = formatDateTimeParts(value, VN_TIME_ZONE);
  if (!parts) return "—";
  return withTime && parts.time ? `${parts.date} ${parts.time}` : parts.date;
};
