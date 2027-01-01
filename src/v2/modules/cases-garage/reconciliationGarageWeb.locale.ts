import { registerV2ModuleLocale } from "@/v2/shared/locales";
import { reconciliationGarageLocale } from "./reconciliationGarage.locale";

const { vi, en } = reconciliationGarageLocale;

/** Chữ của trang đối soát web: dùng lại chữ đối soát bằng file, thay chỗ nói về file. */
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
      close: "Đóng",
      loading: "Đang lấy số liệu đối soát...",
      loadError: "Không mở được trang đối soát",
      retry: "Thử lại",
      noScope: "Chưa chọn kỳ đối soát",
      noScopeHint: "Mở từ nút Đối soát trên web ở trang Phiếu dịch vụ garage.",
      snapshotAt: "Số liệu lúc {{time}}",
      verdictFilter: "Lọc theo kết luận",
      verdicts: { all: "Mọi kết luận", open: "Chưa khớp", matched: "Khớp" },
      addRow: "Thêm hàng",
      removeRow: "Bỏ hàng này",
      removeConfirm: "Bỏ hàng vừa thêm và các ô đã điền trong hàng?",
      refresh: "Làm mới số liệu",
      refreshed: "Đã lấy số liệu mới, các ô đã điền vẫn giữ",
      refreshError: "Không lấy được số liệu mới",
      check: "Kiểm tra ({{count}})",
      checkError: "Không kiểm tra được",
      saving: "Đang lưu nháp",
      saved: "Đã lưu nháp {{time}}",
      saveError: "Chưa lưu được nháp",
      saveRetry: "Lưu lại",
      saveFirst: "Chưa lưu được nháp nên chưa làm tiếp được",
      conflict:
        "Nháp này vừa được sửa ở tab hoặc máy khác nên trang ngừng lưu. Tải bản mới nhất sẽ bỏ các ô vừa điền ở tab này.",
      conflictReload: "Tải bản mới nhất",
      moved:
        "{{count}} hàng đã điền chuyển xuống cuối bảng vì khoản cũ đã có chứng từ. Xem lại trước khi ghi.",
      cellsSkipped: "Bỏ qua {{count}} ô: ô chỉ xem hoặc sai kiểu",
      mobileHint: "Điện thoại chỉ xem và lọc. Mở trên máy tính để điền.",
      readOnly: "Tài khoản này chỉ được xem, không điền được.",
      empty: "Không có hàng nào khớp bộ lọc",
      choose: "Chọn",
      uploadColumn: "Khi ghi",
      findDocument: "Tìm mã, tên, số tiền",
      noDocument: "Không có chứng từ còn tiền phù hợp",
      sameParty: "Cùng đối tượng",
      otherParty: "Khác",
      documentLeft: "Còn lại {{left}} · {{date}}",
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
      memoPlaceholder: "Ghi chú…",
      queryChip: "Tìm kiếm",
      verdictChip: "Kết luận",
      total: "Tổng",
      downloadNote:
        "Sheet {{sheet}} đang hiện {{rows}} hàng và {{columns}} cột. File chỉ gồm phần đang hiện, kèm ô đã điền. File này để xem; muốn điền rồi nạp lại thì dùng 'Đối soát bằng file Excel'.",
      workbook: "Mở thành bảng tính",
      workbookTitle: "Mở thành Bảng tính cá nhân?",
      workbookMessage:
        "Hệ thống chép các hàng đang hiện (theo bộ lọc) và ô đã điền sang một bảng tính mới của riêng bạn. Đây là bản sao: sửa ở đó không đổi số liệu đối soát.",
      workbookConfirm: "Tạo bảng tính",
      workbookOpened: "Đã tạo bảng tính và mở ở tab mới",
      workbookBlocked:
        "Đã tạo bảng tính. Trình duyệt chặn tab mới, mở ở Bảng tính cá nhân, Tệp, Danh sách đã lưu.",
      workbookError: "Không tạo được bảng tính",
      workbookTooLong:
        "Sheet {{sheets}} dài hơn 5.000 dòng. Lọc bớt hoặc chọn kỳ ngắn hơn rồi thử lại.",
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
      close: "Close",
      loading: "Loading reconciliation data...",
      loadError: "Could not open the reconciliation page",
      retry: "Try again",
      noScope: "No reconciliation period selected",
      noScopeHint:
        'Open it with "Reconcile on the web" on the garage service case page.',
      snapshotAt: "Data as of {{time}}",
      verdictFilter: "Filter by conclusion",
      verdicts: {
        all: "All conclusions",
        open: "Unmatched",
        matched: "Matched",
      },
      addRow: "Add row",
      removeRow: "Remove this row",
      removeConfirm: "Remove the added row and everything filled in it?",
      refresh: "Refresh data",
      refreshed: "Data refreshed; your filled cells are kept",
      refreshError: "Could not refresh the data",
      check: "Check ({{count}})",
      checkError: "Could not check the draft",
      saving: "Saving draft",
      saved: "Draft saved {{time}}",
      saveError: "Draft not saved",
      saveRetry: "Save again",
      saveFirst: "The draft is not saved yet, so this cannot continue",
      conflict:
        "This draft was just edited in another tab or device, so saving has stopped. Loading the latest version discards the cells you just filled in this tab.",
      conflictReload: "Load latest version",
      moved:
        "{{count}} filled rows moved to the end because their old item already has a document. Review them before saving.",
      cellsSkipped: "{{count}} cells skipped: read-only or wrong type",
      mobileHint: "View and filter only on phones. Use a computer to fill in.",
      readOnly: "This account can view but not fill in.",
      empty: "No rows match the filters",
      choose: "Choose",
      uploadColumn: "On save",
      findDocument: "Search code, name, amount",
      noDocument: "No matching document with an amount left",
      sameParty: "Same party",
      otherParty: "Others",
      documentLeft: "{{left}} left · {{date}}",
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
      memoPlaceholder: "Note…",
      queryChip: "Search",
      verdictChip: "Conclusion",
      total: "Total",
      downloadNote:
        "Sheet {{sheet}} shows {{rows}} rows and {{columns}} columns. The file has only what is shown, with your filled cells. It is for viewing; to fill and upload again, use 'Reconcile with an Excel file'.",
      workbook: "Open as spreadsheet",
      workbookTitle: "Open as a personal spreadsheet?",
      workbookMessage:
        "The rows shown (with current filters) and your filled cells are copied to a new spreadsheet only you can see. It is a copy: editing it does not change the reconciliation data.",
      workbookConfirm: "Create spreadsheet",
      workbookOpened: "Spreadsheet created and opened in a new tab",
      workbookBlocked:
        "Spreadsheet created. The browser blocked the new tab; open it from Personal spreadsheets, File, Saved list.",
      workbookError: "Could not create the spreadsheet",
      workbookTooLong:
        "Sheet {{sheets}} has more than 5,000 rows. Filter it or choose a shorter period and try again.",
    },
  },
};

registerV2ModuleLocale(
  "reconciliationGarageWeb",
  reconciliationGarageWebLocale,
);
