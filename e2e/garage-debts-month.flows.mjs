// Nội dung trang lưu đồ của `garage-debts-month.e2e.mjs`: làn, ô, mũi tên, bảng ví dụ.
// Ảnh, thao tác và kết quả kiểm tra do kịch bản gắn vào lúc chạy.
const ACC = {
  id: "acc",
  title: "Kế toán garage",
  sub: "người theo dõi thu nợ",
};
const MASKED = "Biển số, tên và số tiền trong ảnh đã được làm mờ.";

const month = {
  title: "Xem phải thu theo tháng",
  lead: "Ví dụ đi suốt trang: kế toán muốn biết mỗi tháng còn phải thu bao nhiêu, và phiếu nào của tháng đó chưa thu xong. Mở Công nợ phải thu, chọn xem theo Tháng, bấm vào tháng để ra danh sách phiếu.",
  lanes: [ACC],
  phases: [
    { title: "Chọn cách xem", col: 0, tools: ["Thu chi & công nợ"] },
    { title: "Xem từng tháng", col: 1, tools: ["Bảng theo tháng"] },
    { title: "Xem phiếu", col: 2, span: 2, tools: ["Ngăn bên phải"] },
  ],
  nodes: [
    {
      id: "choose",
      col: 0,
      lane: "acc",
      title: "Chọn xem theo Tháng",
      result: "Bảng đổi sang mỗi dòng một tháng",
      detail: `Lựa chọn này chỉ có ở Công nợ phải thu. ${MASKED}`,
    },
    {
      id: "months",
      col: 1,
      lane: "acc",
      title: "Bấm vào một tháng",
      result: "Mở danh sách phiếu của tháng",
      detail: `Tháng tính theo ngày tính nợ của phiếu, không theo ngày thu tiền. ${MASKED}`,
    },
    {
      id: "unpaid",
      col: 2,
      lane: "acc",
      title: "Xem phiếu chưa thu xong",
      result: "Cộng lại bằng số còn phải thu của tháng",
      detail: `Phiếu đã thu đủ được ẩn sẵn. ${MASKED}`,
    },
    {
      id: "all",
      col: 3,
      lane: "acc",
      title: "Xem cả phiếu đã thu đủ",
      result: "Đủ mọi phiếu của tháng",
      detail: `Muốn lập phiếu thu thì mở menu ở dòng phiếu. ${MASKED}`,
    },
  ],
  edges: [
    { from: "choose", to: "months" },
    { from: "months", to: "unpaid" },
    { from: "unpaid", to: "all" },
  ],
  tables: [
    {
      title: "Ví dụ tháng 08/2026 (số ví dụ)",
      head: ["Phiếu", "Phải thu", "Đã thu", "Còn lại", "Hiện khi mở tháng"],
      rows: [
        ["Phiếu 1", "15 triệu", "15 triệu", "0", "Ẩn, chọn Tất cả mới thấy"],
        ["Phiếu 2", "11 triệu", "2 triệu", "9 triệu", "Có"],
        ["Phiếu 3", "6 triệu", "3 triệu", "3 triệu", "Có"],
      ],
    },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Phiếu tháng 8 thu tiền trong tháng 9 vẫn nằm ở tháng 8.",
        "Tháng đã thu đủ sẽ ẩn khi đang chọn Còn nợ; chọn Tất cả để hiện đủ các tháng.",
        "Công nợ phải trả và Tổng quan không có cách xem theo tháng, hai nơi này vẫn xem theo Xe.",
        "Dòng tháng không có Tạo phiếu thu vì một tháng gồm nhiều xe; tạo từ từng phiếu bên trong.",
      ],
    },
  ],
};

export const FLOWS = { A: month };
