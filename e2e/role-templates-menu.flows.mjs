// Nội dung trang lưu đồ của `role-templates-menu.e2e.mjs`: làn, ô, mũi tên, bảng ví dụ.
// Ảnh, thao tác và kết quả kiểm tra do kịch bản gắn vào lúc chạy.
const ADMIN = { id: "admin", title: "Người quản trị", sub: "quản lý truy cập" };
const SYSTEM = { id: "sys", title: "Hệ thống tự làm", auto: true };
const MASKED = "Số tiền trong ảnh đã được làm mờ.";

const template = {
  title: "Thêm vai trò từ mẫu",
  lead: "Ví dụ đi suốt trang: công ty có một kế toán mới, chỉ làm sổ sách cho chi nhánh Đào Trí. Chọn mẫu Kế toán viên, giới hạn ở Đào Trí, lưu, rồi mở lại để kiểm tra.",
  lanes: [ADMIN, SYSTEM],
  phases: [
    { title: "Mở biểu mẫu", col: 0, tools: ["Phân quyền & Vai trò"] },
    {
      title: "Chọn mẫu và chi nhánh",
      col: 1,
      span: 3,
      tools: ["Thêm vai trò"],
    },
    { title: "Lưu và kiểm tra", col: 4, span: 2, tools: ["Chi tiết vai trò"] },
  ],
  nodes: [
    {
      id: "open",
      col: 0,
      lane: "admin",
      title: "Mở Thêm vai trò",
      result: "Hiện biểu mẫu trống",
      detail:
        "Chỉ tài khoản có quyền quản lý tài khoản quản trị mới lưu được vai trò.",
    },
    {
      id: "template",
      col: 1,
      lane: "admin",
      title: "Chọn vai trò mẫu",
      result: "Biểu mẫu điền theo mẫu đã chọn",
      detail:
        "Có 15 mẫu, gõ tên để tìm nhanh. Không muốn dùng mẫu thì bỏ qua ô này và tự chọn quyền.",
    },
    {
      id: "fill",
      col: 2,
      lane: "sys",
      kind: "auto",
      title: "Điền sẵn quyền",
      result: "Tên, mô tả và quyền có sẵn",
      detail:
        "Mẫu Kế toán viên được nhập và sửa hóa đơn, sao kê, nhật ký, tài sản, nhưng không duyệt và không xóa.",
    },
    {
      id: "scope",
      col: 2,
      lane: "admin",
      kind: "decision",
      title: "Chỉ xem một chi nhánh?",
    },
    {
      id: "branch",
      col: 3,
      lane: "admin",
      title: "Chọn chi nhánh",
      result: "Quyền kế toán chỉ mở cho Đào Trí",
      detail:
        "Chi nhánh áp cho hóa đơn, công nợ, sao kê, sổ quỹ, nhật ký, nhân viên, đơn mua chung và tài sản. Quyền khác, gồm quyền riêng của Garage, vẫn là toàn công ty.",
    },
    {
      id: "save",
      col: 4,
      lane: "admin",
      title: "Sửa tên và lưu",
      result: "Vai trò mới có trong danh sách",
      detail:
        "Có thể sửa từng quyền trong bảng bên trái trước khi lưu. Muốn gán luôn cho nhân viên thì chọn ở mục Người dùng.",
    },
    {
      id: "store",
      col: 4,
      lane: "sys",
      kind: "auto",
      title: "Ghi quyền theo chi nhánh",
      result: "Từng quyền nhớ đúng chi nhánh",
      detail:
        "Vai trò đã lưu tách khỏi mẫu. Sau này mẫu có đổi thì vai trò này cũng không đổi theo.",
    },
    {
      id: "reopen",
      col: 5,
      lane: "admin",
      title: "Mở lại để kiểm tra",
      result: "Hóa đơn ghi rõ chi nhánh Đào Trí",
    },
  ],
  edges: [
    { from: "open", to: "template" },
    { from: "template", fromSide: "b", to: "fill", toSide: "l" },
    { from: "fill", fromSide: "t", to: "scope", toSide: "b" },
    { from: "scope", to: "branch", label: "Có", labelDy: -14 },
    {
      from: "scope",
      fromSide: "t",
      to: "save",
      toSide: "t",
      via: { lane: "admin", side: "top" },
      label: "Không, để trống là toàn công ty",
    },
    { from: "branch", to: "save" },
    { from: "save", fromSide: "b", to: "store", toSide: "t" },
    { from: "store", to: "reopen", toSide: "b" },
  ],
  tables: [
    {
      title: "Ví dụ: kế toán viên của Đào Trí",
      head: ["Việc", "Làm được không", "Vì sao"],
      rows: [
        [
          "Nhập hóa đơn mua của Đào Trí",
          "Được",
          "Mẫu có quyền thêm hóa đơn, chi nhánh là Đào Trí",
        ],
        [
          "Xem hóa đơn của chi nhánh khác",
          "Không",
          "Hóa đơn đã giới hạn ở Đào Trí",
        ],
        [
          "Duyệt bút toán",
          "Không",
          "Mẫu Kế toán viên không có quyền duyệt, cần mẫu Kế toán trưởng",
        ],
        [
          "Xem khách hàng và nhà cung cấp",
          "Được, toàn công ty",
          "Danh mục dùng chung, không chia theo chi nhánh",
        ],
      ],
    },
    {
      title: "15 vai trò mẫu",
      head: ["Nhóm", "Mẫu", "Làm được gì"],
      rows: [
        [
          "Điều hành",
          "Giám đốc",
          "Xem mọi phân hệ; duyệt đơn mua, đề nghị mua, bút toán, tài sản",
        ],
        [
          "Điều hành",
          "Quản lý chi nhánh",
          "Xem kế toán và nhân sự của chi nhánh; duyệt đơn mua",
        ],
        [
          "Kế toán",
          "Kế toán trưởng",
          "Toàn bộ kế toán; duyệt bút toán, chốt khấu hao, cấu hình kế toán",
        ],
        [
          "Kế toán",
          "Kế toán viên",
          "Nhập và sửa hóa đơn, sao kê, nhật ký, tài sản; không duyệt, không xóa",
        ],
        ["Kế toán", "Thủ quỹ", "Ghi sổ quỹ tiền mặt; chỉ xem sao kê ngân hàng"],
        [
          "Kinh doanh",
          "Nhân viên bán hàng",
          "Đơn bán và khách hàng; xem báo cáo bán hàng, tồn kho",
        ],
        [
          "Kinh doanh",
          "Nhân viên mua hàng",
          "Đề nghị mua, đơn mua, nhà cung cấp; không tự duyệt",
        ],
        [
          "Kho, sản xuất",
          "Thủ kho",
          "Nhập, xuất, điều chỉnh, tồn kho; xem đơn mua",
        ],
        [
          "Kho, sản xuất",
          "Quản lý sản xuất",
          "Định mức BOM và lệnh sản xuất; xem tồn kho",
        ],
        [
          "Garage",
          "Quản lý garage",
          "Toàn bộ phân hệ garage và duyệt mua hàng garage",
        ],
        [
          "Garage",
          "Cố vấn dịch vụ",
          "Phiếu dịch vụ, tiếp nhận xe, khách hàng, chăm sóc khách",
        ],
        [
          "Garage",
          "Kỹ thuật viên",
          "Xem phiếu dịch vụ, cập nhật tiến độ xưởng",
        ],
        [
          "Garage",
          "Thủ kho garage",
          "Nhập, xuất, điều chuyển, tồn kho và danh mục hàng garage",
        ],
        ["Hành chính", "Nhân sự", "Nhân viên, lịch chung, tệp đính kèm"],
        [
          "Kiểm soát",
          "Chỉ xem (kiểm toán)",
          "Xem kế toán, kho, mua bán; không ghi gì",
        ],
      ],
    },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Đã sửa quyền bằng tay rồi mới đổi mẫu: hệ thống hỏi lại trước khi thay toàn bộ quyền đang chọn.",
        "Mở vai trò đã có: không thấy ô chọn mẫu, vì mẫu chỉ dùng khi tạo mới. Vai trò cũ không bị thay đổi.",
        "Trên điện thoại: ô chọn mẫu nằm ngay đầu biểu mẫu, bảng quyền ở bên dưới.",
      ],
    },
  ],
};

