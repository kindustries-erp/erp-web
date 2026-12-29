// Nội dung trang lưu đồ của `garage-cases-pinned-filters.e2e.mjs`: làn, ô, mũi tên, bảng ví dụ.
// Ảnh, thao tác và kết quả kiểm tra do kịch bản gắn vào lúc chạy.
const ADV = {
  id: "adv",
  title: "Cố vấn, kế toán garage",
  sub: "người xem danh sách phiếu",
};
const MASKED = "Biển số, tên khách và số tiền trong ảnh đã được làm mờ.";

const pin = {
  title: "Ghim bộ lọc ra ngoài danh sách phiếu",
  lead: "Ví dụ đi suốt trang: cố vấn hay lọc phiếu theo dòng xe, nên ghim bộ lọc Dòng xe ra cạnh nút Garage/OJ. Từ đó chỉ cần bấm là lọc, không phải mở ngăn Bộ lọc.",
  lanes: [ADV],
  phases: [
    { title: "Ghim", col: 0, span: 2, tools: ["Phiếu dịch vụ"] },
    { title: "Lọc", col: 2, span: 2, tools: ["Hàng bộ lọc"] },
  ],
  nodes: [
    {
      id: "open",
      col: 0,
      lane: "adv",
      title: "Mở ngăn Bộ lọc",
      result: "Thấy danh sách bộ lọc theo cột",
      detail: `Lần đầu đã ghim sẵn Kỳ và Trạng thái, Kỳ đang là tháng này. ${MASKED}`,
    },
    {
      id: "pin",
      col: 1,
      lane: "adv",
      title: "Ghim bộ lọc cần dùng",
      result: "Bộ lọc hiện ngay cạnh nút Garage/OJ",
      detail:
        "Bấm lại nút đó để bỏ ghim. Lựa chọn lưu theo từng tài khoản, không ảnh hưởng người khác.",
    },
    {
      id: "use",
      col: 2,
      lane: "adv",
      title: "Lọc ngay trên danh sách",
      result: "Danh sách chỉ còn phiếu của dòng xe đã chọn",
      detail: `Bấm dấu x trên bộ lọc để gỡ điều kiện. ${MASKED}`,
    },
    {
      id: "month",
      col: 3,
      lane: "adv",
      title: "Đổi Kỳ sang tháng khác",
      result: "Danh sách và dòng tổng theo tháng đã chọn",
      detail: `Phiếu đã kết thúc nằm ở tháng kết thúc, phiếu khác nằm ở tháng tiếp nhận. ${MASKED}`,
    },
  ],
  edges: [
    { from: "open", to: "pin" },
    { from: "pin", to: "use" },
    { from: "use", to: "month" },
  ],
  tables: [
    {
      title: "Phiếu nằm ở tháng nào (ví dụ)",
      head: ["Phiếu", "Tiếp nhận", "Kết thúc", "Nằm ở Kỳ"],
      rows: [
        ["Đang làm", "23/11/2026", "Chưa có", "Tháng 11/2026"],
        [
          "Cũng phiếu đó, đã kết thúc",
          "23/11/2026",
          "05/12/2026",
          "Tháng 12/2026",
        ],
        ["Báo giá", "20/12/2026", "Chưa có", "Tháng 12/2026"],
      ],
    },
    {
      title: "Thứ tự và dòng tổng (số ví dụ)",
      head: ["Thứ tự", "Trạng thái", "Phải thu", "Cộng vào dòng tổng"],
      rows: [
        ["1", "Báo giá", "7 triệu", "Có"],
        ["2", "Đang làm", "6 triệu", "Có"],
        ["3", "Kết thúc", "26 triệu", "Có"],
        ["4", "Phiếu hủy", "28 triệu", "Không"],
        ["", "Tổng cộng", "39 triệu", ""],
      ],
    },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Bấm sắp xếp ở một cột thì danh sách theo cột đó, bỏ sắp xếp thì về thứ tự Báo giá, Đang làm, Kết thúc, Hủy.",
        "Chỉ lọc phiếu hủy thì dòng tổng bằng 0.",
        "Bộ lọc Ngày tiếp nhận vẫn còn trong ngăn Bộ lọc, dùng khi muốn lọc đúng ngày xe vào xưởng.",
        "Tab Phiếu dịch vụ OJ có hàng ghim riêng và không lọc sẵn theo tháng.",
      ],
    },
  ],
};

export const FLOWS = { A: pin };
