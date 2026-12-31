import { registerV2ModuleLocale } from "@/v2/shared/locales";

/**
 * Chữ riêng của đối chiếu thu chi PDV. Key nào có ở đây thay chữ chung `v2.reconciliation.*`
 * (port đặt `textScope = "v2.reconciliationGarage"`).
 */
export const reconciliationGarageLocale = {
  vi: {
    tabs: { file: "Đối soát" },
    button: "Đối soát thu chi & hóa đơn",
    title: "Đối soát phiếu dịch vụ",
    titleCase: "Đối soát phiếu {{code}}",
    export: {
      done: "Đã tải file đối soát",
      error: "Không tải được file đối soát",
      range: "Kỳ phiếu dịch vụ",
      hint: "Sheet Đối soát là nơi làm việc: mỗi phiếu dịch vụ tách thành nhiều hàng theo hạng mục (Thu khách hàng, Thu bảo hiểm, Chi nhà cung cấp, Chi hoa hồng), mỗi hàng một mã thu chi, một mã sao kê, một mã hóa đơn. Chọn mã trong danh sách, số tiền và Kết luận tự tính theo các sheet Thu chi, HĐ đầu ra, HĐ đầu vào, Sao kê. Chưa có phiếu thu chi thì để trống Mã thu chi và điền Ngày, Số tiền, Phương thức; hệ thống tạo phiếu khi áp dụng. Chỉ điền ô nền vàng, ô nền xám là công thức. Hai sheet Đối chiếu và Hóa đơn ở cuối chỉ để tham khảo. Điền xong thì tải lên, xem trước rồi mới áp dụng.",
    },
    upload: {
      drop: "Kéo thả file đối soát vào đây hoặc bấm để chọn",
      reading: "Đang đọc file đối soát...",
      error: "Không đọc được file đối soát",
    },
    history: {
      empty: "Chưa có lần đối soát nào",
      loadError: "Không tải được lịch sử đối soát",
      discardTitle: "Bỏ lô đối soát chưa áp dụng",
    },
    preview: {
      empty: "File không có khoản thu chi hay chứng từ mới nào so với hệ thống",
      apply: "Áp dụng {{count}} dòng",
      confirmTitle: "Áp dụng file đối soát",
      confirmMessage:
        "Tạo phiếu thu chi và gắn sao kê, hóa đơn theo {{count}} dòng đã chọn. Phiếu thu sẽ giảm công nợ của phiếu dịch vụ ngay.",
      conflictWarning:
        "Trong đó {{count}} phiếu dịch vụ đã có thay đổi thu chi sau khi tải file, có thể tạo trùng.",
      applied: "Đã áp dụng {{count}} thay đổi",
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
      title: "Xem trước file đối soát",
      confirmTitle: "Áp dụng file đối soát",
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
        "Hủy phiếu thu chi và gỡ sao kê, hóa đơn đã gắn từ lô này ({{count}} thay đổi).",
      skipped:
        "{{count}} dòng đã bị sửa hoặc gỡ sau đó, giữ nguyên để xử lý tay: {{codes}}",
      nothing:
        "Mọi phiếu và liên kết đã bị sửa, hủy hoặc gỡ; không còn gì để hoàn tác.",
    },
  },
  en: {
    tabs: { file: "Reconcile" },
    button: "Reconcile payments & invoices",
    title: "Reconcile service cases",
    titleCase: "Reconcile service case {{code}}",
    export: {
      done: "Reconciliation file downloaded",
      error: "Could not download the reconciliation file",
      range: "Service case period",
      hint: 'Work in the "Đối soát" sheet: each service case is split into rows by item (customer receipt, insurance receipt, supplier payment, commission), with one voucher code, one statement code and one invoice code per row. Pick codes from the lists; amounts and the conclusion are calculated from the voucher, output invoice, input invoice and statement sheets. If a voucher does not exist yet, leave its code blank and fill in the date, amount and method; it is created when you apply. Fill in yellow cells only, grey cells are formulas. The last two sheets ("Đối chiếu", "Hóa đơn") are for reference. Upload the file, review it, then apply.',
    },
    upload: {
      drop: "Drop the reconciliation file here or click to choose",
      reading: "Reading the reconciliation file...",
      error: "Could not read the reconciliation file",
    },
    history: {
      empty: "No reconciliation yet",
      loadError: "Could not load reconciliation history",
      discardTitle: "Discard unapplied reconciliation batch",
    },
    preview: {
      empty: "The file has no new receipts, payments or documents",
      apply: "Apply {{count}} rows",
      confirmTitle: "Apply the reconciliation file",
      confirmMessage:
        "Create vouchers and link statements and invoices for the {{count}} selected rows. Receipts reduce the service case debt right away.",
      conflictWarning:
        "{{count}} service cases changed after the file was downloaded; vouchers may be duplicated.",
      applied: "Applied {{count}} changes",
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
      title: "Reconciliation file preview",
      confirmTitle: "Apply the reconciliation file",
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
