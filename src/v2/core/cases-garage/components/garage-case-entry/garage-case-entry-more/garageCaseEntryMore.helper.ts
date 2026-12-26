import type { GarageCaseDetail } from "../../../cases";
import type { GarageCaseEntryErrors } from "../garageCaseEntryDraft.helper";
import {
  createGarageCaseHeaderDraft,
  type GarageCaseHeaderDraft,
  type GarageCaseHeaderKey,
} from "../garageCaseEntryHeader.helper";
import {
  createGarageCaseQuoteDraft,
  type GarageCaseQuoteDraft,
  type GarageCaseQuoteField,
} from "../garageCaseEntryQuote.helper";

/**
 * Ô đầu phiếu nằm trong drawer "Thông tin khác" (không có ở khung đầu phiếu, cột báo giá hay phần xuất hóa đơn).
 * Số khung, số máy, MST và địa chỉ khách nằm ở khung đầu phiếu nên không tính ở đây.
 */
const MORE_HEADER_KEYS: readonly GarageCaseHeaderKey[] = [
  "customerCode",
  "voucherCustomerName",
  "payerName",
  "requestDescription",
  "vehicleBrandName",
  "vehicleModelName",
  "manufactureYear",
  "diagnosis",
  "issuedAt",
  "receivedAt",
  "startedAt",
  "expectedCompletionAt",
  "completedAt",
  "deliveredAt",
];

/** Ô báo giá nằm trong drawer "Thông tin khác". */
const MORE_QUOTE_KEYS: readonly GarageCaseQuoteField["key"][] = [
  "driverName",
  "odometerKm",
  "previousOdometerKm",
];

export interface GarageCaseMoreSummary {
  /** Số ô đã có dữ liệu. */
  count: number;
  /** Có ô sai sau lần bấm Lưu. */
  invalid: boolean;
}

/** Tóm tắt "Thông tin khác" để hiện trên nút khi drawer đang đóng. */
export function summarizeGarageCaseMore(
  record: GarageCaseDetail,
  draft?: { header: GarageCaseHeaderDraft; quote: GarageCaseQuoteDraft },
  errors?: GarageCaseEntryErrors | null,
): GarageCaseMoreSummary {
  const header = draft?.header ?? createGarageCaseHeaderDraft(record);
  const quote = draft?.quote ?? createGarageCaseQuoteDraft(record);
  const filled = (value: string | number | null | undefined) =>
    value !== null && value !== undefined && String(value).trim() !== "";
  return {
    count:
      MORE_HEADER_KEYS.filter((key) => filled(header[key])).length +
      MORE_QUOTE_KEYS.filter((key) => filled(quote[key])).length,
    invalid:
      MORE_HEADER_KEYS.some((key) => errors?.header.includes(key)) ||
      MORE_QUOTE_KEYS.some((key) => errors?.quote.includes(key)),
  };
}
