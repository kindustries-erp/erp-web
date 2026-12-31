// Nội dung trang lưu đồ của `garage-web-reconciliation.e2e.mjs`. Ảnh, thao tác và kết quả do kịch bản gắn vào lúc chạy.
const ACC = { id: "acc", title: "Kế toán garage", sub: "người đối soát" };
const SYSTEM = { id: "sys", title: "Hệ thống tự làm", auto: true };

const work = {
  title: "Đối soát trên web",
  lead: "Ví dụ đi suốt trang: phiếu xe bảo hiểm có hai khoản phải thu. Khách đã chuyển khoản nhưng chưa có phiếu thu; bảo hiểm mới có hóa đơn, chưa trả tiền.",
  lanes: [ACC, SYSTEM],
  phases: [
    { title: "Mở trang", col: 0, tools: ["Đối soát thu chi & hóa đơn"] },
    { title: "Điền", col: 1, tools: ["Ô nền vàng"] },
    { title: "Kiểm tra và ghi", col: 2, span: 2, tools: ["Xem trước"] },
    { title: "Kiểm lại", col: 4, tools: ["Cùng trang"] },
  ],
  nodes: [
    {
      id: "open",
      col: 0,
      lane: "acc",
      title: "Mở trang đối soát",
      result: "Sáu sheet như file Excel",
      detail:
        "Mở từ một phiếu thì trang chỉ có phiếu đó. Mở từ menu của danh sách thì chọn kỳ trước. Trang mở ở tab trình duyệt mới, tải lại không mất chỗ.",
    },
    {
      id: "fill",
      col: 1,
      lane: "acc",
      title: "Điền ô nền vàng",
      result: "Kết luận và tổng đổi ngay",
      detail:
        "Hạng mục chưa có phiếu thu, chi thì điền Ngày, Số tiền, Phương thức. Mã sao kê và mã hóa đơn chọn từ danh sách còn tiền, cùng đối tượng đứng trước. Bấm một lần để chọn, bấm đúp hoặc gõ thẳng để sửa.",
    },
    {
      id: "draft",
      col: 1,
      lane: "sys",
      kind: "auto",
      title: "Tự lưu nháp",
      result: "Đóng trang mở lại vẫn còn",
      detail:
        "Nháp nằm trên máy chủ và của riêng từng người. Chưa ghi gì vào thu chi hay công nợ.",
    },
    {
      id: "check",
      col: 2,
      lane: "acc",
      title: "Bấm Kiểm tra, xem trước",
      result: "Thấy từng phiếu sẽ tạo",
      detail:
        "Số trong nút là số hàng đã điền. Hàng có cảnh báo không được chọn sẵn.",
    },
    {
      id: "write",
      col: 3,
      lane: "sys",
      kind: "auto",
      title: "Ghi một lần",
      result: "Đủ hết hoặc không ghi gì",
      detail:
        "Tạo phiếu thu trừ đúng khoản, gắn sao kê, cấn hóa đơn. Thu chi của phiếu đã đổi sau lúc xem trước thì hệ thống không ghi.",
    },
    {
      id: "after",
      col: 4,
      lane: "acc",
      title: "Xem số liệu mới",
      result: "Hàng vừa ghi thành Khớp",
      detail: "Trang tự lấy lại số liệu, các ô đã ghi được bỏ khỏi nháp.",
    },
  ],
  edges: [
    { from: "open", to: "fill" },
    { from: "fill", to: "draft", fromSide: "b", toSide: "t" },
    { from: "fill", to: "check" },
    { from: "check", to: "write", toSide: "l" },
    { from: "write", to: "after", toSide: "b" },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Một hạng mục trả nhiều lần: bấm Thêm hàng, chọn cùng Mã PDV, Hạng mục, Đối tượng.",
        "Dùng phím như Excel: Shift+mũi tên chọn vùng, Ctrl+C và Ctrl+V, Ctrl+D chép xuống, Ctrl+Z hoàn tác. Bấm nút bàn phím ở thanh trên để xem đủ.",
        "Dán vào ô chỉ xem hoặc sai kiểu thì trang bỏ qua ô đó và báo số ô bỏ qua.",
        "Bấm mã phiếu, mã thu chi, mã sao kê hoặc mã hóa đơn để nhảy tới hàng đó ở sheet khác.",
        "Vừa có phiếu mới ở trang khác: bấm Làm mới số liệu, các ô đã điền vẫn giữ.",
        "Điện thoại chỉ xem và lọc được.",
      ],
    },
    {
      title: "Trường hợp bị chặn",
      items: [
        "Mở cùng nháp ở hai tab: tab sửa sau ngừng lưu và cho tải bản mới nhất.",
        "Thu chi của phiếu đã đổi sau lúc xem trước: hệ thống không ghi, nháp vẫn còn.",
        "Chứng từ đã có thì không sửa ở đây, chỉ thêm mới.",
      ],
    },
  ],
};

const undo = {
  title: "Hoàn tác lần ghi",
  lead: "Ví dụ: vừa ghi xong thì phát hiện nhầm phiếu.",
  lanes: [ACC],
  phases: [{ title: "Lần đã ghi", col: 0, tools: ["Tab Lịch sử"] }],
  nodes: [
    {
      id: "revert",
      col: 0,
      lane: "acc",
      title: "Chọn Hoàn tác",
      result: "Công nợ về như trước khi ghi",
      detail:
        "Tab Lịch sử ở ngăn đối soát, cột Nguồn ghi Web hoặc Excel. Hoàn tác hủy phiếu thu, gỡ sao kê và hóa đơn do lần đó thêm.",
    },
  ],
  edges: [],
};

export const FLOWS = { A: work, B: undo };
