import { registerV2ModuleLocale } from "@/v2/shared/locales";

/**
 * Chữ riêng của đối chiếu thu chi PDV. Key nào có ở đây thay chữ chung `v2.reconciliation.*`
 * (port đặt `textScope = "v2.garageCaseReconciliation"`).
 */
export const garageCaseReconciliationLocale = {
  vi: {
    button: "Đối chiếu thu chi",
    title: "Đối chiếu thu chi phiếu dịch vụ",
    titleCase: "Đối chiếu thu chi {{code}}",
    export: {
      range: "Kỳ phiếu dịch vụ",
      hint: 'Sheet Đối chiếu: mỗi PDV có một dòng in đậm nền xám với đủ cột như "Chi tiết trong kỳ" của báo cáo garage (chỉ để xem), ngay dưới là các phiếu thu chi của PDV đó. Ghi phiếu mới vào dòng trống dưới PDV, điền Mã dòng tiền để gắn sao kê. Sheet Hóa đơn: điền hóa đơn cần gắn vào PDV. Ô có (*) là bắt buộc, hàng 2 là ví dụ. Điền xong thì tải lên lại.',
    },
    preview: {
      empty: "File không có khoản thu chi hay chứng từ mới nào so với hệ thống",
      apply: "Áp dụng {{count}} dòng",
      confirmTitle: "Áp dụng file đối chiếu",
      confirmMessage:
        "Tạo phiếu thu chi và gắn sao kê, hóa đơn theo {{count}} dòng đã chọn. Phiếu thu sẽ giảm công nợ của phiếu dịch vụ ngay.",
      conflictWarning:
        "Trong đó {{count}} phiếu dịch vụ đã có thay đổi thu chi sau khi tải file, có thể tạo trùng.",
      applied: "Đã áp dụng {{count}} dòng",
    },
    change: {
      voucher: "Mã PDV",
      target: "Phiếu / chứng từ / cột",
      kinds: {
        LINK_ADD: "Gắn chứng từ",
      },
      targets: {
        MANAGEMENT: "Sao kê",
        INVOICE: "Hóa đơn",
      },
      fields: {
        invoice: "Hóa đơn",
        type: "Loại",
        date: "Ngày",
        payer: "Bên trả",
        partner: "Đối tượng",
        amount: "Số tiền",
        method: "Phương thức",
        managementCode: "Mã dòng tiền",
        content: "Nội dung",
        status: "Trạng thái",
        note: "Ghi chú",
      },
    },
    revert: {
      title: "Hoàn tác lô đối chiếu",
      message:
        "Hủy phiếu thu chi và gỡ sao kê, hóa đơn đã gắn từ lô này ({{count}} dòng).",
      skipped:
        "{{count}} dòng đã bị sửa hoặc gỡ sau đó, giữ nguyên để xử lý tay: {{codes}}",
      nothing:
        "Mọi phiếu và liên kết đã bị sửa, hủy hoặc gỡ; không còn gì để hoàn tác.",
    },
  },
  en: {
    button: "Reconcile payments",
    title: "Reconcile service case payments",
    titleCase: "Reconcile payments of {{code}}",
    export: {
      range: "Service case period",
      hint: "Reconcile sheet: each service case has a bold grey row with the same columns as the garage report's period detail (view only), followed by that case's vouchers. Add new vouchers on the blank rows under the case and fill the cashflow code to link a bank statement. Invoices sheet: invoices to link to a case. Cells marked (*) are required and row 2 is an example. Upload it back when done.",
    },
    preview: {
      empty: "The file has no new receipts, payments or documents",
      apply: "Apply {{count}} rows",
      confirmTitle: "Apply the reconciliation file",
      confirmMessage:
        "Create vouchers and link statements and invoices for the {{count}} selected rows. Receipts reduce the service case debt right away.",
      conflictWarning:
        "{{count}} service cases changed after the file was downloaded; vouchers may be duplicated.",
      applied: "Applied {{count}} rows",
    },
    change: {
      voucher: "Case code",
      target: "Voucher / document / column",
      kinds: {
        LINK_ADD: "Link document",
      },
      targets: {
        MANAGEMENT: "Statement",
        INVOICE: "Invoice",
      },
      fields: {
        invoice: "Invoice",
        type: "Type",
        date: "Date",
        payer: "Payer",
        partner: "Party",
        amount: "Amount",
        method: "Method",
        managementCode: "Cashflow code",
        content: "Content",
        status: "Status",
        note: "Note",
      },
    },
    revert: {
      title: "Revert reconciliation batch",
      message:
        "Cancel the vouchers and unlink the statements and invoices this batch added ({{count}} rows).",
      skipped:
        "{{count}} rows were edited or unlinked later and are kept for manual handling: {{codes}}",
      nothing:
        "Every voucher and link was edited, cancelled or removed; nothing to revert.",
    },
  },
};

registerV2ModuleLocale(
  "garageCaseReconciliation",
  garageCaseReconciliationLocale,
);
