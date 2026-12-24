import { GARAGE_CASE_CUSTOMER_QUOTE_KEYS } from "../garage-case-entry-customer";
import { GARAGE_CASE_VEHICLE_QUOTE_KEYS } from "../garage-case-entry-header";
import { GARAGE_CASE_INTERNAL_QUOTE_KEYS } from "../garage-case-entry-internal";
import { GARAGE_CASE_INSURANCE_QUOTE_KEYS } from "../garage-case-entry-quote";
import type { GarageCaseQuoteKey } from "../garageCaseEntryQuote.helper";

/**
 * Ô báo giá đã có ở hàng đầu, "Thông tin khác", khối tổng hoặc modal nội bộ nên không lặp ở Thông tin báo giá.
 * Dựng khi gọi (không phải hằng module) vì các hằng nguồn nạp vòng qua index của `garage-case-entry`.
 */
export const buildGarageCaseQuoteExcludeKeys = () =>
  new Set<GarageCaseQuoteKey>([
    ...GARAGE_CASE_CUSTOMER_QUOTE_KEYS,
    ...GARAGE_CASE_VEHICLE_QUOTE_KEYS,
    ...GARAGE_CASE_INSURANCE_QUOTE_KEYS,
    ...GARAGE_CASE_INTERNAL_QUOTE_KEYS,
  ]);
