/**
 * Danh mục phiếu thu chi garage. Bản đối ứng của
 * erp-api/src/kgara-api-core/helpers/garage-cashflow-catalog.ts, đổi danh mục thì sửa cả hai.
 * Chuỗi là dữ liệu đang lưu trong DB: không đổi tên, không đánh số lại.
 */
export const GARAGE_RECEIPT_CONTENTS: readonly string[] = [
  "1. KH thanh toán",
  "2. Tất toán",
  "3. BH thanh toán",
  "8. Cấn trừ",
  "12. Hoàn ứng",
  "13. Khác",
];

/** Hoa hồng KGara theo từng phiếu dịch vụ. */
export const PAYMENT_CONTENT_BROKER_COMMISSION = "6.1. HH môi giới";
export const PAYMENT_CONTENT_ASSESSOR_COMMISSION = "6.2. HH giám định viên";
export const PAYMENT_CONTENT_GENERAL_COMMISSION = "6.3. HH chung";
/** Chi cho một phiếu dịch vụ nhưng không nằm trong chi phí phiếu. */
export const PAYMENT_CONTENT_OUTSIDE_CASE = "12. Chi ngoài phiếu dịch vụ";

export const GARAGE_COMMISSION_PAYMENT_CONTENTS: readonly string[] = [
  PAYMENT_CONTENT_BROKER_COMMISSION,
  PAYMENT_CONTENT_ASSESSOR_COMMISSION,
  PAYMENT_CONTENT_GENERAL_COMMISSION,
];

/** Nội dung chi bắt buộc gắn phiếu dịch vụ, ghi chú không thay được. */
export const GARAGE_CASE_LINKED_PAYMENT_CONTENTS: readonly string[] = [
  ...GARAGE_COMMISSION_PAYMENT_CONTENTS,
  PAYMENT_CONTENT_OUTSIDE_CASE,
];

export const GARAGE_PAYMENT_CONTENTS: readonly string[] = [
  "4. HHBH",
  "5. HH Bán hàng",
  "6. HH Xưởng",
  ...GARAGE_COMMISSION_PAYMENT_CONTENTS,
  "7. Ứng trước",
  "8. Cấn trừ",
  "9. Phụ tùng / vật tư",
  "10. Vật tư tiêu hao",
  "11. Chi phí vận hành",
  PAYMENT_CONTENT_OUTSIDE_CASE,
  "13. Khác",
];

/** Nội dung hệ thống tự gán cho phiếu thu dự thu, người dùng không chọn được. */
export const GARAGE_FORECAST_RECEIPT_CONTENT = "Dự thu hoàn tất phiếu dịch vụ";

/** Nội dung phải gắn phiếu dịch vụ; không gắn thì ghi chú lý do. */
export const GARAGE_CONTENTS_REQUIRING_CASE: readonly string[] = [
  "1. KH thanh toán",
  "3. BH thanh toán",
  "8. Cấn trừ",
];

export const GARAGE_PAYMENT_METHODS: readonly string[] = [
  "Tiền mặt",
  "Chuyển khoản",
  "Chuyển khoản khác",
  "Thẻ tín dụng",
  "Khác",
];

export const requiresCase = (content?: string | null): boolean =>
  !!content && GARAGE_CONTENTS_REQUIRING_CASE.includes(content);

export const requiresLinkedCase = (content?: string | null): boolean =>
  !!content && GARAGE_CASE_LINKED_PAYMENT_CONTENTS.includes(content);

export const getGarageContentsForType = (
  voucherType?: string | null,
): readonly string[] =>
  (voucherType || "").toUpperCase() === "PAYMENT"
    ? GARAGE_PAYMENT_CONTENTS
    : GARAGE_RECEIPT_CONTENTS;
