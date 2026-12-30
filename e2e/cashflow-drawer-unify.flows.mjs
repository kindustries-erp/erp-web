// Nội dung trang lưu đồ của `cashflow-drawer-unify.e2e.mjs`: làn, ô, mũi tên, bảng ví dụ.
// Ảnh, thao tác và kết quả kiểm tra do kịch bản gắn vào lúc chạy.
const SYSTEM = { id: "sys", title: "Hệ thống tự làm", auto: true };
const MASKED =
  "Tài khoản công ty và các dòng không phải dữ liệu mẫu đã được làm mờ.";

const statement = {
  title: "Ghi một giao dịch ngân hàng",
  lead: "Ví dụ: chi 1.500.000 đ cho nhà cung cấp mẫu. Bốn ô chính nằm trên một hàng, người nhận và mã QR ở cột phải, giống hệt phiếu thu chi garage.",
  lanes: [{ id: "acc", title: "Kế toán", sub: "sao kê và sổ quỹ" }, SYSTEM],
  phases: [
    { title: "Tạo", col: 0, span: 4, tools: ["Tạo giao dịch ngân hàng"] },
    { title: "Xem và sửa", col: 4, span: 2, tools: ["Chi tiết giao dịch"] },
  ],
  nodes: [
    {
      id: "fill",
      col: 0,
      lane: "acc",
      title: "Điền thông tin",
      result: "Đủ số tiền, ngày, tài khoản",
      detail: `Mục đích, chi nhánh, hóa đơn chọn sau cũng được. ${MASKED}`,
    },
    {
      id: "party",
      col: 1,
      lane: "acc",
      title: "Điền người nhận",
      result: "Có ngân hàng và số tài khoản",
      detail:
        "Hai ô Ngân hàng nhận và Số tài khoản nhận chỉ hiện khi chọn Chi. Tiền vào thì mã QR lấy theo tài khoản công ty.",
    },
    {
      id: "qr",
      col: 2,
      lane: "sys",
      kind: "auto",
      title: "Dựng mã QR",
      result: "Mã theo người nhận, số tiền, diễn giải",
      detail:
        "Trên màn hình chỉ có mã và logo. Bấm Tải ảnh QR thì được thẻ đủ tên, số tài khoản, số tiền, nội dung để gửi đi. Thiếu số tài khoản hoặc không nhận ra ngân hàng thì ghi rõ thiếu gì, không dựng mã. Sổ quỹ là tiền mặt nên không có mã QR.",
    },
    {
      id: "save",
      col: 3,
      lane: "acc",
      title: "Đính kèm rồi lưu",
      result: "Giao dịch và tệp cùng được lưu",
      detail:
        "Tối đa 3 tệp. Tệp tải lỗi thì giao dịch vẫn được lưu và có cảnh báo.",
    },
    {
      id: "view",
      col: 4,
      lane: "acc",
      title: "Xem lại",
      result: "Thông tin nằm đúng chỗ như lúc nhập",
      detail:
        "Phần dưới có ba mục: Cấn trừ, Liên kết, Đính kèm. Số đã cấn và còn lại ở cột phải.",
    },
    {
      id: "edit",
      col: 5,
      lane: "acc",
      title: "Sửa khi cần",
      result: "Chỉ sửa được phần quản lý",
      detail:
        "Loại, số tiền, ngày, tài khoản và thông tin trên sao kê bị khóa vì là dữ liệu gốc. Đối tượng, mục đích, chi nhánh, hóa đơn, ghi chú và tệp vẫn sửa được.",
    },
  ],
  edges: [
    { from: "fill", to: "party" },
    { from: "party", to: "qr" },
    { from: "qr", to: "save" },
    { from: "save", to: "view" },
    { from: "view", to: "edit" },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Đã chọn tệp mà đóng form: hệ thống hỏi lại trước khi bỏ.",
        "Lô import có dòng đã đính kèm tệp thì không hoàn tác được. Xóa tệp trước rồi hoàn tác.",
        "Link cũ mở thẳng mục cấn trừ, chứng từ hoặc lịch sử vẫn mở đúng chỗ.",
      ],
    },
  ],
};

