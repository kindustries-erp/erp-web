// Nội dung trang lưu đồ của `period-filter-finance.e2e.mjs`. Ảnh, thao tác và kết quả do kịch bản gắn vào.
const LANE = { id: "kt", title: "Kế toán", sub: "người đối soát" };
const MASKED = "Tên đối tác, số tài khoản và số tiền trong ảnh đã được làm mờ.";

const statement = {
  title: "Sao kê và sổ quỹ",
  lead: "Ví dụ: kế toán mở Sao kê để làm tháng này, sau đó xem lại tháng trước. Bấm Kỳ, chọn tháng là xong, không phải chọn từ ngày đến ngày.",
  lanes: [LANE],
  phases: [
    { title: "Mở bảng", col: 0, span: 1, tools: ["Sao kê ngân hàng"] },
    { title: "Đổi kỳ", col: 1, span: 2, tools: ["Bộ lọc Kỳ"] },
  ],
  nodes: [
    {
      id: "open",
      col: 0,
      lane: "kt",
      title: "Mở Sao kê",
      result: "Bảng và dòng tổng chỉ tính tháng này",
      detail: `Số trên tab vẫn đếm mọi giao dịch nên lớn hơn số dòng của bảng. ${MASKED}`,
    },
    {
      id: "month",
      col: 1,
      lane: "kt",
      title: "Chọn tháng trước",
      result: "Bảng và dòng tổng chuyển sang tháng đã chọn",
      detail: `Kỳ tính theo ngày giao dịch. Tải lại trang vẫn giữ tháng đã chọn. ${MASKED}`,
    },
    {
      id: "all",
      col: 2,
      lane: "kt",
      title: "Bấm x trên Kỳ",
      result: "Hiện giao dịch của mọi tháng",
      detail: `Cần khoảng ngày khác thì bấm tiêu đề cột Ngày. ${MASKED}`,
    },
  ],
  edges: [
    { from: "open", to: "month" },
    { from: "month", to: "all" },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Mở từ link đã có bộ lọc thì giữ đúng bộ lọc trong link, không tự thêm Kỳ.",
        "Mở từ link chỉ chọn sẵn tài khoản thì bảng vẫn lọc tháng này.",
        "Tháng chưa có giao dịch thì bảng báo rõ đang lọc Kỳ nào và cho gỡ ngay tại chỗ.",
        "Đã bỏ ghim Kỳ mà bảng còn đang lọc theo tháng thì nút Kỳ vẫn hiện, gỡ lọc xong mới mất.",
      ],
    },
  ],
};

const invoice = {
  title: "Hóa đơn",
  lead: "Ví dụ: kế toán xem hóa đơn mua vào của tháng trước, rồi xem tháng này đã mua những mặt hàng nào.",
  lanes: [LANE],
  phases: [
    { title: "Danh sách", col: 0, span: 1, tools: ["Theo hóa đơn"] },
    { title: "Mặt hàng", col: 1, span: 1, tools: ["Theo mặt hàng"] },
  ],
  nodes: [
    {
      id: "month",
      col: 0,
      lane: "kt",
      title: "Chọn Kỳ",
      result: "Bảng chỉ còn hóa đơn lập trong tháng đó",
      detail: `Kỳ tính theo ngày lập hóa đơn. Mua vào và bán ra nhớ kỳ riêng. ${MASKED}`,
    },
    {
      id: "items",
      col: 1,
      lane: "kt",
      title: "Xem theo mặt hàng",
      result: "Số lượng và tiền cộng theo hóa đơn của kỳ",
      detail: `Mỗi cách xem có Kỳ riêng, mở ra là tháng này. ${MASKED}`,
    },
  ],
  edges: [{ from: "month", to: "items" }],
};

const drawer = {
  title: "File đối soát",
  lead: "Ví dụ: kế toán tải file đối soát phiếu dịch vụ của tháng trước, rồi tải file đối chiếu sao kê cho nửa đầu tháng.",
  lanes: [LANE],
  phases: [
    {
      title: "Theo tháng",
      col: 0,
      span: 1,
      tools: ["Đối soát phiếu dịch vụ"],
    },
    {
      title: "Khoảng ngày lẻ",
      col: 1,
      span: 1,
      tools: ["Đối chiếu sao kê"],
    },
  ],
  nodes: [
    {
      id: "garage",
      col: 0,
      lane: "kt",
      title: "Chọn tháng rồi tải file",
      result: "File có trọn dữ liệu của tháng",
      detail:
        "Mở ngăn là chọn sẵn tháng này. Đối soát từ một phiếu dịch vụ thì không hỏi kỳ.",
    },
    {
      id: "custom",
      col: 1,
      lane: "kt",
      title: "Chuyển sang Tùy chỉnh",
      result: "File chỉ có giao dịch trong khoảng ngày đã chọn",
      detail:
        "Khoảng ngày điền sẵn theo tháng đang chọn, chỉ cần sửa phần khác. Thiếu một ngày thì nút tải bị khóa.",
    },
  ],
  edges: [{ from: "garage", to: "custom" }],
};

export const FLOWS = { A: statement, B: invoice, C: drawer };
