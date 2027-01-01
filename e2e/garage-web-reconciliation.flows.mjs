// Nội dung trang lưu đồ của `garage-web-reconciliation.e2e.mjs`. Ảnh, thao tác và kết quả do kịch bản gắn vào lúc chạy.
const ACC = { id: "acc", title: "Kế toán garage", sub: "người đối soát" };
const SYSTEM = { id: "sys", title: "Hệ thống tự làm", auto: true };

const work = {
  title: "Đối soát trên web",
  lead: "Ví dụ đi suốt trang: phiếu xe bảo hiểm có hai khoản phải thu. Khách đã chuyển khoản nhưng chưa có phiếu thu; bảo hiểm mới có hóa đơn, chưa trả tiền.",
  lanes: [ACC, SYSTEM],
  phases: [
    { title: "Mở trang", col: 0, tools: ["Đối soát thu chi & hóa đơn"] },
    { title: "Điền", col: 1, span: 2, tools: ["Ô nền vàng"] },
    { title: "Kiểm tra và ghi", col: 3, span: 2, tools: ["Xem trước"] },
    { title: "Kiểm lại", col: 5, tools: ["Cùng trang"] },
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
      id: "sheet",
      col: 2,
      lane: "acc",
      title: "Thao tác như Bảng tính",
      result: "Điền nhiều ô một lúc",
      detail:
        "Chọn vùng rồi Ctrl+D chép xuống, hoặc kéo nút vuông ở góc ô. Ô tiền gõ được phép tính ở thanh nhập. Nút Hoàn tác ở thanh trên trả lại từng bước.",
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
      col: 3,
      lane: "acc",
      title: "Bấm Kiểm tra, xem trước",
      result: "Thấy từng phiếu sẽ tạo",
      detail:
        "Số trong nút là số hàng đã điền. Hàng có cảnh báo không được chọn sẵn.",
    },
    {
      id: "write",
      col: 4,
      lane: "sys",
      kind: "auto",
      title: "Ghi một lần",
      result: "Đủ hết hoặc không ghi gì",
      detail:
        "Tạo phiếu thu trừ đúng khoản, gắn sao kê, cấn hóa đơn. Thu chi của phiếu đã đổi sau lúc xem trước thì hệ thống không ghi.",
    },
    {
      id: "after",
      col: 5,
      lane: "acc",
      title: "Xem số liệu mới",
      result: "Hàng vừa ghi thành Khớp",
      detail: "Trang tự lấy lại số liệu, các ô đã ghi được bỏ khỏi nháp.",
    },
  ],
  edges: [
    { from: "open", to: "fill" },
    { from: "fill", to: "draft", fromSide: "b", toSide: "t" },
    { from: "fill", to: "sheet" },
    { from: "sheet", to: "check" },
    { from: "check", to: "write", toSide: "l" },
    { from: "write", to: "after", toSide: "b" },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Một hạng mục trả nhiều lần: bấm Thêm hàng, chọn cùng Mã PDV, Hạng mục, Đối tượng.",
        "Dùng phím như Excel: Shift+mũi tên chọn vùng, Ctrl+C và Ctrl+V, Ctrl+D chép xuống, Ctrl+Z hoàn tác. Bấm nút bàn phím ở thanh trên để xem đủ.",
        "Trang trông và dùng như Bảng tính cá nhân: bấm chữ cột hoặc số dòng để chọn cả cột, cả hàng; kéo nút vuông ở góc ô để chép; chuột phải có Sao chép, Cắt, Dán; kéo mép cột đổi độ rộng.",
        "Ô tiền nhận phép tính số, ví dụ =1200000+300000. Trang lưu kết quả, không lưu phép tính, và không nhận địa chỉ ô như A1.",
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

const copy = {
  title: "Mở số liệu thành bảng tính",
  lead: "Ví dụ: muốn cộng số tiền theo từng đối tượng mà không đụng tới đối soát.",
  lanes: [ACC],
  phases: [
    { title: "Trang đối soát", col: 0, tools: ["Mở thành bảng tính"] },
    { title: "Bảng tính cá nhân", col: 1, tools: ["Nút Pivot"] },
  ],
  nodes: [
    {
      id: "copy",
      col: 0,
      lane: "acc",
      title: "Tạo bản sao",
      result: "Bảng tính mới ở tab khác",
      detail:
        "Chép các hàng đang hiện theo bộ lọc, kèm ô đã điền. Tên bảng tính có ngày giờ tạo. Chỉ người tạo thấy.",
    },
    {
      id: "pivot",
      col: 1,
      lane: "acc",
      title: "Lập pivot trên bản sao",
      result: "Tổng hợp theo cột tùy chọn",
      detail:
        "Sửa ở bảng tính không đổi số liệu đối soát. Cần số mới thì quay lại trang đối soát và tạo bản sao khác.",
    },
  ],
  edges: [{ from: "copy", to: "pivot" }],
};

const view = {
  title: "Lọc, ẩn cột, ghi chú riêng",
  lead: "Ví dụ: chỉ muốn xem khoản khách trả và ghi nhớ việc phải hỏi lại.",
  lanes: [ACC],
  phases: [
    { title: "Lọc", col: 0, tools: ["Tên cột"] },
    { title: "Cột", col: 1, tools: ["Chuột phải"] },
    { title: "Ghi chú", col: 2, tools: ["Ghi chú riêng"] },
    { title: "Tải file", col: 3, tools: ["Tải xuống"] },
  ],
  nodes: [
    {
      id: "filter",
      col: 0,
      lane: "acc",
      title: "Lọc theo cột",
      result: "Thấy đang lọc gì, còn bao nhiêu hàng",
      detail:
        "Tích giá trị, đặt khoảng tiền hoặc khoảng ngày; có cả ô trống. Chuột phải vào một ô để lọc theo đúng giá trị đó. Hàng vừa điền ở lại tới khi đổi bộ lọc.",
    },
    {
      id: "columns",
      col: 1,
      lane: "acc",
      title: "Ẩn cột không cần",
      result: "Máy này nhớ cho lần sau",
      detail:
        "Không ẩn được STT và Mã PDV. Cột ẩn mà có ô đã điền thì nút báo rõ.",
    },
    {
      id: "memo",
      col: 2,
      lane: "acc",
      title: "Ghi chú riêng",
      result: "Chỉ mình xem, không vào phiếu",
      detail:
        "Điền được ở mọi hàng, kể cả hàng đã có phiếu. Ghi chú thuộc đúng kỳ đang mở và còn sau khi ghi.",
    },
    {
      id: "download",
      col: 3,
      lane: "acc",
      title: "Tải Excel, CSV, PDF",
      result: "Đúng phần đang hiện",
      detail:
        "Theo bộ lọc và cột đang hiện, kèm ô đã điền. PDF có hàng tổng. File này để xem; muốn điền rồi nạp lại thì dùng Đối soát bằng file Excel.",
    },
  ],
  edges: [
    { from: "filter", to: "columns" },
    { from: "columns", to: "memo" },
    { from: "memo", to: "download" },
  ],
  lists: [
    {
      title: "Đọc bảng",
      items: [
        "Thu chữ xanh lá mũi tên xuống, chi chữ đỏ mũi tên lên, tiền nằm ở hai cột riêng.",
        "Hàng tổng nằm ngay dưới tên cột. Cột dùng chung như Tiền sao kê ghi cả hai tổng.",
      ],
    },
  ],
};

export const FLOWS = { A: work, D: view, B: undo, C: copy };
