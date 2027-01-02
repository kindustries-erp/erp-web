// Nội dung trang lưu đồ của `garage-web-reconciliation.e2e.mjs`. Ảnh, thao tác và kết quả do kịch bản gắn vào lúc chạy.
const ACC = { id: "acc", title: "Kế toán garage", sub: "người đối soát" };
const BUTTON = "Đối soát thu chi & hóa đơn";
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
      result:
        "Sáu sheet: đối soát, thông tin phiếu, thu chi, hóa đơn ra, vào, sao kê",
      detail:
        "Mở từ một phiếu thì trang chỉ có phiếu đó. Muốn cả tháng hay cả năm thì mở từ menu của danh sách. Trang mở ở tab trình duyệt mới, tải lại không mất chỗ.",
    },
    {
      id: "fill",
      col: 1,
      lane: "acc",
      title: "Điền ô nền vàng",
      result: "Kết luận và tổng đổi ngay",
      detail:
        "Hạng mục chưa có phiếu thu, chi thì điền Ngày, Số tiền, Phương thức. Mã sao kê và mã hóa đơn chọn từ danh sách còn tiền của cả năm và ba tháng cuối năm trước, cùng đối tượng đứng trước. Chứng từ phiếu khác đã dùng thì ghi rõ còn bao nhiêu, đang ở phiếu nào. Bấm một lần để chọn, bấm đúp hoặc gõ thẳng để sửa.",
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
        "Số tiền, ngày, phương thức của phiếu đã ghi không sửa trên bảng: chuột phải, chọn Mở phiếu dịch vụ để sửa.",
      ],
    },
  ],
};

const undo = {
  title: "Xem lại, hoàn tác, so sánh",
  lead: "Ví dụ: vừa ghi xong thì phát hiện nhầm phiếu.",
  lanes: [ACC],
  phases: [
    { title: "Xem lại", col: 0, tools: ["Nút Lịch sử"] },
    { title: "Hoàn tác", col: 1, tools: ["Menu của lần ghi"] },
    { title: "So sánh", col: 2, tools: ["So sánh 2 lần"] },
  ],
  nodes: [
    {
      id: "view",
      col: 0,
      lane: "acc",
      title: "Xem lại lần ghi",
      result: "Từng dòng: trước khi ghi, đã ghi",
      detail:
        "Nút Lịch sử, mở menu của lần ghi rồi bấm Xem. Xem được cả các lần cũ và lần đã hoàn tác. Dòng nào bị bỏ qua thì ghi Không ghi.",
    },
    {
      id: "revert",
      col: 1,
      lane: "acc",
      title: "Chọn Hoàn tác",
      result: "Công nợ về như trước khi ghi",
      detail:
        "Nút Lịch sử ở trang đối soát, hoặc ở ngăn chọn kỳ. Cột Nguồn ghi Web; các lần cũ làm bằng file ghi Excel. Hoàn tác hủy phiếu thu, gỡ chứng từ lần đó thêm, gắn lại chứng từ lần đó đổi hoặc gỡ.",
    },
    {
      id: "compare",
      col: 2,
      lane: "acc",
      title: "So sánh hai lần ghi",
      result: "Chỉ hiện dòng khác nhau",
      detail:
        "Tích hai lần rồi bấm So sánh 2 lần, hoặc bấm So với lần trước ở menu. Số liệu tính cả các lần ghi ở giữa; dòng có người sửa ở màn khác thì được đánh dấu.",
    },
  ],
  edges: [
    { from: "view", to: "revert" },
    { from: "revert", to: "compare" },
  ],
};

const copy = {
  title: "Mở số liệu thành bảng tính",
  lead: "Ví dụ: muốn cộng số tiền theo từng đối tượng mà không đụng tới đối soát.",
  lanes: [ACC],
  phases: [
    { title: "Ô tự tính", col: 0, tools: ["Thanh nhập"] },
    { title: "Trang đối soát", col: 1, tools: ["Mở thành bảng tính"] },
    { title: "Bảng tính cá nhân", col: 2, tools: ["Thanh công thức"] },
    { title: "Pivot", col: 3, tools: ["Nút Pivot"] },
  ],
  nodes: [
    {
      id: "page",
      col: 0,
      lane: "acc",
      title: "Xem công thức trên trang",
      result: "Thanh nhập hiện công thức như Excel",
      detail:
        "Bấm ô Còn phải thu, Kết luận hay ô tự tính khác. Tên trong ngoặc vuông là số nằm ở cột trang không hiện. Hàng liên quan đang bị lọc thì trang nhắc bỏ lọc.",
    },
    {
      id: "copy",
      col: 1,
      lane: "acc",
      title: "Tạo bản sao",
      result: "Bảng tính mới ở tab khác",
      detail:
        "Chép đủ hàng của mọi sheet, kèm ô đã điền; giữ điều kiện lọc, cột cố định, màu tên cột. Tên bảng tính có ngày giờ tạo. Chỉ người tạo thấy.",
    },
    {
      id: "formula",
      col: 2,
      lane: "acc",
      title: "Xem và sửa công thức",
      result: "Tổng, thuế, còn lại tự tính",
      detail:
        "Hàng tổng ở trên cùng, lọc là đổi theo. Tiền thuế, tổng tiền, đã dùng, còn lại, kết luận đều là công thức; sửa số tiền hoặc thuế suất thì các ô đó đổi ngay. Ô nào công thức ra khác trang thì giữ số của trang và có ghi chú.",
    },
    {
      id: "pivot",
      col: 3,
      lane: "acc",
      title: "Lập pivot trên bản sao",
      result: "Tổng hợp theo cột tùy chọn",
      detail:
        "Sửa ở bảng tính không đổi số liệu đối soát. Cần số mới thì quay lại trang đối soát và tạo bản sao khác.",
    },
  ],
  edges: [
    { from: "page", to: "copy" },
    { from: "copy", to: "formula" },
    { from: "formula", to: "pivot" },
  ],
};

