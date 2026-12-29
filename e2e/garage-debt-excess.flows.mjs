// Nội dung trang lưu đồ của `garage-debt-excess.e2e.mjs`: làn, ô, mũi tên, bảng ví dụ.
// Ảnh, thao tác và kết quả kiểm tra do kịch bản gắn vào lúc chạy.
const ACC = { id: "acc", title: "Kế toán garage", sub: "người xem công nợ" };
const SYSTEM = { id: "sys", title: "Hệ thống tự làm", auto: true };
const MASKED = "Biển số, tên và số tiền trong ảnh đã được làm mờ.";

const excess = {
  title: "Tìm phiếu thu, chi vượt",
  lead: "Ví dụ đi suốt trang: kế toán muốn biết phiếu nào đã chi cho nhà cung cấp nhiều hơn số phải trả. Mở Tổng quan, bấm thẻ Chi vượt phần NCC, tìm phiếu rồi kiểm lại khoản chi.",
  lanes: [ACC, SYSTEM],
  phases: [
    { title: "Mở Tổng quan", col: 0, span: 2, tools: ["Thu chi & công nợ"] },
    { title: "Xem danh sách", col: 2, span: 2, tools: ["Ngăn bên phải"] },
    { title: "Kiểm lại", col: 4, tools: ["Ngăn bên phải"] },
  ],
  nodes: [
    {
      id: "calc",
      col: 0,
      lane: "sys",
      kind: "auto",
      title: "Tính từng khoản nợ",
      result: "Ba số: thu dư, chi dư, chi vượt NCC",
      detail:
        "Dư ở khoản này không bù cho thiếu ở khoản khác. Số tính theo chi nhánh đang chọn; không chọn thì gồm mọi chi nhánh.",
    },
    {
      id: "cards",
      col: 1,
      lane: "acc",
      title: "Bấm thẻ cần xem",
      result: "Mở ngăn danh sách phiếu",
      detail: `Thẻ bằng 0 thì không bấm được. ${MASKED}`,
    },
    {
      id: "list",
      col: 2,
      lane: "acc",
      title: "Xem các phiếu",
      result: "Phiếu vượt nhiều nhất nằm trên cùng",
      detail: `Tổng ở đầu ngăn bằng đúng số trên thẻ. ${MASKED}`,
    },
    {
      id: "search",
      col: 3,
      lane: "acc",
      title: "Tìm một phiếu",
      result: "Danh sách và tổng theo từ khóa",
      detail: `Tìm được theo số phiếu, biển số và đối tượng. ${MASKED}`,
    },
    {
      id: "kind",
      col: 4,
      lane: "acc",
      title: "Kiểm lại khoản chi",
      result: "Biết khoản nào cần sửa",
      detail:
        "Trang này chỉ để xem. Hệ thống không tự chuyển phần chi vượt sang hoa hồng và không tự hoàn tiền.",
    },
  ],
  edges: [
    { from: "calc", to: "cards", toSide: "b" },
    { from: "cards", to: "list" },
    { from: "list", to: "search" },
    { from: "search", to: "kind" },
  ],
  tables: [
    {
      title: "Ba số khác nhau thế nào (số ví dụ)",
      head: ["Phiếu", "Phải thu, phải trả", "Đã thu, đã chi", "Hiện ở"],
      rows: [
        [
          "Khách trả thừa",
          "Phải thu 5 triệu",
          "Đã thu 6 triệu",
          "Thu dư 1 triệu",
        ],
        [
          "Không có hoa hồng",
          "Phải trả 3 triệu",
          "Đã chi 4 triệu",
          "Chi dư 1 triệu",
        ],
        [
          "Có hoa hồng",
          "NCC 10 triệu, hoa hồng 2 triệu",
          "Đã chi NCC 12 triệu",
          "Chi vượt phần NCC 2 triệu; hoa hồng vẫn ghi còn nợ 2 triệu",
        ],
      ],
    },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Tải lại trang hoặc gửi link cho người khác thì ngăn đang xem vẫn mở.",
        "Bấm nút Quay lại của trình duyệt thì ngăn đóng, vẫn ở Tổng quan.",
        "Số tiền trong ngăn chỉ tính các khoản đang vượt, không phải toàn bộ phiếu.",
      ],
    },
  ],
};

export const FLOWS = { A: excess };
