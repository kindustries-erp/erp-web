// Nội dung trang lưu đồ của `toolbar-compact-v2.e2e.mjs`. Ảnh, thao tác và kết quả do kịch bản gắn vào.
const LANE = { id: "kt", title: "Kế toán", sub: "người xem hóa đơn, sao kê" };
const MASKED = "Tên đối tác, số tài khoản và số tiền trong ảnh đã được làm mờ.";

const invoices = {
  title: "Hóa đơn: ba nút cách xem",
  lead: "Ví dụ: kế toán đang xem hóa đơn mua vào theo từng hóa đơn, muốn chuyển sang xem từng dòng hàng.",
  lanes: [LANE],
  phases: [{ title: "Xem hóa đơn", col: 0, span: 2, tools: ["Hóa đơn"] }],
  nodes: [
    {
      id: "invoices",
      col: 0,
      lane: "kt",
      title: "Mở Hóa đơn mua vào",
      result: "Chỉ nút Theo hóa đơn có chữ",
      detail: `Hai nút kia còn biểu tượng, rê chuột vào để xem tên. ${MASKED}`,
    },
    {
      id: "lines",
      col: 1,
      lane: "kt",
      title: "Bấm biểu tượng danh sách",
      result: "Nút này hiện chữ Theo dòng hàng, nút cũ thu lại",
      detail: `Bảng chuyển sang danh sách dòng hàng. ${MASKED}`,
    },
  ],
  edges: [{ from: "invoices", to: "lines" }],
};

const statement = {
  title: "Sao kê: ô tìm kiếm, tài khoản, ngày giờ, mã giao dịch",
  lead: "Ví dụ: kế toán tìm một giao dịch theo diễn giải. Bấm vào ô tìm kiếm, các nút bên cạnh đứng yên.",
  lanes: [LANE],
  phases: [{ title: "Sao kê ngân hàng", col: 0, span: 2, tools: ["Sao kê"] }],
  nodes: [
    {
      id: "bank",
      col: 0,
      lane: "kt",
      title: "Mở Sao kê ngân hàng",
      result: "Ô tài khoản rộng bằng ô tìm kiếm, ngày giờ trên một dòng",
      detail: `Cột Mã giao dịch hiện trọn mã 18 ký tự. ${MASKED}`,
    },
    {
      id: "search",
      col: 1,
      lane: "kt",
      title: "Bấm vào ô tìm kiếm",
      result: "Ô giữ 160px, không giãn",
      detail:
        "Phím tắt Ctrl F vẫn đưa con trỏ vào ô này. Chữ gợi ý đầy đủ và phím tắt nằm trong chú thích khi rê chuột.",
    },
  ],
  edges: [{ from: "bank", to: "search" }],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Đã tự kéo độ rộng cột thì bảng giữ độ rộng đó. Mở Tùy chỉnh cột, bấm Khôi phục để theo độ rộng mới.",
        "Tên tài khoản dài thì bị cắt bằng dấu ba chấm, rê chuột vào để xem đủ.",
        "Mã giao dịch dài hơn 18 ký tự vẫn có thể bị cắt.",
      ],
    },
  ],
};

export const FLOWS = { A: invoices, B: statement };
