// Nội dung trang lưu đồ của `cashflow-kind-column.e2e.mjs`. Ảnh, thao tác và kết quả do kịch bản gắn vào.
const LANE = { id: "kt", title: "Kế toán", sub: "người xem dòng tiền" };
const MASKED = "Tên đối tác, số tài khoản và số tiền trong ảnh đã được làm mờ.";

const statement = {
  title: "Sao kê và sổ quỹ",
  lead: "Ví dụ: kế toán cần xem riêng các khoản chi trong tháng. Mở bảng, lọc cột Loại là Chi, dòng tổng ra luôn tổng chi.",
  lanes: [LANE],
  phases: [
    { title: "Mở bảng", col: 0, span: 1, tools: ["Sao kê ngân hàng"] },
    { title: "Lọc", col: 1, span: 2, tools: ["Tiêu đề cột Loại"] },
  ],
  nodes: [
    {
      id: "open",
      col: 0,
      lane: "kt",
      title: "Mở Sao kê",
      result: "Cột Loại đứng đầu bảng, Thu màu xanh, Chi màu đỏ",
      detail: `Cột này có ở cả ba chế độ xem và ở tab Sổ quỹ. ${MASKED}`,
    },
    {
      id: "filter",
      col: 1,
      lane: "kt",
      title: "Lọc cột Loại",
      result: "Chọn được Thu hoặc Chi",
      detail: "Bộ lọc này cũng có trong ngăn Bộ lọc.",
    },
    {
      id: "paid",
      col: 2,
      lane: "kt",
      title: "Xem các khoản chi",
      result: "Bảng và dòng tổng chỉ còn khoản chi",
      detail: `Bộ lọc Loại dùng chung với Kỳ đang chọn. ${MASKED}`,
    },
  ],
  edges: [
    { from: "open", to: "filter" },
    { from: "filter", to: "paid" },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Đã tự kéo thứ tự cột thì bảng giữ thứ tự đó, cột Loại nằm cuối bảng. Mở Tùy chỉnh cột, bấm Khôi phục để theo thứ tự mới.",
        "Sổ quỹ chưa có khoản chi nào thì lọc Chi sẽ báo không có dòng khớp.",
      ],
    },
  ],
};

const garage = {
  title: "Thu chi garage",
  lead: "Ví dụ: kế toán xem một phiếu đã thu hay đã chi. Hai cột Trạng thái và Loại nằm cạnh nhau ở đầu bảng.",
  lanes: [LANE],
  phases: [{ title: "Mở bảng", col: 0, span: 1, tools: ["Thu chi"] }],
  nodes: [
    {
      id: "open",
      col: 0,
      lane: "kt",
      title: "Mở Thu chi",
      result: "Trạng thái, Loại, Mã phiếu, Ngày",
      detail: `Loại vẫn đủ Thu, Chi, Dự thu, Dự chi. ${MASKED}`,
    },
  ],
  edges: [],
};

export const FLOWS = { A: statement, B: garage };
