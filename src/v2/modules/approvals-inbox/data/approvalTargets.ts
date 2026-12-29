import type { ApprovalDocType } from "../api/approvalsInbox.dto";
import { isApprovalDocType } from "../api/approvalsInbox.dto";

/**
 * Trang gốc của từng loại chứng từ: hộp duyệt chỉ liệt kê, duyệt hay từ chối làm ở trang gốc.
 * Thêm loại ở erp-api (`approvals-inbox.config.ts`) thì thêm một dòng ở đây và nhãn ở locale.
 */
const TARGETS: Record<ApprovalDocType, (id: string) => string> = {
  GARAGE_PROCUREMENT_REQUEST: (id) =>
    `/garage-procurement?tab=requests&open=${id}`,
  GARAGE_PROCUREMENT_ORDER: (id) => `/garage-procurement?tab=orders&open=${id}`,
  JOURNAL_ENTRY: (id) => `/journal-entries-finance?tab=pending&open=${id}`,
  GARAGE_CASHFLOW_VOUCHER: (id) => `/cashflow-garage?open=${id}`,
};

/** Đường dẫn mở thẳng chứng từ; loại chưa biết thì `null` (dòng vẫn hiện, không bấm được). */
export function resolveApprovalHref(
  docType: string,
  id: string,
): string | null {
  if (!id || !isApprovalDocType(docType)) return null;
  return TARGETS[docType](encodeURIComponent(id));
}
