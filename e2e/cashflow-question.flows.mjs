// Nội dung trang lưu đồ của `cashflow-question.e2e.mjs`. Ảnh, thao tác và kết quả kiểm tra gắn vào lúc chạy.
const ACCOUNTANT = { id: "acc", title: "Kế toán", sub: "Sao kê & sổ quỹ" };
const SYSTEM = { id: "sys", title: "Hệ thống tự làm", auto: true };

const search = {
  title: "Tìm dòng tiền theo số",
  lead: "Ví dụ đi suốt trang: Công ty Mẫu A chuyển 12.500.000 ngày 15/12/2026 để trả hóa đơn C26T-45. Gõ số tiền hoặc số hóa đơn vào ô tìm là ra dòng đó. Số liệu trong ảnh là số mẫu.",
  lanes: [ACCOUNTANT],
  phases: [
    { title: "Theo số tiền", col: 0, tools: ["Ô tìm kiếm"] },
    { title: "Theo số hóa đơn", col: 1, tools: ["Ô tìm kiếm"] },
    { title: "Tìm đúng một số", col: 2, tools: ["Dấu ngoặc kép"] },
  ],
  nodes: [
    {
      id: "amount",
      col: 0,
      lane: "acc",
      title: "Gõ số tiền",
      result: "Ra dòng có số tiền chứa dãy số đó",
      detail:
        "Gõ 12.500.000, 12,500,000 hay 12500000 đều được. Cần từ 3 chữ số trở lên.",
    },
    {
      id: "invoice",
      col: 1,
      lane: "acc",
      title: "Gõ số hóa đơn",
      result: "Ra dòng đã gắn hoặc đã cấn hóa đơn đó",
      detail: "Có hay không có ký hiệu đều được, ví dụ C26T-45 hoặc 45.",
    },
    {
      id: "exact",
      col: 2,
      lane: "acc",
      title: "Đặt số trong ngoặc kép",
      result: "Chỉ còn dòng đúng số tiền đó",
      detail:
        "Gõ 500000 thì cả 1.500.000 cũng hiện, vì số này chứa 500000. Muốn đúng 500.000 thì gõ trong ngoặc kép.",
    },
  ],
  edges: [
    { from: "amount", to: "invoice" },
    { from: "invoice", to: "exact" },
  ],
  tables: [
    {
      title: "Gõ gì thì ra gì",
      head: ["Gõ", "Kết quả"],
      rows: [
        ["500000", "500.000 và 1.500.000"],
        ['"500000"', "Chỉ 500.000"],
        ["C26T-45", "Dòng gắn hóa đơn C26T-45"],
        ["C26T-45; 500000", "Dòng khớp một trong hai"],
      ],
    },
  ],
};

const chat = {
  title: "Hỏi về dòng tiền trong chat",
  lead: "Bấm nút tròn ở góc phải để hỏi một khoản đã gắn hóa đơn chưa, còn bao nhiêu chưa cấn. Chat chỉ đọc, không sửa số liệu. Số liệu trong ảnh là số mẫu.",
  lanes: [ACCOUNTANT, SYSTEM],
  phases: [
    { title: "Hỏi", col: 0, tools: ["Nút Hỏi về dòng tiền"] },
    { title: "Tra cứu", col: 1, span: 2, tools: ["Chat"] },
    { title: "Xem kết quả", col: 3, tools: ["Mở chi tiết"] },
  ],
  nodes: [
    {
      id: "ask",
      col: 0,
      lane: "acc",
      title: "Mở chat và gõ câu hỏi",
      result: "Câu hỏi được gửi đi",
      detail:
        "Trong câu cần có ít nhất một thứ để tra: số tiền, ngày, mã giao dịch, số hóa đơn hoặc tên đối tác.",
    },
    {
      id: "find",
      col: 1,
      lane: "sys",
      kind: "decision",
      title: "Nhiều dòng khớp?",
    },
    {
      id: "choose",
      col: 2,
      lane: "acc",
      title: "Chọn một dòng",
      result: "Chat tra tiếp dòng đã chọn",
      detail:
        "Hiện tối đa 10 dòng mới nhất. Nhiều hơn thì hỏi lại kèm ngày hoặc tên.",
    },
    {
      id: "answer",
      col: 3,
      lane: "acc",
      title: "Đọc trả lời, mở chi tiết",
      result: "Biết hóa đơn nào, còn bao nhiêu chưa cấn",
      detail: "Trên điện thoại, chat tự đóng để thấy phần chi tiết.",
    },
  ],
  edges: [
    { from: "ask", fromSide: "b", to: "find", toSide: "l" },
    { from: "find", fromSide: "t", to: "choose", toSide: "l", label: "Có" },
    { from: "find", to: "answer", toSide: "b", label: "Không, chỉ một dòng" },
    { from: "choose", to: "answer" },
  ],
  tables: [
    {
      title: "Chat kết luận thế nào",
      head: ["Tình trạng", "Chat nói"],
      rows: [
        ["Chưa gắn hóa đơn", "Chưa gắn hóa đơn nào"],
        ["Đã khai chờ hóa đơn", "Đang chờ hóa đơn"],
        ["Đã gắn, chưa cấn", "Đã gắn hóa đơn nhưng chưa cấn trừ"],
        ["Cấn một phần", "Còn 2.500.000 đ chưa cấn"],
        ["Cấn đủ", "Đã cấn đủ"],
        ["Chuyển nội bộ hoặc khai không hóa đơn", "Không cần hóa đơn"],
        ["Đã hủy", "Dòng tiền đã hủy"],
      ],
    },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Hỏi số tiền trong chat thì chỉ ra dòng đúng bằng số đó, khác với ô tìm kiếm.",
        "Số tiền viết kiểu nào cũng được: 12500000, 12.500.000, 12 500 000, 12500000đ, 12tr5, 12 triệu rưỡi.",
        "Có cả số tiền và ngày thì dòng phải khớp cả hai.",
        "Không thấy dòng nào: thử bỏ bớt ngày hoặc tên, hoặc đổi chi nhánh đang chọn.",
        "Chat chỉ trả lời về dòng tiền mà người hỏi có quyền xem.",
      ],
    },
  ],
};

export const FLOWS = { A: search, B: chat };