const garage = {
  title: "Thu tiền theo từng khoản",
  lead: "Ví dụ: xe 51A-00001 sửa hết 5.400.000 đ gồm VAT, có hóa đơn. Khách trả 3.240.000 đ, bảo hiểm trả 2.160.000 đ. Hôm nay khách đưa 2.100.000 đ, trong đó 100.000 đ là phí gửi xe.",
  lanes: [
    { id: "acc", title: "Kế toán garage", sub: "người lập phiếu" },
    SYSTEM,
  ],
  phases: [
    { title: "Lập phiếu", col: 0, span: 5, tools: ["Tạo phiếu thu chi"] },
    { title: "Sau khi lưu", col: 5, span: 2, tools: ["Chi tiết phiếu"] },
  ],
  nodes: [
    {
      id: "fill",
      col: 0,
      lane: "acc",
      title: "Điền số tiền",
      result: "Phiếu thu 2.100.000 đ",
      detail:
        "Bỏ trống số tiền cũng được, hệ thống tự cộng từ các khoản đã tick và phần Khác.",
    },
    {
      id: "case",
      col: 1,
      lane: "acc",
      title: "Chọn phiếu dịch vụ",
      result: "Hiện từng khoản phải thu",
      detail:
        "Phiếu thu hiện khoản Khách hàng và Bảo hiểm. Phiếu chi hiện vật tư kho, từng nhà cung cấp và hoa hồng.",
    },
    {
      id: "lines",
      col: 2,
      lane: "acc",
      title: "Tick khoản, sửa số tiền",
      result: "Khách hàng trả 2.000.000 đ",
      detail:
        "Tick một khoản thì điền sẵn số tiền, sửa được. Nhập quá số còn nợ thì hiện cảnh báo Thu dư, vẫn lưu được. Riêng hoa hồng không được chi quá.",
    },
    {
      id: "other",
      col: 3,
      lane: "acc",
      title: "Tick Khác của phiếu này",
      result: "100.000 đ không trừ nợ",
      detail:
        "Dùng cho tiền đi kèm xe này nhưng không phải tiền sửa, ví dụ phí gửi xe. Bắt buộc ghi lý do. Có thể chỉ tick dòng này mà không chọn khoản nợ nào. Phiếu chi thì phần này vào Giá vốn của tháng.",
    },
    {
      id: "bank",
      col: 4,
      lane: "acc",
      title: "Chọn sao kê nếu có",
      result: "Phiếu gắn với dòng tiền",
      detail:
        "Không bắt buộc. Ô này hiện khi trả qua tài khoản công ty hoặc xe có hóa đơn, như xe trong ví dụ.",
    },
    {
      id: "settle",
      col: 5,
      lane: "sys",
      kind: "auto",
      title: "Trừ đúng khoản đã tick",
      result: "Khách còn nợ 1.240.000 đ, bảo hiểm giữ nguyên",
      detail: "Phiếu chi chỉ trừ nợ khi đã chi.",
    },
    {
      id: "view",
      col: 6,
      lane: "acc",
      title: "Xem lại phiếu",
      result: "Thấy khoản đã trừ và phần Khác",
      detail:
        "Phần dưới có ba mục: Phiếu DV & công nợ, Sao kê, Đính kèm. Hủy phiếu thì công nợ về như cũ.",
    },
  ],
  edges: [
    { from: "fill", to: "case" },
    { from: "case", to: "lines" },
    { from: "lines", to: "other" },
    { from: "other", to: "bank" },
    { from: "bank", to: "settle" },
    { from: "settle", to: "view" },
  ],
  tables: [
    {
      title: "Tiền đi đâu trong ví dụ này",
      head: ["Khoản", "Trước khi thu", "Thu lần này", "Còn nợ"],
      rows: [
        ["Khách hàng", "3.240.000 đ", "2.000.000 đ", "1.240.000 đ"],
        ["Bảo hiểm", "2.160.000 đ", "0 đ", "2.160.000 đ"],
        ["Khác: phí gửi xe", "Không có nợ", "100.000 đ", "Không trừ nợ"],
      ],
    },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Trả hoa hồng: lập phiếu chi riêng. Đã tick nhà cung cấp thì dòng hoa hồng bị khóa, và ngược lại.",
        "Phiếu dịch vụ chưa có công nợ: có một ô thu trước hoặc chi trước, và dòng Khác của phiếu này.",
        "Một phiếu thu cho nhiều phiếu dịch vụ: bấm Thêm phiếu DV, mỗi phiếu có bảng khoản và dòng Khác riêng.",
        "Tiền không thuộc phiếu dịch vụ nào: nhập ở ô Khác dưới cùng, kèm lý do. Số này không vào Giá vốn.",
      ],
    },
  ],
};

