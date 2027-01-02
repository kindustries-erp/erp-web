const columns = {
  code: "Mã",
  verdict: "Kết luận",
  date: "Ngày",
  description: "Nội dung",
  moneyIn: "Tiền vào",
  moneyOut: "Tiền ra",
  invoice: "Hóa đơn",
  amount: "Số tiền cấn",
  left: "Còn lại",
  partner: "Đối tác",
  purpose: "Mục đích",
  branch: "Chi nhánh",
  note: "Ghi chú",
  memo: "Ghi chú riêng",
  account: "Tài khoản",
  classification: "Phân loại",
  kind: "Loại",
  party: "Đối tượng",
  total: "Tổng tiền",
  statement: "Dòng tiền",
  flowDescription: "Nội dung dòng tiền",
  elsewhere: "Đã cấn nơi khác",
  used: "Đã dùng",
  usedBy: "Đang dùng ở",
};

const sheets = {
  invoice: "Theo hóa đơn",
  out: "Hóa đơn ra",
  in: "Hóa đơn vào",
};

/** Cột này điền gì: hiện ở tên cột và bảng hướng dẫn. */
const hints = {
  invoice:
    "Chọn hóa đơn mà khoản tiền này trả cho. Nhiều hóa đơn thì bấm dấu + trong ô.",
  statement:
    "Chọn dòng tiền đã trả cho hóa đơn này. Nhiều dòng tiền thì bấm dấu + trong ô.",
  amount: "Tự điền khi chọn chứng từ. Sửa khi chỉ dùng một phần tiền.",
  partner: "Khách hàng, nhà cung cấp của khoản tiền.",
  purpose:
    "Khoản này là gì. Số phía trước là tài khoản kế toán. Phân loại tự ra theo mục đích.",
  branch: "Chi nhánh chịu khoản tiền này.",
  note: "Ghi chú của chứng từ ở hàng đó, mọi người đều thấy.",
  memo: "Ghi chú của riêng người đối soát, chỉ nằm trong nháp.",
};

