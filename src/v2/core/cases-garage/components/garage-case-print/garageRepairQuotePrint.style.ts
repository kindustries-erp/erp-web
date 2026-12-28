import type { CSSProperties } from "react";

/**
 * Kích thước bản in "Báo giá sửa chữa", đo từ file PDF mẫu Excel của Greenway (đơn vị pt):
 * Times New Roman 9.84pt, chữ nhỏ 9.32pt, tiêu đề 19.68pt, viền bảng mảnh 0.4pt.
 */
export const QUOTE_PAGE_CSS = [
  "@page { size: A4 portrait; margin: 8mm 10.5mm 8mm 10mm; }",
  // Khung app khóa html, body cao bằng màn hình và ẩn phần tràn; thư viện in chép cả CSS đó sang tài liệu in,
  // không mở khóa thì phiếu dài mất hết phần sau trang đầu (bảng chia, chữ ký).
  "@media print { html, body { height: auto !important; overflow: visible !important; } }",
].join(" ");
export const QUOTE_SHEET =
  "bg-white text-black font-['Times_New_Roman',Times,serif] text-[9.84pt] leading-[10.4pt]";
export const QUOTE_SMALL = "text-[9.32pt]";
/** Khung bo góc của hai ô thông tin và ô ghi chú. */
export const QUOTE_BOX = "rounded-[6pt] border-[1pt] border-black";

/** Độ rộng 10 cột bảng hạng mục, tổng 537pt (bằng bề ngang vùng in). */
export const QUOTE_COL_WIDTHS = [
  25.8, 59.1, 151.1, 36.2, 25.2, 55.1, 57.7, 35.1, 60.3, 31.4,
];
const CELL_BOX = "h-[15.7pt] border-black py-[0.45pt] align-middle";
/** `pl` chừa lề trái để chữ không sát vạch bảng. */
export const QUOTE_CELL = `${CELL_BOX} border-[0.4pt] px-[0.2pt] pl-[1.5pt]`;
export const QUOTE_CENTER = `${QUOTE_CELL} text-center`;
export const QUOTE_NUM = `${QUOTE_CELL} pr-[3.3pt] text-right whitespace-nowrap`;
export const QUOTE_HEAD = `${QUOTE_CELL} h-[18.8pt] text-center font-bold`;
export const QUOTE_GROUP = `${QUOTE_CELL} h-[15.2pt] font-bold`;
/** Dòng tổng nhóm: chỉ có viền ngang và viền ngoài, không có vạch cột bên trong. */
export const QUOTE_TOTAL = `${CELL_BOX} border-y-[0.4pt] px-[0.2pt] font-bold`;

/** Đầu công ty theo cỡ của mẫu (biến CSS đọc trong `GaragePrintHeader`). */
export const QUOTE_HEADER_VARS = {
  "--gp-head-fs": "9.32pt",
  "--gp-head-lh": "19.6pt",
  "--gp-head-pt": "7.9pt",
  "--gp-head-pl": "0.9pt",
  "--gp-logo-h": "75.3pt",
  "--gp-logo-w": "158pt",
  "--gp-logo-mr": "3.6pt",
} as CSSProperties;

/**
 * Mẫu "Quyết toán lệnh" (xe bảo hiểm): 10 cột, tổng 537pt. STT, Tên công việc, ĐVT, SL, %VAT, Đơn giá,
 * Thành tiền, Giảm, Tổng thành, Đơn giá XHĐ.
 */
export const SETTLEMENT_COL_WIDTHS = [22, 168, 32, 22, 32, 55, 58, 30, 60, 58];
/** Bảng chia Nội bộ / Khách hàng / BH / Tổng thành: tổng 479pt, thẳng mép phải cột Tổng thành. */
export const SETTLEMENT_SPLIT_WIDTHS = [69, 87, 101, 111, 111];

/**
 * Mẫu "Báo giá sửa chữa" của xe bảo hiểm: 11 cột, tổng 537pt. STT, Tên công việc, ĐVT, SL, %VAT, Đơn giá,
 * Thành tiền, KHTT, BHTT, Giảm giá, Tổng thành.
 */
export const INSURANCE_QUOTE_COL_WIDTHS = [
  20, 138, 28, 20, 30, 53, 55, 48, 52, 30, 63,
];
/** Bảng chia theo bên trả của báo giá bảo hiểm: rộng bằng bảng hạng mục (537pt). */
export const INSURANCE_QUOTE_SPLIT_WIDTHS = [78, 100, 113, 123, 123];
