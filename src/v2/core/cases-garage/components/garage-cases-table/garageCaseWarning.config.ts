import {
  GARAGE_CASE_WARNING_CODES,
  GARAGE_CASE_WARNING_FILTER_ANY,
  GARAGE_CASE_WARNING_FILTER_NONE,
  type GarageCaseWarningCode,
} from "../../cases";

type Translate = (key: string, fallback: string) => string;

/** [nhãn, giải thích]; nội dung theo `money-rules.md` mục 2 và 3. */
const TEXT: Record<GarageCaseWarningCode, [string, string]> = {
  NO_DETAIL: [
    "Chưa có chi tiết",
    "Chưa tải chi tiết từ KGara, tổng phải thu đang lấy từ đầu phiếu. Kiểm tra và sửa trực tiếp trên phiếu.",
  ],
  HEADER_STALE: [
    "Chi tiết đã cũ",
    "Tổng tiền đầu phiếu không khớp chi tiết đã tải. Kiểm tra và sửa trực tiếp trên phiếu.",
  ],
  SPLIT_MISMATCH: [
    "Lệch phần khách và bảo hiểm",
    "Phần khách cộng phần bảo hiểm không khớp tổng phải thu. Số đang giữ theo KGara.",
  ],
  REVENUE_MISMATCH: [
    "Lệch doanh thu",
    "Doanh thu trên sổ khác chi tiết phiếu. Số đang giữ theo sổ.",
  ],
  COST_MISMATCH: [
    "Lệch chi phí",
    "Chi phí trong báo cáo lãi gộp khác tổng bút toán.",
  ],
  COST_MISSING: [
    "Thiếu chi phí hàng",
    "Phiếu có hàng nhưng chưa có chi phí hàng, cần kiểm tra lại lãi.",
  ],
  COMMISSION_DUPLICATE: [
    "Nghi trùng hoa hồng",
    "Nội bộ thanh toán bằng đúng HH giám định viên hoặc môi giới, có thể một khoản bị nhập hai lần.",
  ],
  COMMISSION_LEDGER_MISMATCH: [
    "Lệch hoa hồng trên sổ",
    "TK 1543 khác tổng HH giám định viên và môi giới trên phiếu.",
  ],
  SUPPORT_PENDING: [
    "Xưởng hỗ trợ khách, chờ xử lý",
    "Phiếu hoàn thành từ 01/07/2026 có Nội bộ thanh toán: khoản xưởng hỗ trợ khách, khách không trả nhưng hóa đơn đã gồm khoản này. Công nợ khách đang tính dư đúng số đó, chờ kế toán chọn cách xử lý.",
  ],
  SUSPECT_DUPLICATE_RECEIPT: [
    "Nghi thu trùng",
    "Có khoản thu nhập tay và khoản cấn trừ ngân hàng cùng số tiền. Cần kế toán xác nhận.",
  ],
  SUSPECT_PAYMENT_EQUALS_RECEIVABLE: [
    "Nghi nhập nhầm số chi",
    "Phiếu đang chi dư và có khoản chi bằng đúng tổng phải thu. Cần kế toán xác nhận.",
  ],
  SUSPECT_VOUCHER_DUPLICATE: [
    "Nghi trùng phiếu thu chi",
    "Có từ 2 phiếu thu chi cùng loại, cùng số tiền, cùng ngày (không tính phiếu dự thu, đã hủy). Cần kế toán xác nhận.",
  ],
  SUSPECT_VOUCHER_PAYMENT_EQUALS_RECEIVABLE: [
    "Phiếu chi bằng tổng phải thu",
    "Có phiếu chi bằng đúng tổng phải thu của phiếu dịch vụ, có thể nhập nhầm số. Cần kế toán xác nhận.",
  ],
  SUSPECT_VOUCHER_RECEIPT_OVER: [
    "Phiếu thu vượt phải thu",
    "Tổng các phiếu thu (không tính dự thu, đã hủy) lớn hơn tổng phải thu. Cần kế toán kiểm tra các phiếu thu.",
  ],
  SUSPECT_VOUCHER_ON_CANCELLED_CASE: [
    "Thu chi trên phiếu đã hủy",
    "Phiếu dịch vụ đã hủy nhưng còn phiếu thu chi chưa hủy. Cần kế toán xử lý.",
  ],
};

const isWarningCode = (code: string): code is GarageCaseWarningCode =>
  (GARAGE_CASE_WARNING_CODES as readonly string[]).includes(code);

/** Nhãn và giải thích của một mã cảnh báo; mã web chưa biết thì hiện nguyên mã. */
export function garageCaseWarningText(code: string, t: Translate) {
  if (!isWarningCode(code)) return { label: code, hint: "" };
  const [label, hint] = TEXT[code];
  return {
    label: t(`v2.garageCases.warnings.${code}.label`, label),
    hint: t(`v2.garageCases.warnings.${code}.hint`, hint),
  };
}

/** Giá trị lọc của cột Cảnh báo. "Có/Không có" không tính thu dư, chi dư (đã có cột riêng). */
export const garageCaseWarningFilterOptions = (t: Translate) => [
  {
    value: GARAGE_CASE_WARNING_FILTER_ANY,
    label: t("v2.garageCases.warningFilter.any", "Có cảnh báo dữ liệu"),
  },
  {
    value: GARAGE_CASE_WARNING_FILTER_NONE,
    label: t("v2.garageCases.warningFilter.none", "Không có cảnh báo dữ liệu"),
  },
  ...GARAGE_CASE_WARNING_CODES.map((code) => ({
    value: code as string,
    label: garageCaseWarningText(code, t).label,
  })),
];
