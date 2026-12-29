// Nội dung trang lưu đồ của `garage-debts-invoice-status.e2e.mjs`: làn, ô, mũi tên, bảng ví dụ.
// Ảnh, thao tác và kết quả kiểm tra do kịch bản gắn vào lúc chạy.
const ACC = { id: "acc", title: "Kế toán garage", sub: "theo dõi nợ, hóa đơn" };
const MASKED = "Dữ liệu ngoài phiếu thử trong ảnh đã được làm mờ.";

const status = {
  title: "Xem công nợ kèm tình trạng hóa đơn",
  lead: "Ví dụ đi suốt trang: một xe bảo hiểm còn phải thu 5,4 triệu và có xuất hóa đơn. Kế toán mở Thu chi & công nợ, xem xe đã đủ hóa đơn chưa, lọc các xe còn thiếu, rồi mở từng phiếu. Khi cần so với sổ cái thì sang tab Đối chiếu sổ cái.",
  lanes: [ACC],
  phases: [
    { title: "Xem công nợ", col: 0, tools: ["Công nợ phải thu"] },
    { title: "Tìm chỗ thiếu", col: 1, span: 2, tools: ["Cột Hóa đơn"] },
    { title: "Đối chiếu", col: 3, tools: ["Đối chiếu sổ cái"] },
  ],
  nodes: [
    {
      id: "none",
      col: 0,
      lane: "acc",
      title: "Xem cột Hóa đơn",
      result: "Xe chưa có hóa đơn, còn thiếu 5,4 triệu",
      detail: `Cột nằm ngay sau Tổng phải thu. Cấn hóa đơn vẫn làm ở tab Tài chính của phiếu. ${MASKED}`,
    },
    {
      id: "filter",
      col: 1,
      lane: "acc",
      title: "Lọc xe còn thiếu",
      result: "Chỉ còn các xe thiếu hóa đơn",
      detail: `Trong ví dụ, xe vừa được cấn hóa đơn 3 triệu nên chuyển sang Thiếu. Số còn phải thu không đổi. ${MASKED}`,
    },
    {
      id: "cases",
      col: 2,
      lane: "acc",
      title: "Mở xe, xem từng phiếu",
      result: "Biết phiếu nào thiếu bao nhiêu",
      detail: `Bảng phiếu có cùng cột Hóa đơn. ${MASKED}`,
    },
    {
      id: "ledger",
      col: 3,
      lane: "acc",
      title: "Đối chiếu sổ cái",
      result: "Số dư 131/331 của chi nhánh Garage",
      detail: `Tab này thay mục Công nợ cũ trên menu Garage. Số ở đây theo bút toán nên có thể khác công nợ theo phiếu. ${MASKED}`,
    },
  ],
  edges: [
    { from: "none", to: "filter" },
    { from: "filter", to: "cases" },
    { from: "cases", to: "ledger" },
  ],
  tables: [
    {
      title: "Sáu tình trạng hóa đơn",
      head: ["Tình trạng", "Nghĩa là"],
      rows: [
        ["Chưa có", "Cần hóa đơn nhưng chưa gắn, chưa cấn hóa đơn nào"],
        [
          "Đã gắn, chưa cấn",
          "Phiếu đã gắn hóa đơn, chưa cấn số tiền vào khoản nợ",
        ],
        ["Thiếu", "Đã cấn một phần"],
        ["Đủ", "Đã cấn đủ, lệch tới 1 đồng vẫn tính là đủ"],
        ["Không cần hóa đơn", "Phiếu không xuất hóa đơn, hoặc khoản hoa hồng"],
        [
          "Cần kiểm tra",
          "Hóa đơn đã cấn bị hủy, bị thay thế, hoặc cấn vượt khoản nợ",
        ],
      ],
    },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Cấn hóa đơn không làm giảm công nợ, chỉ tiền thu chi mới giảm.",
        "Vật tư kho ở Công nợ phải trả ghi Theo dõi ở đơn mua.",
        "Người không có quyền xem hóa đơn vẫn xem được công nợ, chỉ không có cột Hóa đơn.",
      ],
    },
  ],
};

export const FLOWS = { A: status };