const view = {
  title: "Lọc, sắp cột, ghi chú riêng",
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
      title: "Ẩn, đổi chỗ, cố định cột",
      result: "Máy này nhớ cho lần sau",
      detail:
        "Đổi chỗ: chọn cột rồi kéo chữ cột, chuột phải chọn Chuyển sang trái hoặc phải, hoặc kéo trong nút Cột. Chuột phải còn có Cố định tới cột này. Không ẩn được STT và Mã PDV. Cột ẩn mà có ô đã điền thì nút báo rõ.",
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
      result: "Excel có công thức",
      detail:
        "Excel có đủ các sheet kèm công thức, hàng đang bị lọc nằm trong file ở dạng ẩn. CSV và PDF chỉ gồm phần đang hiện. Không nạp lại file vào hệ thống được.",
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
        "Cột Chênh lệch bằng phải thu trừ phải trả: hàng chi mang dấu âm, hàng tổng là số ròng.",
        "Mở trang là dùng được mũi tên ngay. Chuyển sheet bằng Alt+↓ và Alt+↑, hoặc Ctrl+Shift+PageDown và Ctrl+Shift+PageUp.",
        "Ba sheet hóa đơn và sao kê có nút Cả năm, Trong kỳ.",
        "Hàng tổng nằm ngay dưới tên cột. Cột dùng chung như Tiền sao kê ghi cả hai tổng.",
      ],
    },
  ],
};

const period = {
  title: "Mở cả kỳ",
  lead: "Ví dụ: đầu tháng mở tháng trước để đối soát, làm dở thì hôm sau làm tiếp.",
  lanes: [ACC],
  phases: [{ title: "Ngăn chọn kỳ", col: 0, tools: [BUTTON] }],
  nodes: [
    {
      id: "period",
      col: 0,
      lane: "acc",
      title: "Bấm kỳ cần đối soát",
      result: "Trang đối soát mở ở tab mới",
      detail:
        "Tháng này, Tháng trước, Cả năm, hoặc Kỳ khác để chọn tháng, năm, khoảng ngày. Mỗi kỳ tối đa 2.000 phiếu. Phần Đang điền dở cho biết kỳ nào còn hàng chưa ghi.",
    },
  ],
  edges: [],
};

const fix = {
  title: "Sửa hàng đã đối soát",
  lead: "Ví dụ: phiếu thu đã gắn nhầm dòng sao kê, cần gỡ hoặc đổi sang dòng khác.",
  lanes: [ACC],
  phases: [
    { title: "Chọn hàng", col: 0, tools: ["Thẻ thông tin"] },
    { title: "Đổi hoặc gỡ", col: 1, tools: ["Ô mã đã gắn"] },
    { title: "Kiểm lại", col: 2, tools: ["Hàng đã sửa", "Kiểm tra"] },
    { title: "Sai chỗ khác", col: 3, tools: ["Chuột phải"] },
  ],
  nodes: [
    {
      id: "card",
      col: 0,
      lane: "acc",
      title: "Đứng ở ô cần sửa",
      result: "Thấy đủ thông tin, không phải cuộn",
      detail:
        "Thẻ ghi phải thu, phải trả, mã thu chi, sao kê, hóa đơn và tổng cả phiếu. Tắt bật bằng nút Thẻ thông tin ở thanh trên.",
    },
    {
      id: "change",
      col: 1,
      lane: "acc",
      title: "Đổi mã hoặc gỡ",
      result: "Mới là nháp, chưa ghi",
      detail:
        "Làm được với cả sao kê và hóa đơn đã gắn từ màn khác. Dán hoặc xóa cả vùng thì trang bỏ qua ô đã có chứng từ, chỉ đổi khi chọn đúng một ô.",
    },
    {
      id: "edited",
      col: 2,
      lane: "acc",
      title: "Xem lại hàng đã sửa",
      result: "Kiểm tra ghi rõ đổi gì, gỡ gì",
      detail:
        "Hàng đã sửa có nền cam, rê chuột vào ô thấy giá trị cũ. Ghi nhầm thì vào Lịch sử, Hoàn tác để gắn lại chứng từ cũ.",
    },
    {
      id: "reset",
      col: 3,
      lane: "acc",
      title: "Mở phiếu hoặc bỏ thay đổi",
      result: "Sửa xong trang tự lấy số liệu mới",
      detail:
        "Số tiền, ngày, phương thức sửa ở phiếu dịch vụ. Quay lại trang đối soát thì các ô đã điền vẫn còn.",
    },
  ],
  edges: [
    { from: "card", to: "change" },
    { from: "change", to: "edited" },
    { from: "edited", to: "reset" },
  ],
};

export const FLOWS = {
  F: period,
  A: work,
  E: fix,
  D: view,
  B: undo,
  C: copy,
};
