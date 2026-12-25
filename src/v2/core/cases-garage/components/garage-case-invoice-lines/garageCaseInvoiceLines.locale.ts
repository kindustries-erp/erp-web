import {
  registerV2ModuleLocale,
  type V2ModuleLocale,
} from "@/v2/shared/locales/moduleRegistry";

/** Chữ của chế độ "Xuất hóa đơn theo hạng mục riêng" (`v2.garageCaseInvoiceLines.*`). */
export const garageCaseInvoiceLinesLocale: V2ModuleLocale = {
  vi: {
    title: "Dịch vụ xuất hóa đơn",
    actualTitle: "Dịch vụ thực làm",
    toggle: "Xuất hóa đơn theo hạng mục riêng",
    toggleHint:
      "Bật khi hạng mục trên hóa đơn khác dịch vụ thực làm. Tổng hóa đơn có thuế phải bằng tổng phiếu; tiền phiếu và công nợ vẫn theo dịch vụ thực làm.",
    disableTitle: "Tắt xuất hóa đơn theo hạng mục riêng?",
    disableMessage:
      "Phiếu đang có {{count}} dòng dịch vụ xuất hóa đơn. Tắt chế độ thì các dòng này được giữ nguyên nhưng không dùng khi in, xuất và hoàn thành phiếu. Chỉ áp dụng khi bấm Lưu.",
    disableConfirm: "Tắt chế độ",
    copyFromActual: "Sao chép từ dịch vụ thực làm",
    pickFromInvoiceStock: "Chọn từ kho hóa đơn",
    stockPick: {
      title: "Chọn món từ kho hóa đơn",
      description:
        "Các món còn tồn theo hóa đơn mua vào. Chọn món để thêm vào dòng xuất hóa đơn; hàng xuất kho thật vẫn theo dịch vụ thực làm.",
      search: "Tìm theo mã hoặc tên",
      loading: "Đang tải kho hóa đơn",
      empty: "Kho hóa đơn không còn món nào để xuất",
      onHand: "còn",
      cost: "giá mua",
      pick: "Chọn",
    },
    copyTitle: "Ghi đè dịch vụ xuất hóa đơn?",
    copyMessage:
      "Bảng đang có dòng. Sao chép sẽ thay toàn bộ bằng dịch vụ thực làm; chỉ lưu khi bấm Lưu.",
    copyConfirm: "Ghi đè",
    removeTitle: "Xóa dòng hóa đơn?",
    removeMessage:
      "Xóa dòng {{index}} khỏi bảng dịch vụ xuất hóa đơn? Thay đổi chỉ lưu khi bấm Lưu.",
    removeConfirm: "Xóa dòng",
    invoiceTotal: "Tổng hóa đơn",
    caseTotal: "Tổng phiếu",
    difference: "Chênh lệch",
    matched: "Khớp tổng phiếu",
    mismatched: "Lệch tổng phiếu",
    save: "Lưu dịch vụ hóa đơn",
    reset: "Hoàn tác",
    saveBlocked: "Tổng hóa đơn phải bằng tổng phiếu mới lưu được",
    invalidLines: "Có dòng chưa hợp lệ",
    invalidLine:
      "Cần tên hoặc diễn giải; số không âm; thuế suất tối đa 100%; chiết khấu không vượt thành tiền",
    empty: "Chưa có dịch vụ xuất hóa đơn",
    loading: "Đang tải dịch vụ xuất hóa đơn",
    warningBadge: "Hóa đơn lệch tổng",
    warningBadgeEmpty: "Chưa có dịch vụ xuất hóa đơn",
    toast: {
      saved: "Đã lưu dịch vụ xuất hóa đơn",
      saveFailed: "Không lưu được dịch vụ xuất hóa đơn",
      enabled: "Đã bật xuất hóa đơn theo hạng mục riêng",
      disabled: "Đã tắt xuất hóa đơn theo hạng mục riêng",
      toggleFailed: "Không đổi được chế độ xuất hóa đơn",
      loadFailed: "Không tải được dịch vụ xuất hóa đơn",
      copied: "Đã sao chép từ dịch vụ thực làm, kiểm tra rồi bấm Lưu",
      copyFailed: "Không sao chép được dịch vụ thực làm",
      copyEmpty: "Phiếu chưa có dịch vụ thực làm đã lưu để sao chép",
    },
    lineSet: {
      title: "Chọn loại dịch vụ",
      messagePrint:
        "Phiếu đang xuất hóa đơn theo hạng mục riêng. Chọn bộ dịch vụ để in báo giá.",
      messageExcel:
        "Phiếu đang xuất hóa đơn theo hạng mục riêng. Chọn bộ dịch vụ để xuất Excel báo giá.",
      actual: "Dịch vụ thực làm",
      invoice: "Dịch vụ xuất hóa đơn",
      loadFailed: "Không tải được dịch vụ xuất hóa đơn để in",
      empty: "Phiếu chưa có dịch vụ xuất hóa đơn",
      mismatched: "Tổng dịch vụ xuất hóa đơn đang lệch tổng phiếu",
    },
  },
  en: {
    title: "Invoice services",
    actualTitle: "Actual services",
    toggle: "Invoice with separate line items",
    toggleHint:
      "Turn on when invoice line items differ from the actual services. The invoice total with tax must equal the case total; case amounts and debts still follow actual services.",
    disableTitle: "Turn off separate invoice line items?",
    disableMessage:
      "This case has {{count}} invoice service lines. Turning off keeps them but they are not used for printing, export and completion. Applied only when you press Save.",
    disableConfirm: "Turn off",
    copyFromActual: "Copy from actual services",
    pickFromInvoiceStock: "Pick from invoice stock",
    stockPick: {
      title: "Pick an item from invoice stock",
      description:
        "Items still on hand by purchase invoices. Pick one to add an invoice line; physical stock still follows the actual services.",
      search: "Search by code or name",
      loading: "Loading invoice stock",
      empty: "Invoice stock has nothing left to invoice",
      onHand: "left",
      cost: "cost",
      pick: "Pick",
    },
    copyTitle: "Overwrite invoice services?",
    copyMessage:
      "The table already has lines. Copying replaces them all with the actual services; nothing is saved until you press Save.",
    copyConfirm: "Overwrite",
    removeTitle: "Remove invoice line?",
    removeMessage:
      "Remove line {{index}} from the invoice services? Changes are saved only when you press Save.",
    removeConfirm: "Remove line",
    invoiceTotal: "Invoice total",
    caseTotal: "Case total",
    difference: "Difference",
    matched: "Matches case total",
    mismatched: "Differs from case total",
    save: "Save invoice services",
    reset: "Undo",
    saveBlocked: "The invoice total must equal the case total before saving",
    invalidLines: "Some lines are invalid",
    invalidLine:
      "Needs a name or description; no negatives; tax rate up to 100%; discount up to the amount",
    empty: "No invoice services yet",
    loading: "Loading invoice services",
    warningBadge: "Invoice total mismatch",
    warningBadgeEmpty: "No invoice services",
    toast: {
      saved: "Invoice services saved",
      saveFailed: "Could not save invoice services",
      enabled: "Separate invoice line items turned on",
      disabled: "Separate invoice line items turned off",
      toggleFailed: "Could not change the invoice mode",
      loadFailed: "Could not load invoice services",
      copied: "Copied from actual services, review then press Save",
      copyFailed: "Could not copy actual services",
      copyEmpty: "This case has no saved actual services to copy",
    },
    lineSet: {
      title: "Choose service set",
      messagePrint:
        "This case invoices with separate line items. Choose which services to print on the quote.",
      messageExcel:
        "This case invoices with separate line items. Choose which services to export to the Excel quote.",
      actual: "Actual services",
      invoice: "Invoice services",
      loadFailed: "Could not load invoice services to print",
      empty: "This case has no invoice services yet",
      mismatched: "The invoice services total differs from the case total",
    },
  },
};

registerV2ModuleLocale("garageCaseInvoiceLines", garageCaseInvoiceLinesLocale);
