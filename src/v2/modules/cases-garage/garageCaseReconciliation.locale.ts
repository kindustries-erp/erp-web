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
      hint: "File liệt kê phiếu dịch vụ và phiếu thu chi đang có. Điền thêm khoản thu, chi vào các dòng trống rồi tải lên lại.",
    },
    preview: {
      empty: "File không có khoản thu chi mới nào so với hệ thống",
      apply: "Tạo {{count}} phiếu",
      confirmTitle: "Tạo phiếu thu chi từ file đối chiếu",
      confirmMessage:
        "Tạo {{count}} phiếu thu chi theo file. Phiếu thu sẽ giảm công nợ của phiếu dịch vụ ngay.",
      conflictWarning:
        "Trong đó {{count}} phiếu dịch vụ đã có thay đổi thu chi sau khi tải file, có thể tạo trùng.",
      applied: "Đã tạo {{count}} phiếu thu chi",
    },
    change: {
      voucher: "Mã PDV",
      target: "Phiếu / cột",
      fields: {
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
      message: "Hủy {{count}} phiếu thu chi đã tạo từ lô này.",
      skipped:
        "{{count}} phiếu đã bị sửa sau đó, giữ nguyên để xử lý tay: {{codes}}",
      nothing: "Mọi phiếu đã bị sửa hoặc hủy, không còn gì để hoàn tác.",
    },
  },
  en: {
    button: "Reconcile payments",
    title: "Reconcile service case payments",
    titleCase: "Reconcile payments of {{code}}",
    export: {
      range: "Service case period",
      hint: "The file lists the service cases with their current vouchers. Add receipts and payments on the blank rows, then upload it back.",
    },
    preview: {
      empty: "The file has no new receipts or payments",
      apply: "Create {{count}} vouchers",
      confirmTitle: "Create vouchers from the reconciliation file",
      confirmMessage:
        "Create {{count}} vouchers from the file. Receipts reduce the service case debt right away.",
      conflictWarning:
        "{{count}} service cases changed after the file was downloaded; vouchers may be duplicated.",
      applied: "Created {{count}} vouchers",
    },
    change: {
      voucher: "Case code",
      target: "Voucher / column",
      fields: {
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
      message: "Cancel {{count}} vouchers created by this batch.",
      skipped:
        "{{count}} vouchers were edited later and are kept for manual handling: {{codes}}",
      nothing: "Every voucher was edited or cancelled, nothing to revert.",
    },
  },
};

registerV2ModuleLocale(
  "garageCaseReconciliation",
  garageCaseReconciliationLocale,
);
