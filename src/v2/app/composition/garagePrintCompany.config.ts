/**
 * TẠM THỜI: đầu bản in phiếu dịch vụ cố định theo mẫu PDF của Greenway (tên công ty, hai chi nhánh,
 * hotline). Hồ sơ công ty hiện chỉ có một địa chỉ và tên kèm chi nhánh nên chưa dùng được. Khi Hồ sơ công ty có
 * đủ dữ liệu thì bỏ file này, quay lại đọc từ hồ sơ. Logo vẫn lấy từ Hồ sơ công ty.
 */
export const GARAGE_PRINT_COMPANY = {
  companyName: "CÔNG TY CỔ PHẨN GREENWAY AUTOMOTIVES",
  /** Mỗi chi nhánh một dòng, ngăn bằng `;` (xem `splitPrintAddress`). */
  address:
    "CN1: 66 Phổ Quang, Phường Tân Sơn Hòa, TP. Hồ Chí Minh; CN2: 554 Lê Văn Lương, Phường Tân Hưng, TP. Hồ Chí Minh",
  phone: "0853.64.65.66 & 0858.64.65.66",
} as const;
