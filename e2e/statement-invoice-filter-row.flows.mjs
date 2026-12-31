// Nội dung trang lưu đồ của `statement-invoice-filter-row.e2e.mjs`. Ảnh, thao tác và kết quả do kịch bản gắn vào.
const LANE = { id: "kt", title: "Kế toán", sub: "người đối soát" };
const MASKED = "Tên đối tác, số tài khoản và số tiền trong ảnh đã được làm mờ.";

const statement = {
  title: "Sao kê và sổ quỹ",
  lead: "Ví dụ: kế toán cần tìm các khoản chưa cấn hóa đơn của một tài khoản. Chọn điều kiện ngay trên bảng, rồi đổi sang chế độ Đối soát hóa đơn để xem phần còn phải cấn.",
  lanes: [LANE],
  phases: [
    { title: "Lọc", col: 0, span: 2, tools: ["Sao kê ngân hàng"] },
    { title: "Đối soát", col: 2, span: 1, tools: ["Chế độ xem"] },
  ],
  nodes: [
    {
      id: "account",
      col: 0,
      lane: "kt",
      title: "Chọn tài khoản",
      result: "Bảng chỉ còn giao dịch của tài khoản đó",
      detail: `Tab Sổ quỹ có ô Sổ quỹ ở cùng vị trí. ${MASKED}`,
    },
    {
      id: "netoff",
      col: 1,
      lane: "kt",
      title: "Lọc Chưa cấn",
      result: "Còn các giao dịch chưa cấn trừ hóa đơn",
      detail: `Bấm dấu x trên một bộ lọc để bỏ riêng điều kiện đó. ${MASKED}`,
    },
    {
      id: "reconcile",
      col: 2,
      lane: "kt",
      title: "Đổi sang Đối soát hóa đơn",
      result: "Hiện cột hóa đơn, cấn trừ và phần chưa cấn",
      detail: `Tải lại trang vẫn giữ chế độ xem và bộ lọc. ${MASKED}`,
    },
  ],
  edges: [
    { from: "account", to: "netoff" },
    { from: "netoff", to: "reconcile" },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Người đã tự ẩn hoặc sắp cột từ trước thì bảng mở ở Tất cả cột, giữ nguyên phần đã chỉnh.",
        "Dropdown chế độ xem chỉ có trên máy tính.",
      ],
    },
  ],
};

const invoice = {
  title: "Hóa đơn",
  lead: "Ví dụ: kế toán lọc hóa đơn mới trong danh sách, sau đó xem tiếp theo dòng hàng. Mỗi cách xem có hàng bộ lọc riêng.",
  lanes: [LANE],
  phases: [
    { title: "Danh sách", col: 0, span: 1, tools: ["Theo hóa đơn"] },
    {
      title: "Chi tiết hàng",
      col: 1,
      span: 2,
      tools: ["Theo dòng hàng", "Theo mặt hàng"],
    },
  ],
  nodes: [
    {
      id: "status",
      col: 0,
      lane: "kt",
      title: "Lọc Trạng thái HĐ",
      result: "Bảng chỉ còn hóa đơn đúng trạng thái",
      detail: `Ngày lập và Hạch toán nằm cùng hàng. ${MASKED}`,
    },
    {
      id: "lines",
      col: 1,
      lane: "kt",
      title: "Xem theo dòng hàng",
      result: "Có bộ lọc Ngày lập và Trạng thái HĐ",
      detail: `Bộ lọc của từng cách xem độc lập với nhau. ${MASKED}`,
    },
    {
      id: "items",
      col: 2,
      lane: "kt",
      title: "Xem theo mặt hàng",
      result: "Có bộ lọc Ngày HĐ gần nhất",
      detail: `Hóa đơn bán ra có đủ ba cách xem như mua vào. ${MASKED}`,
    },
  ],
  edges: [
    { from: "status", to: "lines" },
    { from: "lines", to: "items" },
  ],
};

export const FLOWS = { A: statement, B: invoice };
