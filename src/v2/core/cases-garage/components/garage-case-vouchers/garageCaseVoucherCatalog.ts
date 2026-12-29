/**
 * Danh mục phiếu thu chi garage cho V2. Bản đối ứng của
 * erp-api/src/kgara-api-core/helpers/garage-cashflow-catalog.ts: API chỉ nhận đúng các chuỗi này,
 * đổi danh mục thì sửa cả hai. Chuỗi là dữ liệu đang lưu trong DB: không đổi tên, không đánh số lại.
 */
export const GARAGE_VOUCHER_RECEIPT_CONTENTS = [
  "1. KH thanh toán",
  "2. Tất toán",
  "3. BH thanh toán",
  "8. Cấn trừ",
  "12. Hoàn ứng",
  "13. Khác",
] as const;

export const GARAGE_VOUCHER_PAYMENT_CONTENTS = [
  "4. HHBH",
  "5. HH Bán hàng",
  "6. HH Xưởng",
  "6.1. HH môi giới",
  "6.2. HH giám định viên",
  "6.3. HH chung",
  "7. Ứng trước",
  "8. Cấn trừ",
  "9. Phụ tùng / vật tư",
  "10. Vật tư tiêu hao",
  "11. Chi phí vận hành",
  "12. Chi ngoài phiếu dịch vụ",
  "13. Khác",
] as const;

/** Nội dung bắt buộc gắn phiếu dịch vụ, ghi chú không thay thế được. */
export const GARAGE_VOUCHER_CONTENTS_LINKED_CASE: readonly string[] = [
  "6.1. HH môi giới",
  "6.2. HH giám định viên",
  "6.3. HH chung",
  "12. Chi ngoài phiếu dịch vụ",
];

/** Nội dung cần gắn phiếu dịch vụ; chưa có thì bắt buộc ghi lý do vào Ghi chú. */
export const GARAGE_VOUCHER_CONTENTS_REQUIRING_CASE: readonly string[] = [
  "1. KH thanh toán",
  "3. BH thanh toán",
  "8. Cấn trừ",
];

/** Phương thức thanh toán API nhận (nhãn tiếng Việt là giá trị lưu). */
export const GARAGE_VOUCHER_METHODS = [
  "Tiền mặt",
  "Chuyển khoản",
  "Chuyển khoản khác",
  "Thẻ tín dụng",
  "Khác",
] as const;

export const GARAGE_VOUCHER_DEFAULT_METHOD = "Chuyển khoản";

export const garageVoucherContentsFor = (
  voucherType: "RECEIPT" | "PAYMENT",
): readonly string[] =>
  voucherType === "PAYMENT"
    ? GARAGE_VOUCHER_PAYMENT_CONTENTS
    : GARAGE_VOUCHER_RECEIPT_CONTENTS;

/**
 * Hai nội dung thu của khách và bảo hiểm: form gộp thành một mục "Thanh toán", giá trị lưu theo bên trả.
 * Nơi đọc phiếu (danh sách, lọc, in, báo cáo) vẫn phân biệt hai nội dung.
 */
export const isGarageVoucherPayerContent = (content: string): boolean =>
  content === "1. KH thanh toán" || content === "3. BH thanh toán";

/** Nội dung chọn sẵn: phiếu thu theo bên trả; phiếu chi để người dùng tự chọn. */
export const defaultGarageVoucherContent = (
  voucherType: "RECEIPT" | "PAYMENT",
  payerType: "KH" | "BH",
): string =>
  voucherType === "PAYMENT"
    ? ""
    : payerType === "BH"
      ? "3. BH thanh toán"
      : "1. KH thanh toán";
