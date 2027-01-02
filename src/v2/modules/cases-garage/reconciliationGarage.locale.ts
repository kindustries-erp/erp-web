import { registerV2ModuleLocale } from "@/v2/shared/locales";

/**
 * Chữ riêng của đối chiếu thu chi PDV. Key nào có ở đây thay chữ chung `v2.reconciliation.*`
 * (port đặt `textScope = "v2.reconciliationGarage"`).
 */
export const reconciliationGarageLocale = {
  vi: {
    button: "Đối soát thu chi & hóa đơn",
    title: "Đối soát phiếu dịch vụ",
    drawer: {
      caseTitle: "Phiếu {{code}}",
      manyCases: "{{count}} phiếu",
    },
    history: {
      empty: "Chưa có lần đối soát nào",
      loadError: "Không tải được lịch sử đối soát",
      discardTitle: "Bỏ lô đối soát chưa áp dụng",
    },
    preview: {
      empty: "Không có thay đổi nào so với hệ thống",
      apply: "Áp dụng {{count}} dòng",
      confirmTitle: "Ghi đối soát",
      confirmMessage:
        "Tạo phiếu thu chi; gắn, đổi hoặc gỡ sao kê, hóa đơn theo {{count}} dòng đã chọn. Phiếu thu sẽ giảm công nợ của phiếu dịch vụ ngay.",
      conflictWarning:
        "Trong đó {{count}} phiếu dịch vụ đã có thay đổi thu chi sau khi lấy số liệu, có thể tạo trùng.",
      applied: "Đã áp dụng {{count}} thay đổi",
    },
    change: {
      voucher: "Mã PDV",
      target: "Phiếu / chứng từ / cột",
      kinds: {
        LINK_ADD: "Gắn chứng từ",
        LINK_CHANGE: "Đổi chứng từ",
        LINK_REMOVE: "Gỡ chứng từ",
      },
      targets: {
        MANAGEMENT: "Sao kê",
        INVOICE: "Hóa đơn",
      },
      fields: {
        voucher: "Phiếu thu chi",
        invoice: "Hóa đơn",
        voucherCode: "Mã thu chi",
        debtAmount: "Phải thu / phải trả",
        type: "Loại",
        date: "Ngày",
        payer: "Bên trả",
        partner: "Đối tượng",
        amount: "Số tiền",
        method: "Phương thức",
        managementCode: "Mã sao kê",
        content: "Nội dung",
        status: "Trạng thái",
        note: "Ghi chú",
      },
    },
    review: {
      title: "Xem trước khi ghi",
      confirmTitle: "Ghi đối soát",
      summary: { groups: "PDV", link: "Gắn, đổi, gỡ" },
      group: {
        code: "Mã PDV",
        title: "Biển số",
        subtitle: "Khách hàng",
        amount: "Còn phải thu",
        unresolved: "Chưa xác định PDV",
      },
      confirmMessage:
        "Tạo phiếu thu chi; gắn, đổi hoặc gỡ sao kê, hóa đơn theo {{count}} dòng đã chọn ({{changes}} thay đổi). Phiếu thu giảm công nợ phiếu dịch vụ ngay.",
      sheets: { WORK: "Đối soát", RECON: "Đối chiếu", INVOICE: "Hóa đơn" },
      cells: {
        caseCode: "Mã PDV",
        category: "Hạng mục",
        debtAmount: "Phải thu / phải trả",
        voucherCode: "Mã thu chi",
        type: "Loại",
        date: "Ngày",
        payer: "Bên trả",
        partner: "Đối tượng",
        amount: "Số tiền",
        method: "Phương thức",
        managementCode: "Mã sao kê",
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
      title: "Hoàn tác lô đối soát",
      message:
        "Hủy phiếu thu chi, gỡ sao kê và hóa đơn đã gắn từ lô này, gắn lại chứng từ lô này đã đổi hoặc gỡ ({{count}} thay đổi).",
      skipped:
        "{{count}} dòng đã bị sửa hoặc gỡ sau đó, giữ nguyên để xử lý tay: {{codes}}",
      nothing:
        "Mọi phiếu và liên kết đã bị sửa, hủy hoặc gỡ; không còn gì để hoàn tác.",
    },
  },
  en: {
    button: "Reconcile payments & invoices",
    title: "Reconcile service cases",
    drawer: {
      caseTitle: "Case {{code}}",
      manyCases: "{{count}} cases",
    },
    history: {
      empty: "No reconciliation yet",
      loadError: "Could not load reconciliation history",
      discardTitle: "Discard unapplied reconciliation batch",
    },
    preview: {
      empty: "Nothing changes compared with the system",
      apply: "Apply {{count}} rows",
      confirmTitle: "Save reconciliation",
      confirmMessage:
        "Create vouchers; link, change or unlink statements and invoices for the {{count}} selected rows. Receipts reduce the service case debt right away.",
      conflictWarning:
        "{{count}} service cases changed after the data was loaded; vouchers may be duplicated.",
      applied: "Applied {{count}} changes",
    },
    change: {
      voucher: "Case code",
      target: "Voucher / document / column",
      kinds: {
        LINK_ADD: "Link document",
        LINK_CHANGE: "Change document",
        LINK_REMOVE: "Unlink document",
      },
      targets: {
        MANAGEMENT: "Statement",
        INVOICE: "Invoice",
      },
      fields: {
        voucher: "Cash voucher",
        invoice: "Invoice",
        voucherCode: "Voucher",
        debtAmount: "Receivable / payable",
        type: "Type",
        date: "Date",
        payer: "Payer",
        partner: "Party",
        amount: "Amount",
        method: "Method",
        managementCode: "Statement code",
        content: "Content",
        status: "Status",
        note: "Note",
      },
    },
    review: {
      title: "Review before saving",
      confirmTitle: "Save reconciliation",
      summary: { groups: "Cases", link: "Link, change, unlink" },
      group: {
        code: "Case code",
        title: "Plate",
        subtitle: "Customer",
        amount: "Outstanding",
        unresolved: "Unknown case",
      },
      confirmMessage:
        "Create vouchers; link, change or unlink statements and invoices for the {{count}} selected rows ({{changes}} changes). Receipts reduce the case debt right away.",
      sheets: {
        WORK: "Reconciliation",
        RECON: "Reconcile (old)",
        INVOICE: "Invoices (old)",
      },
      cells: {
        caseCode: "Case code",
        category: "Item",
        debtAmount: "Receivable / payable",
        voucherCode: "Voucher",
        type: "Type",
        date: "Date",
        payer: "Payer",
        partner: "Party",
        amount: "Amount",
        method: "Method",
        managementCode: "Statement code",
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
        "Cancel the vouchers and unlink the statements and invoices this batch added ({{count}} changes).",
      skipped:
        "{{count}} rows were edited or unlinked later and are kept for manual handling: {{codes}}",
      nothing:
        "Every voucher and link was edited, cancelled or removed; nothing to revert.",
    },
  },
};

registerV2ModuleLocale("reconciliationGarage", reconciliationGarageLocale);
