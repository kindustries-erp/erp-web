// Nội dung trang lưu đồ của `garage-audit-columns.e2e.mjs`: làn, ô, mũi tên, bảng so sánh.
// Ảnh, thao tác và kết quả kiểm tra do kịch bản gắn vào lúc chạy.
const ACC = {
  id: "acc",
  title: "Kế toán garage",
  sub: "người đối soát phiếu",
};
const MASKED = "Biển số, tên khách và số tiền trong ảnh đã được làm mờ.";

const columns = {
  title: "Cột chế độ xem Đối soát",
  lead: "Thuế GTGT và Số hóa đơn đứng ngay sau Trạng thái, nên nhìn đầu dòng là biết phiếu có thuế và đã có hóa đơn chưa. Các cột còn lại xếp như Tổng quan và Hiệu quả kinh doanh.",
  lanes: [ACC],
  phases: [
    { title: "Trước", col: 0, tools: ["Phiếu dịch vụ"] },
    { title: "Sau", col: 1, span: 2, tools: ["Phiếu dịch vụ"] },
  ],
  nodes: [
    {
      id: "old",
      col: 0,
      lane: "acc",
      title: "Thứ tự cũ",
      result: "Trạng thái ở cột thứ 7, thuế và hóa đơn ở cuối bảng",
      detail: `Bảng đã tự kéo cột thì vẫn giữ như ảnh này cho tới khi chọn lại Đối soát. ${MASKED}`,
    },
    {
      id: "pick",
      col: 1,
      lane: "acc",
      title: "Chọn Đối soát",
      result: "Trạng thái, Thuế GTGT, Số hóa đơn ở đầu bảng",
      detail: `Bảng chưa tự kéo cột thì tự nhận thứ tự mới, không cần chọn lại. ${MASKED}`,
    },
    {
      id: "filter",
      col: 2,
      lane: "acc",
      title: "Lọc theo Thuế GTGT",
      result: "Danh sách chỉ còn phiếu có thuế",
      detail: `Bộ lọc và sắp xếp của từng cột giữ như cũ. ${MASKED}`,
    },
  ],
  edges: [
    { from: "old", to: "pick" },
    { from: "pick", to: "filter" },
  ],
  tables: [
    {
      title: "Thứ tự các cột đầu",
      head: [
        "Vị trí",
        "Đối soát trước đây",
        "Đối soát bây giờ",
        "Tổng quan, Hiệu quả kinh doanh",
      ],
      rows: [
        ["1", "Ngày tiếp nhận", "Trạng thái", "Trạng thái"],
        ["2", "Số chứng từ", "Thuế GTGT", "Không có"],
        ["3", "Biển số xe", "Số hóa đơn", "Không có"],
        ["4", "Dòng xe", "Số chứng từ", "Số chứng từ"],
        ["5", "Ngày kết thúc", "Ngày tiếp nhận", "Ngày tiếp nhận"],
        ["6", "Khách hàng", "Biển số xe", "Biển số xe"],
        ["7", "Trạng thái", "Dòng xe", "Dòng xe"],
        ["8", "Các cột thu chi", "Ngày kết thúc", "Ngày kết thúc"],
        ["9", "", "Khách hàng", "Khách hàng"],
      ],
    },
  ],
  lists: [
    {
      title: "Giữ nguyên",
      items: [
        "Không thêm, bớt hay ẩn cột nào. Các cột thu chi giữ thứ tự cũ, đứng sau Khách hàng.",
        "HĐ Viettel, Hãng xe, Cảnh báo ở cuối bảng.",
        "Cột đã ẩn, độ rộng cột và chế độ xem tự tạo của từng người.",
      ],
    },
  ],
};

export const FLOWS = { A: columns };
