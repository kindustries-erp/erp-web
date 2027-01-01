import {
  registerV2ModuleLocale,
  type V2ModuleLocale,
} from "@/v2/shared/locales";

/** Chữ riêng của trang phiếu dịch vụ garage V2 (`v2.garageCasesPage.*`). */
export const garageCasesPageLocale: V2ModuleLocale = {
  vi: {
    title: "Hoạt động garage",
    source: {
      label: "Nguồn phiếu",
      regular: "Garage",
      oj: "OJ",
    },
    tabs: {
      overview: "Tổng quan",
      cases: "Phiếu dịch vụ",
      oj: "Phiếu dịch vụ OJ",
      workshop: "Tiến độ xưởng",
      stats: {
        vehiclesSuffix: "xe",
        casesSuffix: "phiếu",
        monthVehicles: "Xe trong tháng này",
        monthRevenue: "Doanh thu tháng này",
        monthOutstanding: "Còn phải thu tháng này",
        inProgressAmount: "Giá trị phiếu đang làm trong tháng",
        monthGroup: "Trong tháng này",
        receptionsScope: "Xe đang chờ lập phiếu dịch vụ",
        casesScope: "Phiếu trong tháng này, gồm cả phiếu hủy",
        workshopScope: "Xe chưa xong trên bảng xưởng, gồm xe chờ tiếp nhận",
      },
    },
    empty: "Không có phiếu dịch vụ nào",
    search: {
      placeholder:
        "Tìm số chứng từ, biển số, số khung, khách hàng, SĐT, số tiền…",
    },
    stockIssue: { title: "Phiếu xuất kho", open: "Mở phiếu xuất kho" },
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
      invoiceWarning: {
        title: "Phiếu đã có hóa đơn",
        message:
          "Lưu phiếu sẽ đổi số tiền khách trả vì Nội bộ thanh toán, có thể lệch với hóa đơn đã gắn. Hóa đơn không tự sửa theo.",
        confirm: "Vẫn lưu",
        cancel: "Xem lại",
      },
    },
    workflowGuide: "Sơ đồ quy trình",
    actions: {
      more: "Thao tác",
      groupLookup: "Tra cứu",
      groupOperate: "Thao tác",
    },
    bulkVoucher: {
      group: "Thu chi",
      receipt: "Tạo phiếu thu ({{count}} phiếu)",
      payment: "Tạo phiếu chi ({{count}} phiếu)",
      needSelection: "Chọn ít nhất một phiếu dịch vụ",
      noPermission: "Bạn không có quyền tạo phiếu thu chi",
      skipped: "Bỏ qua phiếu đã hết nợ: {{codes}}",
      none: "Các phiếu đã chọn đều đã hết nợ",
    },
    create: {
      title: "Phiếu dịch vụ mới",
      hint: "Nhập biển số, khách hàng và hạng mục rồi bấm Lưu",
      fromReception: "Từ phiếu tiếp nhận {{no}}",
      add: "Thêm phiếu dịch vụ",
      save: "Lưu",
      cancel: "Hủy",
      created: "Đã tạo phiếu dịch vụ {{code}}",
      promoted: "Đã chuyển phiếu {{code}} từ Tiếp nhận sang Báo giá",
      failed: "Không tạo được phiếu dịch vụ",
      draftFailed: "Không lấy được dữ liệu phiếu tiếp nhận",
      fromClone: "Nhân bản từ phiếu {{code}}",
      cloneFailed: "Không tải được phiếu dịch vụ cần nhân bản",
      previousFailed: "Không tải được phiếu cũ",
    },
    toast: {
      statusChanged: "Đã chuyển phiếu sang {{status}}",
      statusFailed: "Không đổi được trạng thái phiếu",
      configSaved: "Đã lưu cấu hình phiếu",
      configFailed: "Không lưu được cấu hình phiếu",
      entrySaved: "Đã lưu phiếu",
      entryInvalid: "Kiểm tra lại các ô báo đỏ trước khi lưu",
      entryFailedHeader: "Không lưu được thông tin đầu phiếu",
      entryFailedLines:
        "Không lưu hết được dòng hạng mục; đã tải lại bảng theo dữ liệu đã lưu",
      entryFailedQuote:
        "Đã lưu hạng mục nhưng không lưu được thông tin báo giá",
      entryFailedConfig: "Đã lưu phiếu nhưng không lưu được cấu hình ERP",
      reverted: "Đã về giá trị KGara",
      revertFailed: "Không về được giá trị KGara",
      loadFailed: "Không tải được danh sách phiếu",
      costMissing:
        "Còn {{count}} hạng mục chưa có giá vốn. Cần người có quyền sửa phiếu nhập trước khi in.",
      printReloadFailed:
        "Đã lưu phiếu nhưng chưa tải lại được số mới, bấm in lại",
      caseSynced: "Đã đồng bộ phiếu từ KGara",
      caseSyncFailed: "Không đồng bộ được phiếu từ KGara",
    },
  },
  en: {
    title: "Garage activities",
    source: {
      label: "Case source",
      regular: "Garage",
      oj: "OJ",
    },
    tabs: {
      overview: "Overview",
      cases: "Service cases",
      oj: "OJ service orders",
      workshop: "Workshop progress",
      stats: {
        vehiclesSuffix: "vehicles",
        casesSuffix: "cases",
        monthVehicles: "Vehicles this month",
        monthRevenue: "Revenue this month",
        monthOutstanding: "Outstanding this month",
        inProgressAmount: "Value of this month's cases in progress",
        monthGroup: "This month",
        receptionsScope: "Vehicles waiting for a service case",
        casesScope: "Cases this month, including cancelled",
        workshopScope:
          "Unfinished vehicles on the workshop board, including pending receptions",
      },
    },
    empty: "No service cases",
    search: {
      placeholder: "Search case no., plate, VIN, customer, phone, amount…",
    },
    stockIssue: { title: "Stock issue", open: "Open stock issue" },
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
      invoiceWarning: {
        title: "This case already has an invoice",
        message:
          "Saving changes the customer amount because of the internal payment, so it may no longer match the linked invoice. The invoice is not updated.",
        confirm: "Save anyway",
        cancel: "Go back",
      },
    },
    workflowGuide: "Workflow guide",
    actions: {
      more: "Actions",
      groupLookup: "Lookup",
      groupOperate: "Actions",
    },
    bulkVoucher: {
      group: "Cash",
      receipt: "Create receipt ({{count}} cases)",
      payment: "Create payment ({{count}} cases)",
      needSelection: "Select at least one service case",
      noPermission: "You are not allowed to create cash vouchers",
      skipped: "Skipped fully settled cases: {{codes}}",
      none: "All selected cases are fully settled",
    },
    create: {
      title: "New service case",
      hint: "Enter the plate, customer and lines, then Save",
      fromReception: "From reception {{no}}",
      add: "Add service case",
      save: "Save",
      cancel: "Cancel",
      created: "Service case {{code}} created",
      promoted: "Moved case {{code}} from Intake to Quoted",
      failed: "Could not create the service case",
      draftFailed: "Could not load the reception data",
      fromClone: "Duplicated from case {{code}}",
      cloneFailed: "Could not load the case to duplicate",
      previousFailed: "Could not load the previous case",
    },
    toast: {
      statusChanged: "Case moved to {{status}}",
      statusFailed: "Could not change the case status",
      configSaved: "Case settings saved",
      configFailed: "Could not save case settings",
      entrySaved: "Case saved",
      entryInvalid: "Fix the highlighted fields before saving",
      entryFailedHeader: "Could not save the case header",
      entryFailedLines:
        "Not every line was saved; the table was reloaded from saved data",
      entryFailedQuote: "Lines saved, but quotation details could not be saved",
      entryFailedConfig: "Case saved, but ERP settings could not be saved",
      reverted: "Restored KGara values",
      revertFailed: "Could not restore KGara values",
      loadFailed: "Could not load service cases",
      costMissing:
        "{{count}} lines have no cost yet. Someone who can edit the case must enter them before printing.",
      printReloadFailed:
        "Case saved, but the new figures could not be loaded. Print again",
      caseSynced: "Case synced from KGara",
      caseSyncFailed: "Could not sync the case from KGara",
    },
  },
};

registerV2ModuleLocale("garageCasesPage", garageCasesPageLocale);
