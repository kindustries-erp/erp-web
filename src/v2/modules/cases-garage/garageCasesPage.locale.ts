import {
  registerV2ModuleLocale,
  type V2ModuleLocale,
} from "@/v2/shared/locales";

/** Chữ riêng của trang phiếu dịch vụ garage V2 (`v2.garageCasesPage.*`). */
export const garageCasesPageLocale: V2ModuleLocale = {
  vi: {
    title: "Hoạt động garage",
    tabs: { overview: "Tổng quan", cases: "Phiếu dịch vụ" },
    empty: "Không có phiếu dịch vụ nào",
    drawer: {
      loadFailed: "Không tải được phiếu dịch vụ",
      graphFailed: "Không tải được sơ đồ chứng từ liên kết",
      linkInvoice: {
        linked: "Đã gắn hóa đơn {{invoiceNo}}",
        skipped: "Hóa đơn {{invoiceNo}} đã gắn với phiếu từ trước",
        unlinked: "Đã gỡ hóa đơn khỏi phiếu",
        failed: "Không gắn hoặc gỡ được hóa đơn",
        onlyInvoice:
          "Ở phiếu dịch vụ chỉ gắn được hóa đơn. Khoản thu chi tạo bằng phiếu thu chi ở tab Tài chính.",
        unsupported: "Chưa hỗ trợ gắn loại chứng từ này vào phiếu dịch vụ",
      },
      customerFailed: "Không tải được phiếu và công nợ của khách",
      discard: {
        title: "Bỏ thay đổi chưa lưu?",
        message:
          "Phiếu đang mở còn thay đổi chưa lưu. Mở phiếu khác sẽ bỏ các thay đổi này.",
        confirm: "Bỏ thay đổi",
        cancel: "Tiếp tục sửa",
      },
    },
    workflowGuide: "Sơ đồ quy trình",
    toast: {
      configSaved: "Đã lưu cấu hình phiếu",
      configFailed: "Không lưu được cấu hình phiếu",
      entrySaved: "Đã lưu phiếu",
      entryInvalid: "Kiểm tra lại các ô báo đỏ trước khi lưu",
      entryFailedHeader: "Không lưu được thông tin đầu phiếu",
      entryFailedLines:
        "Không lưu hết được dòng hạng mục; đã tải lại bảng theo dữ liệu đã lưu",
      entryFailedConfig: "Đã lưu phiếu nhưng không lưu được cấu hình ERP",
      reverted: "Đã về giá trị KGara",
      revertFailed: "Không về được giá trị KGara",
      loadFailed: "Không tải được danh sách phiếu",
      caseSynced: "Đã đồng bộ phiếu từ KGara",
      caseSyncFailed: "Không đồng bộ được phiếu từ KGara",
    },
  },
  en: {
    title: "Garage activities",
    tabs: { overview: "Overview", cases: "Service cases" },
    empty: "No service cases",
    drawer: {
      loadFailed: "Could not load the service case",
      graphFailed: "Could not load the linked documents graph",
      linkInvoice: {
        linked: "Invoice {{invoiceNo}} linked",
        skipped: "Invoice {{invoiceNo}} was already linked to this case",
        unlinked: "Invoice removed from the case",
        failed: "Could not link or remove the invoice",
        onlyInvoice:
          "Only invoices can be linked here. Create receipts and payments with a cash voucher on the Financials tab.",
        unsupported:
          "Linking this document type to a case is not supported yet",
      },
      customerFailed: "Could not load the customer's cases and debt",
      discard: {
        title: "Discard unsaved changes?",
        message:
          "This case has unsaved changes. Opening another case discards them.",
        confirm: "Discard changes",
        cancel: "Keep editing",
      },
    },
    workflowGuide: "Workflow guide",
    toast: {
      configSaved: "Case settings saved",
      configFailed: "Could not save case settings",
      entrySaved: "Case saved",
      entryInvalid: "Fix the highlighted fields before saving",
      entryFailedHeader: "Could not save the case header",
      entryFailedLines:
        "Not every line was saved; the table was reloaded from saved data",
      entryFailedConfig: "Case saved, but ERP settings could not be saved",
      reverted: "Restored KGara values",
      revertFailed: "Could not restore KGara values",
      loadFailed: "Could not load service cases",
      caseSynced: "Case synced from KGara",
      caseSyncFailed: "Could not sync the case from KGara",
    },
  },
};

registerV2ModuleLocale("garageCasesPage", garageCasesPageLocale);
