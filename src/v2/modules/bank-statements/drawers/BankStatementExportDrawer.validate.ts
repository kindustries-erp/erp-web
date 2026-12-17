import type { V2ExportMode } from "@/v2/shared/components/molecules/v2-export-condition-section";
import { isDateRangeInvalid } from "@/v2/shared/utils/exportPeriod";

type Translate = (key: string, fallback: string) => string;

/** Thông báo lỗi khoảng ngày của chế độ "Theo kỳ"; `null` nếu hợp lệ hoặc không áp dụng. */
export const getExportPeriodError = (
  exportMode: V2ExportMode,
  dateFrom: string,
  dateTo: string,
  t: Translate,
): string | null => {
  if (exportMode !== "by-period") return null;
  if (!dateFrom || !dateTo) {
    return t(
      "v2.exportExcel.form.missingDateRange",
      "Vui lòng chọn đầy đủ ngày bắt đầu và ngày kết thúc.",
    );
  }
  if (isDateRangeInvalid(dateFrom, dateTo)) {
    return t(
      "v2.exportExcel.form.invalidDateRange",
      "Từ ngày phải nhỏ hơn hoặc bằng Đến ngày.",
    );
  }
  return null;
};