const excess = {
  title: "Khách trả dư",
  lead: "Tiếp ví dụ trên: khách còn nợ 1.240.000 đ nhưng đưa 1.500.000 đ. Phần dư 260.000 đ được ghi là khách trả dư, không nhập vào Khác.",
  lanes: [
    { id: "acc", title: "Kế toán garage", sub: "người lập phiếu" },
    SYSTEM,
  ],
  phases: [
    { title: "Lập phiếu", col: 0, span: 1, tools: ["Tạo phiếu thu chi"] },
    { title: "Sau khi lưu", col: 1, span: 3, tools: ["Phiếu dịch vụ"] },
  ],
  nodes: [
    {
      id: "over",
      col: 0,
      lane: "acc",
      title: "Nhập số khách đưa",
      result: "Cảnh báo Thu dư 260.000 đ",
      detail:
        "Khoản đã hết nợ vẫn tick được, ô tiền để trống cho người dùng nhập. Vật tư kho và nhà cung cấp cũng vậy, cảnh báo ghi là Chi dư.",
    },
    {
      id: "record",
      col: 1,
      lane: "sys",
      kind: "auto",
      title: "Ghi phần dư",
      result: "Khách hết nợ, dư 260.000 đ",
      detail:
        "Phần dư của từng bên nằm ở tab Tài chính của phiếu dịch vụ và ở Tổng quan công nợ. Nếu người khác vừa thu khoản này, hệ thống chưa lưu mà tải lại số còn nợ và hiện cảnh báo. Bấm lưu lần nữa mới ghi.",
    },
    {
      id: "case",
      col: 2,
      lane: "acc",
      title: "Xem trong phiếu dịch vụ",
      result: "Đã thu 3.500.000 đ, thu khác 100.000 đ",
      detail:
        "Phiếu thu chi trả cho nhiều xe thì mỗi phiếu dịch vụ chỉ hiện phần tiền của mình.",
    },
    {
      id: "list",
      col: 3,
      lane: "acc",
      title: "Xem ngoài danh sách",
      result: "Còn phải thu 2.160.000 đ, Thu dư 260.000 đ",
      detail:
        "Hai cột tính riêng khách và bảo hiểm, nên tiền khách trả dư không trừ vào số bảo hiểm còn nợ. Lọc Tình trạng thu theo Thu dư hay Thu một phần đều thấy phiếu này. Phiếu cũ có sổ công nợ lệch tổng phiếu, hoặc chưa có công nợ, thì vẫn tính trên cả phiếu.",
    },
  ],
  edges: [
    { from: "over", to: "record" },
    { from: "record", to: "case" },
    { from: "case", to: "list" },
  ],
};

export const FLOWS = { A: garage, C: excess, B: statement };
