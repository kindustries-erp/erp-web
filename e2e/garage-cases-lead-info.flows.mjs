// Nội dung trang lưu đồ của `garage-cases-lead-info.e2e.mjs`. Ảnh, thao tác và kết quả do kịch bản gắn vào.
const ADV = {
  id: "adv",
  title: "Cố vấn, kế toán garage",
  sub: "người xem danh sách phiếu",
};
const MASKED =
  "Biển số và tên khách trong ảnh là ví dụ, số tiền đã được làm mờ.";

const lead = {
  title: "Xem cột tiền mà vẫn biết là phiếu nào",
  lead: "Ví dụ đi suốt trang: kế toán cuộn sang cột tiền để dò số. Mép trái mỗi dòng luôn hiện số chứng từ, biển số, khách hàng. Sau đó kế toán đổi khách hàng thành trạng thái cho hợp việc của mình.",
  lanes: [ADV],
  phases: [
    { title: "Xem", col: 0, span: 1, tools: ["Phiếu dịch vụ"] },
    { title: "Chọn thông tin", col: 1, span: 2, tools: ["Cài đặt bảng"] },
    { title: "Dùng", col: 3, span: 1, tools: ["Phiếu dịch vụ"] },
  ],
  nodes: [
    {
      id: "scroll",
      col: 0,
      lane: "adv",
      title: "Cuộn bảng sang phải",
      result: "Khối thông tin hiện ở mép trái mọi dòng",
      detail: `Khối đứng yên khi cuộn, cuộn về đầu bảng thì tự ẩn. ${MASKED}`,
    },
    {
      id: "open",
      col: 1,
      lane: "adv",
      title: "Mở ngăn Bộ lọc",
      result: "Thấy tab Chế độ xem, trong đó có mục Thông tin nổi bên trái",
      detail: "Cài đặt này áp dụng cho bảng đang mở.",
    },
    {
      id: "pick",
      col: 2,
      lane: "adv",
      title: "Đổi thông tin cần xem",
      result: "Bảng đổi ngay, không cần bấm lưu",
      detail:
        "Đang chọn đủ 3 thì các ô còn lại bị khóa, nên bỏ một ô trước rồi chọn ô khác. Bỏ hết là tắt khối. Nút Về mặc định trả lại ba thông tin ban đầu.",
    },
    {
      id: "use",
      col: 3,
      lane: "adv",
      title: "Bấm vào khối để mở phiếu",
      result: "Mở chi tiết phiếu như khi bấm vào dòng",
      detail: `Bấm chuột phải cũng ra menu thao tác như bình thường. ${MASKED}`,
    },
  ],
  edges: [
    { from: "scroll", to: "open" },
    { from: "open", to: "pick" },
    { from: "pick", to: "use" },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Lựa chọn lưu theo tài khoản, tải lại trang hoặc đăng nhập máy khác vẫn còn.",
        "Tab Phiếu dịch vụ và tab Phiếu dịch vụ OJ chọn riêng.",
        "Cột đang ẩn trong chế độ xem vẫn chọn được.",
        "Điện thoại xem dạng thẻ, không cuộn ngang nên không có khối này.",
      ],
    },
  ],
};

export const FLOWS = { A: lead };
