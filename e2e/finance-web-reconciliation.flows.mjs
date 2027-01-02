// Nội dung trang lưu đồ của `finance-web-reconciliation.e2e.mjs`. Ảnh, thao tác và kết quả do kịch bản gắn vào lúc chạy.
const ACC = { id: "acc", title: "Kế toán", sub: "người đối soát" };
const SYSTEM = { id: "sys", title: "Hệ thống tự làm", auto: true };

const work = {
  title: "Đối soát một tháng",
  lead: "Ví dụ đi suốt trang: khách chuyển 5.000.000 cho hai hóa đơn 3.000.000 và 2.000.000; một khoản 1.234.000 ghi sẵn số hóa đơn trong nội dung; một khoản không cần hóa đơn.",
  lanes: [ACC, SYSTEM],
  phases: [
    { title: "Mở trang", col: 0, tools: ["Đối soát với hóa đơn"] },
    { title: "Ghép tiền với hóa đơn", col: 1, span: 4, tools: ["Ô nền vàng"] },
    { title: "Kiểm tra và ghi", col: 5, span: 2, tools: ["Xem trước"] },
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
      id: "where",
      col: 1,
      lane: "acc",
      title: "Xem điền ở đâu",
      result: "Các cột điền nằm liền nhau, nền vàng",
      detail:
        "Bên trái là thông tin gốc, giữa là phần điền, bên phải là số tự tính. Rê chuột vào tên cột để biết điền gì; rê vào ô khóa để biết vì sao không điền được. Nút Hướng dẫn có cách ghép một khoản tiền với nhiều hóa đơn và ngược lại.",
    },
    {
      id: "suggest",
      col: 2,
      lane: "acc",
      title: "Nhận gợi ý",
      result: "Hóa đơn và số tiền tự điền",
      detail:
        "Gợi ý ghi chắc khi đúng số tiền và có thêm dấu hiệu: cùng đối tác, hoặc nội dung ghi số hóa đơn. Ghi cần xem khi mới có một dấu hiệu. Nút Nhận gợi ý chắc điền một lượt, chỉ cho các hàng đang hiện.",
    },
    {
      id: "split",
      col: 3,
      lane: "acc",
      title: "Một khoản nhiều hóa đơn",
      result: "Hàng báo Khớp đủ khi hết tiền",
      detail:
        "Chọn hóa đơn thứ nhất, số tiền tự lấy phần còn lại nhỏ hơn. Bấm + trong ô để có hàng cho hóa đơn kế tiếp. Dấu + mờ là khoản tiền đã dùng hết. Gõ vượt số còn lại thì trang giữ số cũ và báo tối đa được bao nhiêu.",
    },
    {
      id: "draft",
      col: 3,
      lane: "sys",
      kind: "auto",
      title: "Hai sheet chung một nháp",
      result: "Sheet Theo hóa đơn đã có tiền",
      detail:
        "Điền ở sheet nào thì sheet kia đúng ngay. Nháp tự lưu trên máy chủ, của riêng từng người; đóng trang mở lại vẫn còn.",
    },
    {
      id: "purpose",
      col: 4,
      lane: "sys",
      kind: "auto",
      title: "Mục đích của hóa đơn",
      result: "Phân loại tự ra theo tài khoản",
      detail:
        "Ở sheet Theo hóa đơn có ô Mục đích và Ghi chú của chính hóa đơn. Số đứng trước là tài khoản kế toán, danh sách xếp theo tài khoản. Cần quyền sửa hóa đơn.",
    },
    {
      id: "exempt",
      col: 4,
      lane: "acc",
      title: "Khoản không cần hóa đơn",
      result: "Kết luận đổi sang Không cần hóa đơn",
      detail:
        "Chọn Mục đích như vay, lương, thuế, phí ngân hàng, chuyển nội bộ. Đối tác, chi nhánh và ghi chú của dòng tiền cũng sửa được ngay ở hàng.",
    },
    {
      id: "check",
      col: 5,
      lane: "acc",
      title: "Bấm Kiểm tra, xem trước",
      result: "Thấy từng thay đổi sẽ ghi",
      detail:
        "Số trong nút là số ô đã điền. Mục hệ thống đã đổi sau lúc lấy số liệu không được chọn sẵn.",
    },
    {
      id: "write",
      col: 6,
      lane: "sys",
      kind: "auto",
      title: "Ghi một lần",
      result: "Đủ hết hoặc không ghi gì",
      detail:
        "Cấn trừ làm giảm công nợ của hóa đơn. Ghi xong trang tự lấy số liệu mới và bỏ các ô đã ghi khỏi nháp.",
    },
  ],
  edges: [
    { from: "open", to: "where" },
    { from: "where", to: "suggest" },
    { from: "suggest", to: "split" },
    { from: "split", to: "draft", fromSide: "b", toSide: "t" },
    { from: "split", to: "exempt" },
    { from: "draft", to: "purpose" },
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
        "Đối soát chỉ dành cho kế toán tổng và luôn lấy đủ mọi chi nhánh, dù thanh trên đang chọn chi nhánh nào. Tài khoản giới hạn chi nhánh không thấy nút và không mở được trang.",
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
    { title: "Theo hóa đơn", col: 1, span: 2, tools: ["Ô Dòng tiền"] },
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
    {
      id: "many",
      col: 2,
      lane: "acc",
      title: "Một hóa đơn nhiều dòng tiền",
      result: "Đủ tiền thì báo Khớp đủ",
      detail:
        "Hóa đơn 2.000.000 đã có 777.000: bấm + trong ô Dòng tiền, chọn khoản kế tiếp, số tiền tự lấy đúng 1.223.000 còn thiếu.",
    },
  ],
  edges: [
    { from: "open", to: "invoice" },
    { from: "invoice", to: "many" },
  ],
};

const undo = {
  title: "Xem lại, hoàn tác, so sánh",
  lead: "Ví dụ: vừa ghi xong thì phát hiện ghép nhầm.",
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
      result: "Cấn trừ và ghi chú về như trước khi ghi",
      detail:
        "Nút Lịch sử ở trang đối soát, hoặc ở ngăn chọn kỳ. Lần cũ làm bằng file Excel vẫn tải lại và hoàn tác được ở đây.",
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

const formula = {
  title: "Công thức và bảng mới",
  lead: "Ví dụ: muốn biết số Còn lại tính từ đâu, rồi lấy riêng các khoản đã khớp ra một bảng.",
  lanes: [ACC],
  phases: [
    { title: "Trang đối soát", col: 0, tools: ["Thanh nhập"] },
    { title: "Bảng mới", col: 1, tools: ["Mở thành bảng tính"] },
  ],
  nodes: [
    {
      id: "formula",
      col: 0,
      lane: "acc",
      title: "Xem công thức của ô",
      result: "Thanh nhập hiện công thức như Excel",
      detail:
        "Chữ cột và số hàng theo đúng những gì đang thấy trên trang. Tên trong ngoặc vuông là số nằm ở cột trang không hiện. Rê chuột lên hàng tổng cũng thấy công thức.",
    },
    {
      id: "copy",
      col: 1,
      lane: "acc",
      title: "Mở thành bảng tính",
      result: "Giữ điều kiện lọc, cố định, màu",
      detail:
        "Bỏ lọc ở bảng mới thì các hàng bị giấu hiện lại. File Excel tải về cũng giữ như vậy. Tìm kiếm và Hàng đã sửa không có trong Excel nên các hàng đó chỉ bị ẩn.",
    },
  ],
  edges: [{ from: "formula", to: "copy" }],
};

export const FLOWS = { A: work, C: fromInvoice, D: formula, B: undo };
