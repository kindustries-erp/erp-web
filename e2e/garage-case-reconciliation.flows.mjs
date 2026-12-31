// Nội dung trang lưu đồ của `garage-case-reconciliation.e2e.mjs`: làn, ô, mũi tên, trường hợp hay gặp.
// Ảnh, thao tác và kết quả kiểm tra do kịch bản gắn vào lúc chạy.
const ACC = { id: "acc", title: "Kế toán garage", sub: "người đối soát" };
const SYSTEM = { id: "sys", title: "Hệ thống tự làm", auto: true };

const work = {
  title: "Đối soát bằng file Excel",
  lead: "Ví dụ đi suốt trang: phiếu xe bảo hiểm có hai khoản phải thu, một của khách, một của bảo hiểm. Khách đã chuyển khoản nhưng chưa có phiếu thu; bảo hiểm mới có hóa đơn, chưa trả tiền.",
  lanes: [ACC, SYSTEM],
  phases: [
    { title: "Tải file", col: 0, tools: ["Phiếu dịch vụ"] },
    { title: "Điền file", col: 1, tools: ["Excel, sheet Đối soát"] },
    { title: "Tải lên", col: 2, span: 2, tools: ["Xem trước, Áp dụng"] },
    { title: "Kiểm lại", col: 4, tools: ["Tab Lịch sử"] },
  ],
  nodes: [
    {
      id: "export",
      col: 0,
      lane: "acc",
      title: "Tải file của phiếu",
      result: "Có file doi-soat-pdv",
      detail:
        "Mở từ một phiếu thì file chỉ có phiếu đó. Mở từ menu của trang danh sách hoặc trang thu chi thì chọn kỳ, file có mọi phiếu trong kỳ.",
    },
    {
      id: "fill",
      col: 1,
      lane: "acc",
      title: "Điền ô nền vàng",
      result: "Kết luận và Còn lại tự tính",
      detail:
        "Mỗi hạng mục một hàng. Chưa có phiếu thu thì để trống Mã thu chi, điền Ngày, Số tiền, Phương thức. Mã sao kê và mã hóa đơn chọn trong danh sách. Cột Khi tải lên cho biết hệ thống sẽ làm gì với hàng đó.",
    },
    {
      id: "preview",
      col: 2,
      lane: "acc",
      title: "Tải lên và xem trước",
      result: "Chưa ghi gì vào hệ thống",
      detail:
        "Hàng có cảnh báo không được chọn sẵn. Bấm vào hàng để xem lý do và cách sửa.",
    },
    {
      id: "write",
      col: 3,
      lane: "sys",
      kind: "auto",
      title: "Ghi cả lô",
      result: "Đủ hết hoặc không ghi gì",
      detail:
        "Tạo phiếu thu trừ đúng khoản của hàng, gắn sao kê, cấn hóa đơn vào khoản.",
    },
    {
      id: "history",
      col: 4,
      lane: "acc",
      title: "Xem lại lô vừa áp",
      result: "Thấy số dòng đã áp, tải được file kết quả",
      detail: "File kết quả có cột Kết quả ở cuối sheet Đối soát.",
    },
  ],
  edges: [
    { from: "export", to: "fill" },
    { from: "fill", to: "preview" },
    { from: "preview", to: "write", toSide: "l" },
    { from: "write", to: "history", toSide: "b" },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Một hạng mục trả nhiều lần: điền lần sau ở hàng trống cuối sheet, ghi cùng Mã PDV, Hạng mục, Đối tượng.",
        "Phiếu thu đã có, chỉ thiếu sao kê: điền Mã sao kê ở hàng của phiếu thu đó.",
        "Hóa đơn hay sao kê chưa gắn phiếu nào vẫn nằm trong các sheet nguồn, cột Còn lại cho biết còn dùng được bao nhiêu.",
        "Hai sheet Đối chiếu và Hóa đơn ở cuối chỉ để tham khảo, không điền vào đó.",
      ],
    },
    {
      title: "Trường hợp bị chặn",
      items: [
        "Sửa Mã PDV, Hạng mục hoặc Đối tượng của hàng có sẵn: hàng đó báo lỗi.",
        "Mã hóa đơn không có, đã dùng hết tiền, hoặc hạng mục đã đủ hóa đơn: hàng đó báo lỗi.",
        "Số tiền vượt số còn nợ: cảnh báo, phải tự chọn mới ghi. Riêng hoa hồng thì không cho vượt.",
        "Thu chi của phiếu đã đổi sau lúc xem trước: lô không được ghi, cần tải lên lại.",
      ],
    },
  ],
};

const undo = {
  title: "Hoàn tác hoặc bỏ lô",
  lead: "Ví dụ: vừa áp dụng xong thì phát hiện nhầm phiếu.",
  lanes: [ACC],
  phases: [
    { title: "Lô đã áp dụng", col: 0, tools: ["Tab Lịch sử"] },
    { title: "Lô chưa áp dụng", col: 1, tools: ["Tab Lịch sử"] },
  ],
  nodes: [
    {
      id: "revert",
      col: 0,
      lane: "acc",
      title: "Chọn Hoàn tác",
      result: "Công nợ về như trước khi áp",
      detail:
        "Hủy phiếu thu, gỡ sao kê và hóa đơn do lô này thêm. Dòng đã bị người khác sửa thì giữ nguyên và được liệt kê để xử lý tay.",
    },
    {
      id: "discard",
      col: 1,
      lane: "acc",
      title: "Chọn Bỏ lô",
      result: "Lô chuyển sang Đã bỏ",
      detail:
        "Dùng khi đã tải lên nhưng không muốn áp nữa. Tải lên lại cùng file thì lô chờ trước cũng tự bỏ.",
    },
  ],
  edges: [{ from: "revert", to: "discard" }],
};

const period = {
  title: "Đối soát theo kỳ",
  lead: "Dùng khi cần soát mọi phiếu trong tháng thay vì từng phiếu.",
  lanes: [ACC],
  phases: [{ title: "Chọn kỳ", col: 0, tools: ["Thu chi & công nợ"] }],
  nodes: [
    {
      id: "open",
      col: 0,
      lane: "acc",
      title: "Mở từ menu",
      result: "Chọn kỳ rồi tải file",
      detail:
        "Mục này có ở trang Phiếu dịch vụ garage và trang Thu chi & công nợ.",
    },
  ],
  edges: [],
};

export const FLOWS = { A: work, B: undo, C: period };
