// Nội dung trang lưu đồ của `finance-web-reconciliation.e2e.mjs`. Ảnh, thao tác và kết quả do kịch bản gắn vào lúc chạy.
const ACC = { id: "acc", title: "Kế toán", sub: "người đối soát" };
const SYSTEM = { id: "sys", title: "Hệ thống tự làm", auto: true };

const work = {
  title: "Đối soát một tháng",
  lead: "Ví dụ đi suốt trang: khách chuyển 5.000.000 cho hai hóa đơn 3.000.000 và 2.000.000; một khoản 1.234.000 ghi sẵn số hóa đơn trong nội dung; một khoản không cần hóa đơn.",
  lanes: [ACC, SYSTEM],
  phases: [
    { title: "Mở trang", col: 0, tools: ["Đối soát với hóa đơn"] },
    { title: "Ghép tiền với hóa đơn", col: 1, span: 3, tools: ["Ô nền vàng"] },
    { title: "Kiểm tra và ghi", col: 4, span: 2, tools: ["Xem trước"] },
  ],
  nodes: [
    {
      id: "open",
      col: 0,
      lane: "acc",
      title: "Chọn kỳ",
      result: "Trang đối soát mở ở tab mới",
      detail:
        "Nút nằm trong menu của trang Sao kê và Sổ quỹ. Bấm Tháng này, Tháng trước, Cả năm hoặc Kỳ khác. Kỳ đang làm dở nằm ngay bên dưới, bấm để làm tiếp.",
    },
    {
      id: "suggest",
      col: 1,
      lane: "acc",
      title: "Nhận gợi ý",
      result: "Hóa đơn và số tiền tự điền",
      detail:
        "Gợi ý ghi chắc khi đúng số tiền và có thêm dấu hiệu: cùng đối tác, hoặc nội dung ghi số hóa đơn. Ghi cần xem khi mới có một dấu hiệu. Nút Nhận gợi ý chắc điền một lượt, chỉ cho các hàng đang hiện.",
    },
    {
      id: "split",
      col: 2,
      lane: "acc",
      title: "Một khoản nhiều hóa đơn",
      result: "Hàng báo Khớp đủ khi hết tiền",
      detail:
        "Chọn hóa đơn thứ nhất, số tiền tự lấy phần còn lại nhỏ hơn. Chuột phải, Thêm hóa đơn để có hàng cho hóa đơn kế tiếp. Gõ vượt số còn lại thì trang giữ số cũ và báo tối đa được bao nhiêu.",
    },
    {
      id: "draft",
      col: 2,
      lane: "sys",
      kind: "auto",
      title: "Hai sheet chung một nháp",
      result: "Sheet Theo hóa đơn đã có tiền",
      detail:
        "Điền ở sheet nào thì sheet kia đúng ngay. Nháp tự lưu trên máy chủ, của riêng từng người; đóng trang mở lại vẫn còn.",
    },
    {
      id: "exempt",
      col: 3,
      lane: "acc",
      title: "Khoản không cần hóa đơn",
      result: "Kết luận đổi sang Không cần hóa đơn",
      detail:
        "Chọn Mục đích như vay, lương, thuế, phí ngân hàng, chuyển nội bộ. Đối tác, chi nhánh và ghi chú của dòng tiền cũng sửa được ngay ở hàng.",
    },
    {
      id: "check",
      col: 4,
      lane: "acc",
      title: "Bấm Kiểm tra, xem trước",
      result: "Thấy từng thay đổi sẽ ghi",
      detail:
        "Số trong nút là số ô đã điền. Mục hệ thống đã đổi sau lúc lấy số liệu không được chọn sẵn.",
    },
    {
      id: "write",
      col: 5,
      lane: "sys",
      kind: "auto",
      title: "Ghi một lần",
      result: "Đủ hết hoặc không ghi gì",
      detail:
        "Cấn trừ làm giảm công nợ của hóa đơn. Ghi xong trang tự lấy số liệu mới và bỏ các ô đã ghi khỏi nháp.",
    },
  ],
  edges: [
    { from: "open", to: "suggest" },
    { from: "suggest", to: "split" },
    { from: "split", to: "draft", fromSide: "b", toSide: "t" },
    { from: "split", to: "exempt" },
    { from: "exempt", to: "check" },
    { from: "check", to: "write", toSide: "l" },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Phím tắt, kéo góc ô, lọc theo cột, ẩn và đổi chỗ cột, tải Excel, CSV, PDF: dùng như trang đối soát garage.",
        "Hóa đơn hoặc dòng tiền đã dùng ở nơi khác thì số còn lại đã trừ sẵn, trang ghi Nơi khác.",
        "Dòng tiền có nhiều chi nhánh: chọn lại chi nhánh ở đây thì chỉ còn một.",
        "Điện thoại chỉ xem và lọc được.",
      ],
    },
    {
      title: "Trường hợp bị chặn",
      items: [
        "Cặp do phiếu garage tạo bị khóa, ô ghi mã phiếu; bấm vào để mở đối soát garage của phiếu đó.",
        "Hóa đơn điều chỉnh chưa ghép với hóa đơn gốc thì chưa chọn được.",
        "Dòng tiền hoặc hóa đơn đã đổi sau lúc xem trước: hệ thống không ghi, nháp vẫn còn.",
      ],
    },
  ],
};

const fromInvoice = {
  title: "Bắt đầu từ hóa đơn",
  lead: "Ví dụ: muốn biết hóa đơn nào trong tháng chưa có tiền về.",
  lanes: [ACC],
  phases: [
    { title: "Trang Hóa đơn", col: 0, tools: ["Đối soát với sao kê"] },
    { title: "Theo hóa đơn", col: 1, tools: ["Ô Dòng tiền"] },
  ],
  nodes: [
    {
      id: "open",
      col: 0,
      lane: "acc",
      title: "Chọn nguồn và kỳ",
      result: "Mở thẳng sheet Theo hóa đơn",
      detail:
        "Chọn Sao kê ngân hàng hoặc Sổ quỹ rồi bấm kỳ. Chỉ thấy nguồn mà tài khoản có quyền xem.",
    },
    {
      id: "invoice",
      col: 1,
      lane: "acc",
      title: "Chọn dòng tiền cho hóa đơn",
      result: "Kết luận Chưa có tiền đổi theo",
      detail:
        "Cách điền như sheet Theo sao kê, chỉ đổi chiều: mỗi hàng là một hóa đơn, ô vàng là dòng tiền.",
    },
  ],
  edges: [{ from: "open", to: "invoice" }],
};

const undo = {
  title: "Hoàn tác lần ghi",
  lead: "Ví dụ: vừa ghi xong thì phát hiện ghép nhầm.",
  lanes: [ACC],
  phases: [{ title: "Lần đã ghi", col: 0, tools: ["Nút Lịch sử"] }],
  nodes: [
    {
      id: "revert",
      col: 0,
      lane: "acc",
      title: "Chọn Hoàn tác",
      result: "Cấn trừ và ghi chú về như trước khi ghi",
      detail:
        "Nút Lịch sử ở trang đối soát, hoặc ở ngăn chọn kỳ. Lần cũ làm bằng file Excel vẫn tải lại và hoàn tác được ở đây.",
    },
  ],
  edges: [],
};

export const FLOWS = { A: work, C: fromInvoice, B: undo };
