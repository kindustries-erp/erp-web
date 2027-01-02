// Nội dung trang bàn giao của `process-guide-accounting.e2e.mjs`. Ảnh, thao tác và kết quả do kịch bản gắn vào.
const use = {
  title: "Dùng trang quy trình Kế toán",
  lead: "Ví dụ đi suốt trang: Công ty ABC (mẫu) nợ 11.000.000đ theo hóa đơn 125 và vừa chuyển 8.000.000đ. Kế toán mở Quy trình › Kế toán để biết cách ghép tiền và xem khách còn nợ bao nhiêu.",
  lanes: [
    { id: "acc", title: "Kế toán", sub: "người dùng trang" },
    { id: "ci", title: "Hệ thống", sub: "tự chạy trên GitHub" },
    { id: "owner", title: "Người duyệt", sub: "xem và merge PR" },
  ],
  phases: [
    { title: "Tìm bước", col: 0, span: 2, tools: ["Quy trình › Kế toán"] },
    { title: "Làm theo", col: 2, span: 2, tools: ["Ảnh lớn", "Nút Mở trang"] },
    { title: "Giữ cho đúng", col: 4, span: 3, tools: ["GitHub"] },
  ],
  nodes: [
    {
      id: "pick",
      col: 0,
      lane: "acc",
      title: "Chọn lưu đồ",
      result: "Thấy ai làm gì, theo thứ tự nào",
      detail:
        "Có bốn lưu đồ: Bán ra và thu tiền, Mua vào và chi tiền, Sao kê và sổ quỹ, Hạch toán và báo cáo.",
    },
    {
      id: "zoom",
      col: 1,
      lane: "acc",
      title: "Bấm ô cần xem",
      result: "Mở hướng dẫn của bước đó",
    },
    {
      id: "read",
      col: 2,
      lane: "acc",
      title: "Xem hướng dẫn",
      result: "Ảnh đánh số, ví dụ, trường hợp hay gặp",
      detail: "Bấm một thao tác thì ảnh chỉ đúng chỗ đó. Dải đầu khung để nhảy tới bước khác; phím mũi tên đi lần lượt, Esc để đóng.",
    },
    {
      id: "open",
      col: 3,
      lane: "acc",
      title: "Mở trang làm việc",
      result: "Vào đúng trang, đúng tab",
      detail:
        "Thiếu quyền thì nút bị khóa và ghi rõ lý do; hướng dẫn vẫn đọc được.",
    },
    {
      id: "watch",
      col: 4,
      lane: "ci",
      kind: "auto",
      title: "Chụp lại khi code đổi",
      result: "Ảnh và tên nút lấy từ bản mới",
      detail:
        "Chạy khi các module Kế toán đổi và mỗi sáng thứ Hai. Không thấy gì khác thì không làm gì thêm.",
    },
    {
      id: "pr",
      col: 5,
      lane: "ci",
      kind: "auto",
      title: "Mở PR",
      result: "Nêu bước nào đổi, bước nào cần sửa lời",
      detail:
        "Bước không đi lại được thì trang hiện Đang cập nhật sau khi merge.",
    },
    {
      id: "merge",
      col: 6,
      lane: "owner",
      kind: "auto",
      title: "Xem và merge",
      result: "Người dùng thấy hướng dẫn mới sau khi deploy",
      detail: "Hệ thống không tự merge.",
    },
  ],
  edges: [
    { from: "pick", to: "zoom" },
    { from: "zoom", to: "read" },
    { from: "read", to: "open" },
    { from: "watch", to: "pr" },
    { from: "pr", to: "merge" },
  ],
  tables: [
    {
      title: "Khi màn hình thay đổi thì hướng dẫn ra sao",
      head: ["Thay đổi", "Hệ thống tự làm", "Cần người làm"],
      rows: [
        [
          "Đổi tên nút, đổi màu, đổi bố cục",
          "Lấy tên mới, chụp ảnh mới, mở PR",
          "Xem và merge",
        ],
        [
          "Gỡ nút hoặc đổi thứ tự bấm",
          "Đánh dấu bước Đang cập nhật, mở PR",
          "Sửa lời và kịch bản",
        ],
        [
          "Đổi cách tính ở API, màn hình giữ nguyên",
          "Cảnh báo bước nên đọc lại",
          "Đọc lại lời, sửa nếu sai",
        ],
      ],
    },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Tìm nhanh: bấm Ctrl+K, gõ “gạch nợ”, trang mở đúng bước Ghép tiền với hóa đơn.",
        "Gửi đồng nghiệp đường dẫn đang xem thì người đó mở đúng bước.",
        "Trên điện thoại không vẽ sơ đồ, các bước xếp thành danh sách từ trên xuống.",
        "Garage, VinFast và các phân hệ khác vẫn dùng sơ đồ cũ.",
      ],
    },
  ],
};

export const FLOWS = { A: use };
