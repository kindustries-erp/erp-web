// Nội dung trang lưu đồ của `garage-voucher-statement-link.e2e.mjs`: làn, ô, mũi tên, bảng ví dụ.
// Ảnh, thao tác và kết quả kiểm tra do kịch bản gắn vào lúc chạy.
const ACC = { id: "acc", title: "Kế toán garage", sub: "người lập phiếu" };
const SYSTEM = { id: "sys", title: "Hệ thống tự làm", auto: true };
const MASKED = "Các dòng không phải dữ liệu mẫu đã được làm mờ.";

const link = {
  title: "Gắn sao kê vào phiếu",
  lead: "Ví dụ đi suốt trang: khách trả 1.234.500 đ tiền sửa xe 51A-999.99. Phiếu thu đã lập, tiền đã có trong sổ quỹ. Kế toán mở phiếu và gắn đúng dòng tiền đó.",
  lanes: [ACC, SYSTEM],
  phases: [
    { title: "Mở phiếu", col: 0, span: 2, tools: ["Chi tiết phiếu"] },
    { title: "Chọn dòng tiền", col: 2, span: 2, tools: ["Hộp chọn dòng"] },
    { title: "Kiểm lại", col: 4, tools: ["Chi tiết phiếu"] },
  ],
  nodes: [
    {
      id: "suggest",
      col: 0,
      lane: "sys",
      kind: "auto",
      title: "Tìm dòng khớp",
      result: "Báo có bao nhiêu dòng khớp",
      detail:
        "Khớp tốt là dòng cùng chiều thu chi, phần chưa gắn bằng đúng số tiền phiếu và lệch tối đa 3 ngày. Phiếu tiền mặt tìm ở sổ quỹ, phiếu chuyển khoản tìm ở sao kê.",
    },
    {
      id: "open",
      col: 1,
      lane: "acc",
      title: "Bấm Gắn sao kê",
      result: "Mở hộp chọn dòng",
      detail:
        "Mở tab Sao kê ở dưới phần thông tin phiếu. Nút chỉ hiện khi có quyền sửa thu chi garage và quyền xem sao kê hoặc sổ quỹ.",
    },
    {
      id: "pick",
      col: 2,
      lane: "acc",
      title: "Chọn dòng",
      result: "Dòng có biển số nằm trên cùng",
      detail: `Dòng không đủ tiền thì mờ đi và không chọn được. ${MASKED}`,
    },
    {
      id: "search",
      col: 3,
      lane: "acc",
      title: "Không thấy thì tìm",
      result: "Danh sách theo từ khóa",
      detail: `Tìm được theo mã, nội dung, người chuyển hoặc số tiền. ${MASKED}`,
    },
    {
      id: "done",
      col: 4,
      lane: "acc",
      title: "Xem kết quả",
      result: "Phiếu hiện Đã gắn",
      detail:
        "Bấm mã dòng để mở chi tiết dòng tiền. Số tiền phiếu và công nợ không đổi.",
    },
  ],
  edges: [
    { from: "suggest", to: "open", toSide: "b" },
    { from: "open", to: "pick" },
    { from: "pick", to: "search" },
    { from: "search", to: "done" },
  ],
  tables: [
    {
      title: "Dòng nào gắn được (số ví dụ, phiếu thu 1.234.500 đ)",
      head: ["Dòng tiền", "Còn chưa gắn", "Kết quả"],
      rows: [
        ["Thu 1.234.500 đ, cùng ngày", "1.234.500 đ", "Khớp tốt"],
        [
          "Thu 1.234.500 đ, 10 ngày trước",
          "1.234.500 đ",
          "Chọn được, không gợi ý",
        ],
        [
          "Thu 3.000.000 đ, đã gắn phiếu khác 1.000.000 đ",
          "2.000.000 đ",
          "Chọn được",
        ],
        ["Thu 1.000 đ", "1.000 đ", "Không chọn được"],
        ["Chi 1.234.500 đ", "1.234.500 đ", "Không hiện, vì ngược chiều"],
      ],
    },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Khách chuyển một lần cho nhiều xe: các phiếu cùng gắn vào một dòng, miễn là tổng không vượt số tiền của dòng.",
        "Khách chuyển nhiều lần cho một phiếu: một phiếu chỉ gắn một dòng, nên cần tách thành nhiều phiếu.",
        "Phiếu chi theo đơn mua: gắn xong, hạch toán đi theo dòng sao kê thay cho phiếu. Hộp chọn có dòng nhắc trước.",
      ],
    },
  ],
};

const unlink = {
  title: "Gỡ khi gắn nhầm",
  lead: "Gắn nhầm dòng thì gỡ ra rồi gắn lại. Số tiền phiếu và công nợ vẫn giữ nguyên.",
  lanes: [ACC, SYSTEM],
  phases: [
    { title: "Gỡ", col: 0, span: 2, tools: ["Chi tiết phiếu"] },
    { title: "Sau khi gỡ", col: 2, span: 2, tools: ["Chi tiết phiếu"] },
  ],
  nodes: [
    {
      id: "ask",
      col: 0,
      lane: "acc",
      title: "Bấm Gỡ",
      result: "Hiện hộp xác nhận",
      detail: "Chưa có gì thay đổi ở bước này.",
    },
    {
      id: "confirm",
      col: 1,
      lane: "acc",
      title: "Xác nhận gỡ",
      result: "Phiếu về Chưa gắn",
      detail: "Bấm Giữ lại nếu không muốn gỡ.",
    },
    {
      id: "free",
      col: 2,
      lane: "sys",
      kind: "auto",
      title: "Trả lại dòng tiền",
      result: "Dòng tiền dùng được cho phiếu khác",
      detail: "Phiếu chi theo đơn mua thì hạch toán quay về theo phiếu.",
    },
    {
      id: "again",
      col: 3,
      lane: "acc",
      title: "Gắn lại nếu cần",
      result: "Gợi ý hiện lại như ban đầu",
      detail: "Làm lại như lưu đồ Gắn sao kê vào phiếu.",
    },
  ],
  edges: [
    { from: "ask", to: "confirm" },
    { from: "confirm", to: "free" },
    { from: "free", to: "again" },
  ],
};

export const FLOWS = { A: link, B: unlink };
