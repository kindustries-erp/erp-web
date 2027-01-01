// Nội dung trang lưu đồ của `vat-rate-settings.e2e.mjs`: làn, ô, mũi tên, bảng ví dụ.
// Ảnh, thao tác và kết quả kiểm tra do kịch bản gắn vào lúc chạy.
const OWNER = {
  id: "own",
  title: "Người quản lý",
  sub: "có quyền sửa hồ sơ công ty",
};
const GARAGE = {
  id: "gar",
  title: "Cố vấn, kế toán garage",
  sub: "lập và in phiếu dịch vụ",
};
const ACC = { id: "acc", title: "Kế toán", sub: "lập hóa đơn nháp" };

const settings = {
  title: "Cài mức thuế VAT",
  lead: "Ví dụ đi suốt trang: đang có 8% từ 01/07/2025 và 10% từ 01/01/2027. Thêm mức 5% từ 15/01/2027, sửa thành 0%, rồi xóa.",
  lanes: [OWNER],
  phases: [
    { title: "Xem", col: 0, tools: ["Thuế suất VAT"] },
    { title: "Thêm", col: 1, span: 3, tools: ["Thêm mức thuế"] },
    { title: "Sửa, xóa", col: 4, span: 2, tools: ["Nút cuối dòng"] },
  ],
  nodes: [
    {
      id: "open",
      col: 0,
      lane: "own",
      title: "Mở trang Thuế suất VAT",
      result: "Thấy các mức và mức đang áp dụng",
      detail:
        "Trang nằm ở Thiết lập chung. Mỗi mức có hiệu lực tới khi có mức sau.",
    },
    {
      id: "dup",
      col: 1,
      lane: "own",
      title: "Chọn ngày đã có mức",
      result: "Báo trùng ngày, không lưu được",
      detail: "Mỗi ngày chỉ có một mức.",
    },
    {
      id: "past",
      col: 2,
      lane: "own",
      title: "Chọn ngày đã qua hoặc hôm nay",
      result: "Có cảnh báo, vẫn lưu được",
      detail:
        "Phiếu hoàn thành từ ngày đó sẽ theo mức mới khi được sửa và lưu lại.",
    },
    {
      id: "add",
      col: 3,
      lane: "own",
      title: "Chọn 5%, ngày 15/01/2027, lưu",
      result: "Dòng mới ghi Sắp áp dụng",
      detail: "Chỉ chọn được 0, 5, 8 hoặc 10%.",
    },
    {
      id: "edit",
      col: 4,
      lane: "own",
      title: "Sửa mức",
      result: "Dòng 15/01/2027 đổi thành 0%",
      detail: "Sửa được cả thuế suất và ngày.",
    },
    {
      id: "remove",
      col: 5,
      lane: "own",
      title: "Xóa mức",
      result: "Dòng mất sau khi xác nhận",
      detail:
        "Các ngày đó quay về mức liền trước. Không xóa được mức cuối cùng.",
    },
  ],
  edges: [
    { from: "open", to: "dup" },
    { from: "dup", to: "past" },
    { from: "past", to: "add" },
    { from: "add", to: "edit" },
    { from: "edit", to: "remove" },
  ],
  lists: [
    {
      title: "Trường hợp bị chặn",
      items: [
        "Người không có quyền sửa hồ sơ công ty chỉ xem được, không có nút Thêm, Sửa, Xóa.",
        "Chưa chọn đủ thuế suất và ngày thì nút Lưu mờ.",
      ],
    },
  ],
};

const cases = {
  title: "Phiếu dịch vụ lấy thuế theo ngày hoàn thành",
  lead: "Ví dụ: xe bảo hiểm, hạng mục 10.000.000 chưa ghi VAT, miễn thường 1.000.000, có tính thuế.",
  lanes: [GARAGE],
  phases: [
    { title: "Xem số tiền", col: 0, span: 2, tools: ["Phiếu dịch vụ"] },
    { title: "In", col: 2, span: 2, tools: ["Bản in A4"] },
  ],
  nodes: [
    {
      id: "r8",
      col: 0,
      lane: "gar",
      title: "Phiếu chưa hoàn thành",
      result: "Tính 8%, tổng 10.800.000",
      detail: "Chưa có ngày hoàn thành thì lấy mức của hôm nay.",
    },
    {
      id: "r10",
      col: 1,
      lane: "gar",
      title: "Phiếu hoàn thành 05/01/2027",
      result: "Tính 10%, tổng 11.000.000",
      detail: "Cùng hạng mục, chỉ khác ngày hoàn thành.",
    },
    {
      id: "print",
      col: 2,
      lane: "gar",
      title: "In báo giá từ bảng danh sách",
      result: "Bản in có thuế 10%",
      detail: "Không cần mở phiếu.",
    },
    {
      id: "miss",
      col: 3,
      lane: "gar",
      title: "Mạng lỗi, chưa tải được mức thuế",
      result: "Có cảnh báo, không cho in",
      detail: "Tránh in ra bản thiếu thuế. Tải lại trang rồi in.",
    },
  ],
  edges: [
    { from: "r8", to: "r10" },
    { from: "r10", to: "print" },
    { from: "print", to: "miss" },
  ],
  tables: [
    {
      title: "Cùng một phiếu, khác ngày hoàn thành",
      head: ["Khoản", "Mức 8%", "Mức 10%"],
      rows: [
        ["Bảo hiểm trả", "9.720.000", "9.900.000"],
        ["Khách trả", "1.080.000", "1.100.000"],
        ["Tổng sau thuế", "10.800.000", "11.000.000"],
      ],
    },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Hạng mục đã nhập thuế suất thì giữ nguyên, không theo mức cài đặt.",
      ],
    },
  ],
};

const draft = {
  title: "Hóa đơn nháp nhập tay",
  lead: "Dòng hàng mới tự điền mức đang áp dụng hôm nay. Kế toán vẫn chọn lại được từng dòng.",
  lanes: [ACC],
  phases: [
    {
      title: "Lập nháp",
      col: 0,
      span: 2,
      tools: ["Hóa đơn, tab Hóa đơn nháp"],
    },
  ],
  nodes: [
    {
      id: "create",
      col: 0,
      lane: "acc",
      title: "Bấm tạo nháp, chọn Nhập tay",
      result: "Thuế suất điền sẵn 8%",
      detail: "Mức của ngày hôm nay, 31/12/2026 trong ảnh.",
    },
    {
      id: "rates",
      col: 1,
      lane: "acc",
      title: "Mở ô Thuế suất",
      result: "Có 10, 8, 5, 0 và không chịu thuế",
      detail: "Mức nào cũng chọn được, không bị khóa theo mức cài đặt.",
    },
  ],
  edges: [{ from: "create", to: "rates" }],
};

export const FLOWS = { A: settings, B: cases, C: draft };
