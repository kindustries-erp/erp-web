import { registerV2ModuleLocale } from "@/v2/shared/locales";
import { reconciliationGarageLocale } from "./reconciliationGarage.locale";

const { vi, en } = reconciliationGarageLocale;

/** Chữ của trang đối soát web: dùng lại chữ chung của đối soát garage. */
export const reconciliationGarageWebLocale = {
  vi: {
    ...vi,
    preview: {
      ...vi.preview,
      empty: "Các ô đã điền không tạo thay đổi nào so với hệ thống",
      applyError: "Không ghi được, nháp vẫn còn",
    },
    review: {
      ...vi.review,
      title: "Xem trước khi ghi",
      summaryTitle: "Kết quả kiểm tra",
      confirmTitle: "Ghi vào hệ thống",
      conflictWarning:
        "{{count}} dòng có thay đổi trên hệ thống sau khi lấy số liệu, dễ tạo trùng.",
    },
    page: {
      title: "Đối soát garage",
      titleCase: "Đối soát phiếu",
      noScopeHint:
        "Mở từ mục Đối soát thu chi & hóa đơn ở trang Hoạt động garage.",
      verdicts: { all: "Mọi kết luận", open: "Chưa khớp", matched: "Khớp" },
      unlink: { statementCode: "Gỡ sao kê", invoiceCode: "Gỡ hóa đơn" },
      openCase: "Mở phiếu dịch vụ để sửa",
      resetRow: "Bỏ thay đổi ở hàng này",
      diffColumn: "Chênh lệch",
      outsideUsedColumn: "Dùng ở phiếu ngoài kỳ",
      voucherShareColumn: "Phần thu chi",
      invoiceShareColumn: "Phần hóa đơn",
      openColumn: "Còn việc",
      card: {
        toggle: "Thẻ thông tin",
        none: "Chưa có",
        newVoucher: "Phiếu mới {{amount}}",
        in: "Phải thu",
        out: "Phải trả",
        voucher: "Mã thu chi",
        statement: "Tiền sao kê",
        noStatement: "Chưa có sao kê",
        statementCode: "Mã sao kê",
        invoiceCode: "Số hóa đơn",
        invoice: "Tiền hóa đơn",
        memo: "Ghi chú riêng",
        total:
          "Cả phiếu: phải thu {{in}}, phải trả {{out}}, chênh lệch {{diff}}",
      },
      removeRow: "Bỏ hàng này",
      removeConfirm: "Bỏ hàng vừa thêm và các ô đã điền trong hàng?",
      moved:
        "{{count}} hàng đã điền chuyển xuống cuối bảng vì khoản cũ đã có chứng từ. Xem lại trước khi ghi.",
      uploadColumn: "Khi ghi",
      flowColumns: {
        work: {
          amountIn: "Phải thu",
          amountOut: "Phải trả",
          paidIn: "Đã thu",
          paidOut: "Đã trả",
          leftIn: "Còn phải thu",
          leftOut: "Còn phải trả",
        },
        cash: { amountIn: "Tiền thu", amountOut: "Tiền chi" },
      },
    },
  },
  en: {
    ...en,
    preview: {
      ...en.preview,
      empty: "The filled cells do not change anything in the system",
      applyError: "Could not save to the system; your draft is kept",
    },
    review: {
      ...en.review,
      title: "Review before saving",
      summaryTitle: "Check result",
      confirmTitle: "Save to the system",
      conflictWarning:
        "{{count}} rows changed in the system after the data was loaded and may be duplicated.",
    },
    page: {
      title: "Garage reconciliation",
      titleCase: "Reconcile case",
      noScopeHint:
        "Open it with Reconcile payments & invoices on the garage page.",
      verdicts: {
        all: "All conclusions",
        open: "Unmatched",
        matched: "Matched",
      },
      unlink: {
        statementCode: "Unlink statement",
        invoiceCode: "Unlink invoice",
      },
      openCase: "Open the service case to edit",
      resetRow: "Discard changes in this row",
      diffColumn: "Difference",
      outsideUsedColumn: "Used by cases outside the period",
      voucherShareColumn: "Voucher share",
      invoiceShareColumn: "Invoice share",
      openColumn: "Open",
      card: {
        toggle: "Info card",
        none: "None",
        newVoucher: "New voucher {{amount}}",
        in: "Receivable",
        out: "Payable",
        voucher: "Voucher",
        statement: "Statement amount",
        noStatement: "Without statement",
        statementCode: "Statement code",
        invoiceCode: "Invoice no.",
        invoice: "Invoice amount",
        memo: "Private note",
        total:
          "Whole case: receivable {{in}}, payable {{out}}, difference {{diff}}",
      },
      removeRow: "Remove this row",
      removeConfirm: "Remove the added row and everything filled in it?",
      moved:
        "{{count}} filled rows moved to the end because their old item already has a document. Review them before saving.",
      uploadColumn: "On save",
      flowColumns: {
        work: {
          amountIn: "Receivable",
          amountOut: "Payable",
          paidIn: "Received",
          paidOut: "Paid",
          leftIn: "Left to receive",
          leftOut: "Left to pay",
        },
        cash: { amountIn: "Cash in", amountOut: "Cash out" },
      },
    },
  },
};

registerV2ModuleLocale(
  "reconciliationGarageWeb",
  reconciliationGarageWebLocale,
);
