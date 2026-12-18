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
      hint: 'Sheet Đối chiếu: các cột đầu (nền hổ phách, "VÙNG ĐIỀN") là phần kế toán nhập phiếu thu chi; các cột sau ("CHỈ XEM") là thông tin PDV như "Chi tiết trong kỳ" của báo cáo garage, hệ thống không đọc. Mỗi PDV có một dòng in đậm, các phiếu đã có và 1 dòng trống dưới PDV để ghi phiếu mới. Cần thêm phiếu thì chèn dòng ngay dưới PDV và điền Mã PDV. Bấm nút 1/2 ở lề trái để thu gọn hoặc mở các dòng phiếu. Sheet Hóa đơn: điền hóa đơn cần gắn vào PDV. Ô có (*) là bắt buộc, dòng VD là ví dụ. Điền xong thì tải lên lại.',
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
    review: {
      summary: { groups: "PDV" },
      group: {
        code: "Mã PDV",
        title: "Biển số",
        subtitle: "Khách hàng",
        amount: "Còn phải thu",
        unresolved: "Chưa xác định PDV",
      },
      confirmMessage:
        "Tạo phiếu thu chi và gắn sao kê, hóa đơn theo {{count}} dòng đã chọn ({{changes}} thay đổi). Phiếu thu giảm công nợ phiếu dịch vụ ngay.",
      sheets: { RECON: "Đối chiếu", INVOICE: "Hóa đơn" },
      cells: {
        caseCode: "Mã PDV",
        voucherCode: "Mã phiếu",
        type: "Loại",
        date: "Ngày",
        payer: "Bên trả",
        partner: "Đối tượng",
        amount: "Số tiền",
        method: "Phương thức",
        managementCode: "Mã dòng tiền",
        content: "Nội dung",
        status: "Trạng thái phiếu",
        note: "Ghi chú",
        invoice: "Hóa đơn",
        direction: "Chiều",
        serialNo: "Ký hiệu",
        invoiceNo: "Số HĐ",
        sellerTaxCode: "MST người bán",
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
      hint: 'Reconcile sheet: the first columns (amber, "FILL IN") are where accounting enters vouchers; the columns after them ("VIEW ONLY") show the service case like the garage report\'s period detail and are not read. Each case has a bold row, its existing vouchers and 1 blank row under the case for a new voucher. To add more, insert a row right under the case and fill the case code. Use the 1/2 buttons on the left margin to collapse or expand voucher rows. Invoices sheet: invoices to link to a case. Cells marked (*) are required and the VD row is an example. Upload it back when done.',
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
    review: {
      summary: { groups: "Cases" },
      group: {
        code: "Case code",
        title: "Plate",
        subtitle: "Customer",
        amount: "Outstanding",
        unresolved: "Unknown case",
      },
      confirmMessage:
        "Create vouchers and link statements and invoices for the {{count}} selected rows ({{changes}} changes). Receipts reduce the case debt right away.",
      sheets: { RECON: "Reconcile", INVOICE: "Invoices" },
      cells: {
        caseCode: "Case code",
        voucherCode: "Voucher",
        type: "Type",
        date: "Date",
        payer: "Payer",
        partner: "Party",
        amount: "Amount",
        method: "Method",
        managementCode: "Cashflow code",
        content: "Content",
        status: "Voucher status",
        note: "Note",
        invoice: "Invoice",
        direction: "Direction",
        serialNo: "Serial",
        invoiceNo: "Invoice no.",
        sellerTaxCode: "Seller tax code",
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
