import type { GarageCaseCustomerCasesResponse } from "@/v2/core/cases-garage";

type Customer = GarageCaseCustomerCasesResponse["extraData"]["customer"];

/**
 * Gợi ý giá trị cột chỉ lấy trong phiếu của khách đang xem: thêm (tài khoản, mã khách) vào bộ lọc
 * gửi lên. Phiếu không có mã khách thì bảng chỉ gồm chính nó.
 */
export function scopeCustomerOptionFilters(
  filtersStr: string | undefined,
  customer: Customer,
  currentCaseCode: string,
): string {
  const filters = filtersStr
    ? (JSON.parse(filtersStr) as Record<string, string[]>)
    : {};
  return JSON.stringify({
    ...filters,
    ...(customer.code
      ? { accountKey: [customer.accountKey], customerCode: [customer.code] }
      : { caseCode: [currentCaseCode] }),
  });
}
