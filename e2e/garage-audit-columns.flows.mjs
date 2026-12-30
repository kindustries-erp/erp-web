// Nội dung trang lưu đồ của `garage-audit-columns.e2e.mjs`: làn, ô, mũi tên, bảng so sánh.
// Ảnh, thao tác và kết quả kiểm tra do kịch bản gắn vào lúc chạy.
const ACC = {
  id: "acc",
  title: "Kế toán garage",
  sub: "người đối soát phiếu",
};

const columns = {
  title: "Đối soát: tổng, còn lại và lọc tình trạng",
  lead: "Mỗi ô phải thu, phải trả hiện số tổng ở trên và số còn lại ở dưới. Thuế GTGT, Số hóa đơn đứng ngay trước Phải thu KH. Số liệu trong ảnh là ví dụ, không phải của khách thật.",
  lanes: [ACC],
  phases: [
    { title: "Bảng cũ", col: 0, tools: ["Phiếu dịch vụ"] },
    { title: "Đối soát mới", col: 1, span: 3, tools: ["Phiếu dịch vụ"] },
  ],
  nodes: [
    {
      id: "old",
      col: 0,
      lane: "acc",
      title: "Bảng đã tự kéo cột",
      result: "Vẫn còn cột Còn phải thu, Còn phải trả",
      detail:
        "Ai đã tự kéo cột thì giữ bố cục của mình cho tới khi chọn lại Đối soát. Ô phải thu, phải trả vẫn hiện hai số.",
    },
    {
      id: "pick",
      col: 1,
      lane: "acc",
      title: "Chọn Đối soát",
      result: "Bảng về bố cục mới",
      detail: "Ai chưa tự kéo cột thì tự nhận bố cục mới, không cần chọn lại.",
    },
    {
      id: "read",
      col: 2,
      lane: "acc",
      title: "Đọc tổng và còn lại",
      result: "Biết ngay ai còn nợ, còn bao nhiêu",
      detail:
        "Màu vàng là còn nợ, màu xanh là đã đủ. Chưa hoàn thành nghĩa là phiếu chưa kết thúc nên chưa tính số còn lại. Dòng tổng cuối bảng cũng có hai số.",
    },
    {
      id: "filter",
      col: 3,
      lane: "acc",
      title: "Lọc theo tình trạng",
      result: "Chỉ còn phiếu đúng tình trạng đã chọn",
      detail:
        "Khách và bảo hiểm lọc riêng. Tổng phải thu có thêm mục Thu dư, Tổng phải trả có thêm mục Trả dư.",
    },
  ],
  edges: [
    { from: "old", to: "pick" },
    { from: "pick", to: "read" },
    { from: "read", to: "filter" },
  ],
  tables: [
    {
      title: "Lọc và chữ trong ô",
      head: ["Mục lọc", "Dòng dưới của ô", "Có ở cột"],
      rows: [
        ["Chưa thu, Chưa trả", "Còn, bằng số tổng", "Cả bốn cột"],
        ["Thu một phần, Trả một phần", "Còn, ít hơn số tổng", "Cả bốn cột"],
        ["Đã thu đủ, Đã trả đủ", "Đã thu đủ, Đã trả đủ", "Cả bốn cột"],
        ["Chưa hoàn thành", "Chưa hoàn thành", "Ba cột phải thu"],
        [
          "Thu dư, Trả dư",
          "Đã thu đủ, Đã trả đủ, hoặc Còn khi bên kia còn nợ; số dư ở cột Thu dư, Chi dư",
          "Tổng phải thu, Tổng phải trả",
        ],
      ],
    },
  ],
  lists: [
    {
      title: "Cần biết",
      items: [
        "Mục Chưa thu của Tổng phải thu không còn lẫn phiếu chưa kết thúc, nên số phiếu ít hơn trước.",
        "Cần sắp xếp theo số còn lại thì bật lại cột Còn phải thu, Còn phải trả trong danh sách cột.",
        "PT kho, Mua ngoài, Hoa hồng, Chi phí khác chỉ có số tổng.",
        "Bấm vào ô đã có thu chi vẫn mở danh sách phiếu thu, phiếu chi.",
      ],
    },
  ],
};

export const FLOWS = { A: columns };
