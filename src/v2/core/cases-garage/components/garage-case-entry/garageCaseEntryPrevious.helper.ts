import type { GarageCaseDetail } from "../../cases";
import type { GarageCaseEntryDraft } from "./garageCaseEntryDraft.helper";
import {
  createGarageCaseHeaderDraft,
  type GarageCaseHeaderKey,
} from "./garageCaseEntryHeader.helper";
import {
  createGarageCaseQuoteDraft,
  type GarageCaseQuoteKey,
} from "./garageCaseEntryQuote.helper";

/** Khách của phiếu cũ: chép nguyên khối để không lẫn khách đang nhập với khách phiếu cũ. */
const CUSTOMER_HEADER_KEYS: readonly GarageCaseHeaderKey[] = [
  "customerId",
  "customerCode",
  "customerPhone",
  "customerName",
  "voucherCustomerName",
  "customerIdentityNumber",
];
const CUSTOMER_QUOTE_KEYS = [
  "customerAddress",
  "taxCode",
  "driverName",
] as const;

/** Xe của phiếu cũ: chỉ chép ô có giá trị. Không chép số km (đã đổi theo thời gian). */
const VEHICLE_HEADER_KEYS: readonly GarageCaseHeaderKey[] = [
  "licensePlate",
  "chassisNumber",
  "manufactureYear",
  "vehicleBrandName",
  "vehicleModelName",
];
const VEHICLE_QUOTE_KEYS = [
  "engineNumber",
] as const satisfies readonly GarageCaseQuoteKey[];

/**
 * Chọn biển số đã từng làm: điền khách và xe từ phiếu cũ vào phiếu đang tạo.
 * Không chép hạng mục, yêu cầu, chẩn đoán, mốc ngày, số km, bảo hiểm, hóa đơn.
 */
export function applyGarageCasePreviousCase(
  draft: GarageCaseEntryDraft,
  previous: GarageCaseDetail,
): GarageCaseEntryDraft {
  const oldHeader = createGarageCaseHeaderDraft(previous);
  const oldQuote = createGarageCaseQuoteDraft(previous);
  const header = { ...draft.header };
  const quote = { ...draft.quote };

  if (oldHeader.customerName.trim() || oldHeader.customerPhone.trim()) {
    for (const key of CUSTOMER_HEADER_KEYS) header[key] = oldHeader[key];
    for (const key of CUSTOMER_QUOTE_KEYS) quote[key] = oldQuote[key];
  }
  for (const key of VEHICLE_HEADER_KEYS)
    if (oldHeader[key].trim()) header[key] = oldHeader[key];
  for (const key of VEHICLE_QUOTE_KEYS)
    if (oldQuote[key]) quote[key] = oldQuote[key];

  return { ...draft, header, quote };
}
