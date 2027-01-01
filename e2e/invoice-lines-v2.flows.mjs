// Nội dung trang lưu đồ của `invoice-lines-v2.e2e.mjs`. Ảnh và kết quả kiểm tra do kịch bản gắn lúc chạy.
const ACCOUNTANT = { id: "acc", title: "Kế toán" };

const lookup = {
  title: "Tra một mặt hàng đã mua",
  lead: "Ví dụ đi suốt trang: tháng này công ty đã mua bao nhiêu Lọc dầu, giá bao nhiêu, của ai. Số liệu trong ảnh là dữ liệu mẫu.",
  lanes: [ACCOUNTANT],
  phases: [
    { title: "Chọn cách xem", col: 0, tools: ["Hóa đơn mua vào"] },
    { title: "Xem số cộng", col: 1, span: 2, tools: ["Theo mặt hàng"] },
    { title: "Xem từng hóa đơn", col: 3, span: 2, tools: ["Theo dòng hàng"] },
  ],
  nodes: [
    {
      id: "switch",
      col: 0,
      lane: "acc",
      title: "Bấm Theo mặt hàng",
      result: "Mỗi mặt hàng một dòng",
      detail:
        "Hóa đơn mua vào và Hóa đơn bán ra đều có ba nút: Theo hóa đơn, Theo dòng hàng, Theo mặt hàng. Ảnh làm mờ danh sách hóa đơn thật.",
    },
    {
      id: "period",
      col: 1,
      lane: "acc",
      title: "Chọn Kỳ",
      result: "Mọi số chỉ tính trong tháng này",
      detail:
        "Bảng mở sẵn ở tháng này. Đổi Kỳ thì số lượng, đơn giá bình quân và thành tiền được tính lại theo tháng đã chọn. Cần khoảng ngày khác thì lọc ở cột Ngày HĐ gần nhất, cuối bảng.",
    },
    {
      id: "item",
      col: 2,
      lane: "acc",
      title: "Tìm mặt hàng",
      result: "Lọc dầu: 35 cái, 3.240.000",
      detail:
        "Đơn giá bình quân là trung bình theo số lượng, chưa trừ chiết khấu. Ở đây: 30 cái giá 85.000 và 5 cái giá 90.000, bình quân 85.714.",
    },
    {
      id: "lines",
      col: 3,
      lane: "acc",
      title: "Chuyển sang Theo dòng hàng",
      result: "Ba lần mua, của hai nhà cung cấp",
      detail:
        "Mỗi cách xem giữ bộ lọc riêng, nên cần tìm lại tên hàng ở đây. Bảng có thêm bên bán, mã số thuế, trạng thái hóa đơn và chi nhánh.",
    },
    {
      id: "open",
      col: 4,
      lane: "acc",
      title: "Mở hóa đơn hoặc xuất Excel",
      result: "Mở đúng hóa đơn, hoặc tải file",
      detail:
        "Bấm vào một dòng để mở hóa đơn của dòng đó. Xuất Excel lấy đúng tìm kiếm và bộ lọc đang xem, xong thì file tự tải về.",
    },
  ],
  edges: [
    { from: "switch", to: "period" },
    { from: "period", to: "item" },
    { from: "item", to: "lines" },
    { from: "lines", to: "open" },
  ],
  tables: [
    {
      title: "Dùng cách xem nào",
      head: ["Cần biết", "Cách xem"],
      rows: [
        ["Hóa đơn nào, còn nợ bao nhiêu", "Theo hóa đơn"],
        ["Mua, bán món gì, ngày nào, của ai", "Theo dòng hàng"],
        ["Tổng số lượng và giá bình quân của một món", "Theo mặt hàng"],
      ],
    },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Tổng thấp hơn trang cũ: hóa đơn bị thay thế hoặc đã hủy không được cộng. Theo dòng hàng ghi rõ đã loại bao nhiêu dòng, bao nhiêu tiền.",
        "Chỉ xem dòng chiết khấu: ở Theo dòng hàng, mở Bộ lọc cạnh ô tìm kiếm rồi chọn Chiết khấu.",
        "Xuất Excel từ Theo mặt hàng chỉ lấy theo Kỳ và khoảng ngày, không theo ô tìm kiếm. Muốn file theo tìm kiếm thì xuất từ Theo dòng hàng.",
        "Một file tối đa 30.000 dòng. Nhiều hơn thì thu hẹp khoảng ngày.",
      ],
    },
  ],
};

export const FLOWS = { A: lookup };