export const financeReconciliationVi = {
  legend: { locked: "Phiếu garage giữ" },
  guide: {
    topics: {
      manyInvoices: {
        title: "Một khoản tiền trả nhiều hóa đơn",
        body: "Ở sheet theo dòng tiền, chọn hóa đơn thứ nhất, bấm + trong ô rồi chọn hóa đơn ở hàng mới. Ví dụ tiền về 10 triệu, hóa đơn 6 triệu và 7 triệu: hệ thống tự điền 6 và 4, hóa đơn sau còn 3.",
      },
      manyStatements: {
        title: "Một hóa đơn trả bằng nhiều khoản tiền",
        body: "Ở sheet Theo hóa đơn, làm tương tự ở ô Dòng tiền.",
      },
      full: {
        title: "Dấu + bị mờ",
        body: "Chứng từ đã dùng hết tiền. Giảm Số tiền cấn ở hàng đang có, lúc đó thêm được.",
      },
    },
  },
  button: "Đối soát với hóa đơn",
  openFrom: "Nguồn tiền",
  sources: { BANK: "Sao kê ngân hàng", CASH: "Sổ quỹ" },
  drawer: {
    sessionTitle: "{{source}} · {{period}}",
    filled: "{{count}} ô đã điền, lưu lúc {{time}}",
  },
  history: {
    empty: "Chưa có lần đối soát nào",
    loadError: "Không tải được lịch sử đối soát",
    discardTitle: "Bỏ lô đối soát chưa áp dụng",
    discardMessage:
      "Lô này chưa ghi gì vào hệ thống. Bỏ lô thì không áp dụng được nữa.",
  },
  revert: { title: "Hoàn tác lần đối soát" },
  preview: {
    title: "Xem trước khi ghi",
    empty: "Các ô đã điền không tạo thay đổi nào so với hệ thống",
    errors: "Ô chưa đúng ({{count}}), không được ghi",
    errorRow: "{{message}}",
    apply: "Ghi {{count}} thay đổi",
    confirmTitle: "Ghi vào hệ thống",
    confirmMessage:
      "Ghi {{count}} thay đổi vào hệ thống. Cấn trừ sẽ giảm công nợ hóa đơn thật.",
    conflictWarning:
      "Trong đó {{count}} mục đã bị sửa trên hệ thống sau khi lấy số liệu và sẽ bị ghi đè.",
    applied: "Đã ghi {{count}} thay đổi",
    applyError: "Không ghi được, nháp vẫn còn",
  },
  change: { before: "Lúc lấy số liệu", after: "Sẽ ghi" },
  page: {
    title: { BANK: "Đối soát sao kê", CASH: "Đối soát sổ quỹ" },
    sheets: {
      BANK: { statement: "Theo sao kê", ...sheets, bank: "Sao kê" },
      CASH: { statement: "Theo sổ quỹ", ...sheets, bank: "Sổ quỹ" },
    },
    columns,
    hints,
    kinds: { IN: "HĐ ra", OUT: "HĐ vào" },
    verdicts: {
      all: "Mọi kết luận",
      open: "Chưa xong",
      suggested: "Có gợi ý",
      done: "Khớp đủ",
      exempt: "Không cần HĐ",
    },
    verdictOf: {
      done: "Khớp đủ",
      partial: "Còn thiếu",
      noInvoice: "Chưa có hóa đơn",
      noMoney: "Chưa có tiền",
      over: "Vượt số tiền",
      exempt: "Không cần hóa đơn",
      pending: "Chờ ghép điều chỉnh",
    },
    noScopeHint: "Mở từ nút Đối soát với hóa đơn ở trang Sao kê hoặc Hóa đơn.",
    outsideColumn: "Đã cấn bằng chứng từ không có ở sheet theo sao kê",
    adjustedColumn: "Phần không phải cấn",
    usedElsewhere: "Nơi khác",
    strong: "chắc",
    weak: "cần xem",
    reasons: {
      AMOUNT: "đúng số tiền",
      PARTNER: "cùng đối tác",
      NAME: "giống tên",
      INVOICE_NO: "nội dung ghi số hóa đơn",
    },
    suggestionHint: "Gợi ý {{amount}}: {{reasons}}",
    suggested: "Gợi ý",
    accept: "Nhận {{code}}",
    acceptStrong: "Nhận gợi ý chắc ({{count}})",
    accepted: "Đã điền {{count}} gợi ý vào nháp",
    documentFull: "Chứng từ này đã hết số còn lại hoặc đã có ở hàng khác",
    overAmount: "Vượt số còn lại, tối đa {{max}}",
    garageLocked: "Do phiếu garage {{code}} tạo, chỉ sửa ở đối soát garage",
    clearValue: "Xóa giá trị",
    addNext: {
      invoice: "Thêm hóa đơn, còn {{left}}",
      statement: "Thêm dòng tiền, còn {{left}}",
    },
    addFull: {
      invoice: "Đã dùng hết tiền. Giảm Số tiền cấn để thêm hóa đơn khác",
      statement: "Hóa đơn đã đủ tiền. Giảm Số tiền cấn để thêm dòng tiền khác",
    },
    closed: {
      loan: "Khoản vay không cấn hóa đơn nên ô này không điền",
      pending: "Hóa đơn điều chỉnh chờ ghép với hóa đơn gốc, chưa cấn được",
      pickFirst: "Chọn chứng từ trước, số tiền tự điền",
      invoiceRight: "Cần quyền sửa hóa đơn",
    },
    addPair: { invoice: "Thêm hóa đơn", statement: "Thêm dòng tiền" },
    unlink: { invoice: "Gỡ hóa đơn", statement: "Gỡ dòng tiền" },
    resetRow: {
      statement: "Bỏ thay đổi của dòng tiền này",
      invoice: "Bỏ thay đổi của hóa đơn này",
    },
    openSource: "Mở chi tiết dòng tiền",
    moved:
      "{{count}} ô đã điền trùng chỗ hệ thống vừa đổi, hoặc chứng từ không còn. Xem lại trước khi ghi.",
    card: {
      toggle: "Thẻ thông tin",
      none: "Chưa có",
      total: "Tổng tiền",
      left: "Còn lại",
      invoices: "Hóa đơn",
      statements: "Dòng tiền",
      account: "Tài khoản",
      elsewhere: "Đã cấn nơi khác",
    },
  },
};
