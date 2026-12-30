// Nội dung trang lưu đồ của `garage-overview-dashboard.e2e.mjs`: làn, ô, mũi tên, bảng ví dụ.
// Ảnh, thao tác và kết quả kiểm tra do kịch bản gắn vào lúc chạy.
const ACC = { id: "acc", title: "Kế toán garage", sub: "người xem số" };
const SYSTEM = { id: "sys", title: "Hệ thống tự làm", auto: true };
const MASKED = "Tên và số tiền trong ảnh đã được làm mờ.";

const overview = {
  title: "Đọc trang Tổng quan",
  lead: "Ví dụ đi suốt trang: đầu ngày kế toán mở Tổng quan, xem tháng này thu chi ra sao so với tháng trước, mở các phiếu của một tháng, rồi tìm khoản nợ cần gọi trước.",
  lanes: [ACC, SYSTEM],
  phases: [
    {
      title: "Thu chi",
      col: 0,
      span: 3,
      tools: ["Tab Tổng quan, tab Thu chi"],
    },
    { title: "Công nợ", col: 3, span: 3, tools: ["Tab Tổng quan"] },
  ],
  nodes: [
    {
      id: "calc",
      col: 0,
      lane: "sys",
      kind: "auto",
      title: "Cộng số theo kỳ",
      result: "Số của kỳ và của kỳ trước",
      detail:
        "Tiền vào, tiền ra chỉ tính phiếu đã thu, đã chi, theo ngày thu chi. Tháng đang chạy thì so với cùng số ngày đầu của tháng trước.",
    },
    {
      id: "cards",
      col: 1,
      lane: "acc",
      title: "Xem thẻ thu chi",
      result: "Biết tăng hay giảm so với kỳ trước",
      detail: `Đổi kỳ ở ô ngày bên phải. Tiền ra tăng không tô màu vì chưa hẳn là xấu. ${MASKED}`,
    },
    {
      id: "month",
      col: 2,
      lane: "acc",
      title: "Bấm một tháng",
      result: "Mở tab Thu chi, đã lọc tháng đó",
      detail: `Danh sách chỉ gồm phiếu đã thu, đã chi nên tổng bằng đúng cột vừa bấm. ${MASKED}`,
    },
    {
      id: "attention",
      col: 3,
      lane: "acc",
      title: "Xem việc cần xử lý",
      result: "Mở danh sách phiếu của việc đó",
      detail: `Dòng nào bằng 0 thì không bấm được. ${MASKED}`,
    },
    {
      id: "debtMonth",
      col: 4,
      lane: "acc",
      title: "Xem nợ từng tháng",
      result: "Mở phiếu phải thu của tháng",
      detail: `Phải thu, Phải trả là số phát sinh. Các cột Còn thu, Còn trả ở dòng tổng cộng lại bằng thẻ Còn phải thu, Còn phải trả. ${MASKED}`,
    },
    {
      id: "drawer",
      col: 5,
      lane: "acc",
      title: "Mở phiếu còn nợ",
      result: "Biết phiếu nào cần đòi",
      detail: `Ngăn bên phải mặc định chỉ hiện phiếu chưa thanh toán. ${MASKED}`,
    },
  ],
  edges: [
    { from: "calc", to: "cards", toSide: "b" },
    { from: "cards", to: "month" },
    { from: "month", to: "attention" },
    { from: "attention", to: "debtMonth" },
    { from: "debtMonth", to: "drawer" },
  ],
  tables: [
    {
      title: "Hai cách tính theo tháng (số ví dụ)",
      head: ["Việc xảy ra", "Biểu đồ 12 tháng", "Bảng công nợ theo tháng"],
      rows: [
        [
          "Xe xong tháng 11, nợ 10 triệu; khách trả 10 triệu vào tháng 12",
          "Tiền vào tháng 12: 10 triệu",
          "Tháng 11: Phải thu 10 triệu, Còn thu KH 0",
        ],
      ],
    },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Kỳ trước không có phiếu thì thẻ ghi “Kỳ trước chưa có số để so”.",
        "Số công nợ là số hiện tại, không đổi khi chọn kỳ khác.",
        "Biểu tượng cạnh số ở cột Còn trả phụ tùng cho biết bao nhiêu tiền chưa rõ là phụ tùng hay gia công ngoài.",
        "Mốc tuổi nợ và tháng chỉ mở danh sách phải thu. Phải trả xem ở tab Công nợ phải trả.",
      ],
    },
  ],
};

export const FLOWS = { A: overview };
