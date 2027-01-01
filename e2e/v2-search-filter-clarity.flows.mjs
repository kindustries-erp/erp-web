// Nội dung trang lưu đồ của `v2-search-filter-clarity.e2e.mjs`. Ảnh, thao tác và kết quả do kịch bản gắn vào.
const ADV = {
  id: "adv",
  title: "Cố vấn, kế toán garage",
  sub: "người tìm phiếu",
};
const MASKED = "Biển số, tên khách và số tiền trong ảnh đã được làm mờ.";

const search = {
  title: "Tìm phiếu rồi lọc cột",
  lead: "Ví dụ: cố vấn gõ biển số để tìm phiếu, sau đó lọc theo trạng thái. Từ khóa và bộ lọc cùng áp dụng, bảng luôn cho thấy đang có những điều kiện nào.",
  lanes: [ADV],
  phases: [
    { title: "Tìm", col: 0, span: 2, tools: ["Phiếu dịch vụ"] },
    { title: "Khi không có dòng nào", col: 2, span: 2, tools: ["Bảng"] },
  ],
  nodes: [
    {
      id: "keyword",
      col: 0,
      lane: "adv",
      title: "Gõ từ khóa",
      result: "Từ khóa hiện thành một điều kiện cạnh Kỳ và Trạng thái",
      detail: `Bấm dấu x trên điều kiện Từ khóa để xóa, bộ lọc khác giữ nguyên. ${MASKED}`,
    },
    {
      id: "popup",
      col: 1,
      lane: "adv",
      title: "Mở bộ lọc Trạng thái",
      result: "Chỉ còn trạng thái có trong kết quả tìm",
      detail: `Xóa từ khóa thì bộ lọc hiện đủ trạng thái trở lại. ${MASKED}`,
    },
    {
      id: "empty",
      col: 2,
      lane: "adv",
      title: "Lọc trước rồi mới tìm",
      result: "Bảng nêu các điều kiện đang vướng và cho gỡ từng cái",
      detail: `Bỏ tất cả bộ lọc vẫn giữ lại từ khóa. ${MASKED}`,
    },
    {
      id: "period",
      col: 3,
      lane: "adv",
      title: "Tìm phiếu của tháng trước",
      result: "Bấm Bỏ lọc Kỳ thì ra phiếu, từ khóa còn nguyên",
      detail: `Danh sách mặc định chỉ xem tháng này nên phiếu cũ không hiện ngay. ${MASKED}`,
    },
  ],
  edges: [
    { from: "keyword", to: "popup" },
    { from: "popup", to: "empty" },
    { from: "empty", to: "period" },
  ],
  tables: [
    {
      title: "Bấm nút nào thì mất điều kiện nào (ví dụ)",
      head: ["Nút", "Từ khóa", "Kỳ", "Trạng thái"],
      rows: [
        ["Xóa từ khóa", "Mất", "Còn", "Còn"],
        ["Bỏ lọc Kỳ", "Còn", "Mất", "Còn"],
        ["Bỏ tất cả bộ lọc", "Còn", "Mất", "Mất"],
      ],
    },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Bảng trống mà không có điều kiện nào thì vẫn ghi Không có phiếu dịch vụ nào.",
        "Các bảng V2 khác cũng có thông báo này. Riêng bộ lọc theo từ khóa hiện chỉ có ở Phiếu dịch vụ và OJ.",
      ],
    },
  ],
};

export const FLOWS = { A: search };
