// Nội dung trang lưu đồ của `cases-question.e2e.mjs`. Ảnh, thao tác và kết quả kiểm tra gắn vào lúc chạy.
const STAFF = {
  id: "staff",
  title: "Cố vấn, kế toán",
  sub: "Hoạt động garage",
};
const SYSTEM = { id: "sys", title: "Hệ thống tự làm", auto: true };

const find = {
  title: "Hỏi về một phiếu dịch vụ",
  lead: "Ví dụ đi suốt trang: phiếu GR-PDV2612-0065 của Khách Mẫu A, tổng 12.500.000, đang ở Báo giá. Bấm nút tròn ở góc phải trang Hoạt động garage rồi gõ biển số, số phiếu, số tiền hoặc tên khách. Chat tìm được phiếu ở mọi trạng thái. Số liệu trong ảnh là số mẫu.",
  lanes: [STAFF, SYSTEM],
  phases: [
    { title: "Hỏi", col: 0, tools: ["Nút Hỏi về phiếu dịch vụ"] },
    { title: "Tìm phiếu", col: 1, span: 2, tools: ["Chat"] },
    { title: "Xem kết quả", col: 3, tools: ["Mở phiếu"] },
  ],
  nodes: [
    {
      id: "ask",
      col: 0,
      lane: "staff",
      title: "Mở chat và gõ câu hỏi",
      result: "Câu hỏi được gửi đi",
      detail:
        "Gõ một trong bốn thứ: biển số, số phiếu, số tiền, tên khách. Số phiếu gõ phần đuôi như 2612-0065 cũng được.",
    },
    {
      id: "match",
      col: 1,
      lane: "sys",
      kind: "decision",
      title: "Nhiều phiếu khớp?",
    },
    {
      id: "choose",
      col: 2,
      lane: "staff",
      title: "Chọn một phiếu",
      result: "Chat hiện đúng phiếu đã chọn",
      detail:
        "Mỗi dòng ghi rõ số tiền khớp ở đâu: tổng phiếu, phần khách trả, phần bảo hiểm trả, số còn nợ hay phiếu thu chi. Hiện tối đa 10 phiếu mới nhất.",
    },
    {
      id: "card",
      col: 3,
      lane: "staff",
      title: "Đọc thẻ phiếu, mở phiếu",
      result: "Biết trạng thái, đã thu, còn thu",
      detail:
        "Phiếu chưa kết thúc thì số còn thu là tạm tính. Trên điện thoại, chat tự đóng để thấy phiếu.",
    },
  ],
  edges: [
    { from: "ask", fromSide: "b", to: "match", toSide: "l" },
    { from: "match", fromSide: "t", to: "choose", toSide: "l", label: "Có" },
    { from: "match", to: "card", toSide: "b", label: "Không, chỉ một phiếu" },
    { from: "choose", to: "card" },
  ],
  tables: [
    {
      title: "Gõ gì thì ra gì",
      head: ["Gõ", "Kết quả"],
      rows: [
        ["GR-PDV2612-0065 hoặc 2612-0065", "Đúng phiếu đó"],
        ["51K-123.45", "Mọi phiếu của xe"],
        [
          "12500000, 12.500.000, 12 500 000, 12tr5",
          "Phiếu có khoản đúng 12.500.000",
        ],
        ["khách Mẫu A", "Phiếu của khách có tên đó"],
      ],
    },
  ],
};

const debt = {
  title: "Phiếu còn nợ: kiểm tra ngay trong chat",
  lead: "Phiếu đã kết thúc thì dưới thẻ có thêm bảng kiểm hóa đơn, phiếu thu và sao kê. Ví dụ: phiếu GR-PDV2612-0041 của Khách Mẫu B, tổng 12.500.000, đã thu 8.000.000, sao kê có 4.500.000 chưa ghi phiếu thu.",
  lanes: [STAFF, SYSTEM],
  phases: [
    { title: "Hỏi", col: 0, tools: ["Chat"] },
    { title: "Kiểm tra", col: 1, tools: ["Hóa đơn, phiếu thu, sao kê"] },
    { title: "Xử lý", col: 2, tools: ["Tạo phiếu thu"] },
  ],
  nodes: [
    {
      id: "ask",
      col: 0,
      lane: "staff",
      title: "Gõ số phiếu đã kết thúc",
      result: "Thẻ phiếu hiện số còn thu",
    },
    {
      id: "check",
      col: 1,
      lane: "sys",
      kind: "auto",
      title: "Kiểm tra công nợ",
      result: "Có bảng kiểm ba bước dưới thẻ",
    },
    {
      id: "receipt",
      col: 2,
      lane: "staff",
      title: "Đọc bảng kiểm, bấm Tạo phiếu thu",
      result: "Mở phiếu thu điền sẵn theo dòng sao kê",
      detail:
        "Nút chỉ hiện khi tài khoản có quyền tạo phiếu thu chi. Lưu xong, chat tự kiểm tra lại phiếu.",
    },
  ],
  edges: [
    { from: "ask", to: "check" },
    { from: "check", to: "receipt" },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Phiếu chưa kết thúc chưa có khoản phải thu nên không có bảng kiểm.",
        "Tài khoản không có quyền xem công nợ chỉ thấy thẻ phiếu.",
        "Phiếu thu chi chưa gắn phiếu dịch vụ không tìm được ở đây.",
        "Chat ở Thu chi garage cũng nhận số phiếu và số tiền, và vào thẳng phần công nợ.",
      ],
    },
  ],
};

export const FLOWS = { A: find, B: debt };
