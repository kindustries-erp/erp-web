import { VAT_PERCENT_RATES } from "@/v2/core/vat-rates";
import type { V2FilterOption } from "@/v2/shared/types/v2-table";

export const TAX_INVOICE_STATUS_OPTIONS: V2FilterOption[] = [
  { value: "1", label: "Hóa đơn mới" },
  { value: "2", label: "Hóa đơn thay thế" },
  { value: "3", label: "Hóa đơn điều chỉnh" },
  { value: "4", label: "Bị thay thế" },
  { value: "5", label: "Bị điều chỉnh" },
  { value: "6", label: "Đã hủy" },
];

export const TAX_PROCESS_STATUS_OPTIONS: V2FilterOption[] = [
  { value: "VALID", label: "Hợp lệ" },
  { value: "WARNING", label: "Cần rà soát" },
  { value: "INVALID", label: "Không hợp lệ" },
];

export const VAT_RATE_OPTIONS: V2FilterOption[] = [
  ...VAT_PERCENT_RATES.map((rate) => ({
    value: String(rate),
    label: `${rate}%`,
  })),
  { value: "-1", label: "KCT (Không chịu thuế)" },
  { value: "-2", label: "KTT (Không tính thuế)" },
];

export const INVOICE_TYPE_OPTIONS: V2FilterOption[] = [
  { value: "1", label: "HĐ GTGT" },
  { value: "2", label: "HĐ Bán hàng" },
  { value: "5", label: "HĐ Khác" },
];