const b03 = {
  title: "Xem B03 trong Báo cáo tài chính",
  lead: "Báo cáo lưu chuyển tiền tệ (B03) nay nằm cùng chỗ với Cân đối phát sinh, Kết quả kinh doanh và Cân đối kế toán. Trang Sao kê & sổ quỹ không còn tab này.",
  lanes: [
    { id: "accountant", title: "Kế toán" },
    SYSTEM,
    { id: "clerk", title: "Người chỉ có quyền sao kê" },
  ],
  phases: [
    { title: "Mở báo cáo", col: 0, span: 2, tools: ["Báo cáo tài chính"] },
    { title: "Xem số", col: 2, span: 2, tools: ["Lưu chuyển tiền tệ"] },
    { title: "Xem chi nhánh", col: 4, tools: ["Menu Đào Trí"] },
  ],
  nodes: [
    {
      id: "menu",
      col: 0,
      lane: "accountant",
      title: "Mở Báo cáo tài chính",
      result: "Hiện bốn báo cáo",
    },
    {
      id: "tab",
      col: 1,
      lane: "accountant",
      title: "Chọn Lưu chuyển tiền tệ",
      result: "Hiện B03 của toàn công ty",
      detail: `Năm và chế độ kế toán chọn ở góc phải. ${MASKED}`,
    },
    {
      id: "rights",
      col: 2,
      lane: "sys",
      kind: "decision",
      title: "Có quyền cả sao kê và sổ quỹ?",
    },
    {
      id: "full",
      col: 3,
      lane: "accountant",
      title: "Đọc báo cáo đủ",
      result: "Gồm cả ngân hàng và tiền mặt",
      detail: `Tiền thu là số dương, tiền chi nằm trong ngoặc. ${MASKED}`,
    },
    {
      id: "partial",
      col: 3,
      lane: "clerk",
      title: "Đọc báo cáo một phần",
      result: "Có dòng báo Báo cáo chưa đủ",
      detail: `Người này không thấy ba báo cáo còn lại, và số chỉ gồm phần họ được xem. Muốn đủ số thì xin thêm quyền sổ quỹ. ${MASKED}`,
    },
    {
      id: "branch",
      col: 4,
      lane: "accountant",
      title: "Xem riêng Đào Trí",
      result: "Số chỉ còn của chi nhánh",
      detail: `Mở từ nhóm Garage thì được số của Garage. Mở từ nhóm Kế toán thì là toàn công ty. ${MASKED}`,
    },
  ],
  edges: [
    { from: "menu", to: "tab" },
    { from: "tab", fromSide: "b", to: "rights", toSide: "l" },
    { from: "rights", fromSide: "t", to: "full", toSide: "l", label: "Có" },
    {
      from: "rights",
      fromSide: "b",
      to: "partial",
      toSide: "l",
      label: "Không",
      warn: true,
    },
    { from: "full", to: "branch" },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Bấm link B03 cũ đã lưu ở Sao kê & sổ quỹ: hệ thống tự chuyển sang chỗ mới và giữ nguyên chi nhánh.",
        "Không thấy ô chọn Sổ và công tắc bút toán chờ duyệt: hai mục đó chỉ dùng cho ba báo cáo lấy từ nhật ký. B03 lấy từ sao kê và sổ quỹ.",
        "Trên điện thoại: bảng cuộn ngang trong khung, trang không bị tràn.",
      ],
    },
  ],
};

const unit = (id, own, ownResult) => [
  { id: `${id}-own`, col: 0, lane: id, title: own, result: ownResult },
  {
    id: `${id}-money`,
    col: 1,
    lane: id,
    title: "Mở Tiền & công nợ",
    result: "Sao kê, sổ quỹ, hóa đơn, công nợ",
  },
  {
    id: `${id}-books`,
    col: 2,
    lane: id,
    title: "Mở Sổ sách & báo cáo",
    result: "Nhật ký, báo cáo, tài sản",
  },
];
const UNITS = ["company", "garage", "daotri"];

const menu = {
  title: "Tìm việc trên menu mới",
  lead: "Kế toán công ty, Garage và Đào Trí dùng cùng một khung. Biết chỗ của một mục ở nơi này thì tìm được ở hai nơi kia. Đường dẫn đã lưu vẫn dùng được.",
  lanes: [
    { id: "company", title: "Kế toán công ty" },
    { id: "garage", title: "Garage" },
    { id: "daotri", title: "Đào Trí" },
  ],
  phases: [
    { title: "Việc riêng", col: 0 },
    { title: "Tiền và công nợ", col: 1 },
    { title: "Sổ sách, báo cáo", col: 2 },
  ],
  nodes: [
    ...unit("company", "Mở Thiết lập kế toán", "Tài khoản, quy tắc hạch toán"),
    ...unit(
      "garage",
      "Mở Dịch vụ & khách hàng",
      "Phiếu dịch vụ, khách, chăm sóc Zalo",
    ),
    ...unit("daotri", "Mở Mua hàng & kho", "Phụ tùng Vinfast, đơn mua chung"),
  ],
  edges: UNITS.flatMap((id) => [
    { from: `${id}-own`, to: `${id}-money` },
    { from: `${id}-money`, to: `${id}-books` },
  ]),
  tables: [
    {
      title: "Cần làm gì thì mở ở đâu",
      head: ["Việc", "Kế toán công ty", "Garage", "Đào Trí"],
      rows: [
        [
          "Đối soát sao kê",
          "Tiền & công nợ",
          "Tiền & công nợ",
          "Tiền & công nợ",
        ],
        [
          "Xem nhật ký chung",
          "Sổ sách & báo cáo",
          "Sổ sách & báo cáo",
          "Sổ sách & báo cáo",
        ],
        [
          "Xem B03",
          "Sổ sách & báo cáo",
          "Sổ sách & báo cáo",
          "Sổ sách & báo cáo",
        ],
        [
          "Tài sản, công cụ dụng cụ",
          "Sổ sách & báo cáo",
          "Sổ sách & báo cáo",
          "Sổ sách & báo cáo",
        ],
        ["Nhân sự", "Nhóm Quản trị", "Mục Nhân sự", "Mục Nhân sự"],
      ],
    },
  ],
};

export const FLOWS = { A: template, B: b03, C: menu };
