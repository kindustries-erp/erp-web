// Nội dung trang lưu đồ của `garage-case-payers.e2e.mjs`: làn, ô, mũi tên, bảng ví dụ.
// Ảnh, thao tác và kết quả kiểm tra do kịch bản gắn vào lúc chạy.
const payers = {
  title: "Xem và nhập phần Bảo hiểm trả, Khách hàng trả",
  lead: "Ví dụ đi suốt trang: phiếu xe bảo hiểm có tổng hạng mục 4.950.000, thuế 8%, miễn thường 925.926. Mỗi bên trả có khung riêng, từng khoản đánh số và dòng tổng ghi công thức.",
  lanes: [
    {
      id: "adv",
      title: "Cố vấn, kế toán garage",
      sub: "người lập và kiểm phiếu dịch vụ",
    },
  ],
  phases: [
    { title: "Xem", col: 0, span: 1, tools: ["Phiếu dịch vụ"] },
    { title: "Nhập", col: 1, span: 3, tools: ["Thông tin báo giá"] },
  ],
  nodes: [
    {
      id: "view",
      col: 0,
      lane: "adv",
      title: "Xem phần trả của từng bên",
      result: "Bảo hiểm trả 4.345.999,92, khách trả 1.000.000,08",
      detail:
        "Hai tổng cộng lại bằng Tổng thanh toán 5.346.000. Rê chuột lên nhãn để xem khoản đó tính từ đâu.",
    },
    {
      id: "deduction",
      col: 1,
      lane: "adv",
      title: "Nhập khoản khách chịu",
      result: "Bảo hiểm trả tự giảm theo",
      detail: "Nhập số trước thuế. Tiền thuế của từng bên tự tính lại.",
    },
    {
      id: "customer",
      col: 2,
      lane: "adv",
      title: "Hoặc nhập thẳng số khách trả",
      result: "Phần vượt miễn thường ghi vào Giảm trừ / Chế tài",
      detail:
        "Dùng khi khách trả thêm một khoản ngoài miễn thường. Nhập ở dòng Trước thuế của khung Khách hàng trả.",
    },
    {
      id: "insurer",
      col: 3,
      lane: "adv",
      title: "Hoặc nhập số bảo hiểm duyệt",
      result: "Phần còn lại chuyển sang khách",
      detail:
        "Nhập ở dòng Trước thuế của khung Bảo hiểm trả, rồi bấm Lưu thay đổi như bình thường.",
    },
  ],
  edges: [
    { from: "view", to: "deduction" },
    { from: "deduction", to: "customer" },
    { from: "customer", to: "insurer" },
  ],
  tables: [
    {
      title: "Các khoản của phiếu ví dụ",
      head: ["Bên trả", "Khoản", "Cách tính", "Số tiền"],
      rows: [
        ["Bảo hiểm", "Trước thuế (1)", "4.950.000 − 925.926 − 0", "4.024.074"],
        ["Bảo hiểm", "Tiền thuế (2)", "(1) × 8%", "321.925,92"],
        ["Bảo hiểm", "Tổng", "(1) + (2)", "4.345.999,92"],
        ["Khách hàng", "Miễn thường (1)", "Nhập tay", "925.926"],
        ["Khách hàng", "Giảm trừ / Chế tài (2)", "Nhập tay", "0"],
        ["Khách hàng", "Tiền thuế (3)", "((1) + (2)) × 8%", "74.074,08"],
        ["Khách hàng", "Tổng", "(1) + (2) + (3)", "1.000.000,08"],
      ],
    },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Xe không có bảo hiểm thì không có hai khung này.",
        "Phiếu KGara lưu số khách trả khác với miễn thường cộng chế tài thì có thêm dòng Chênh lệch, cũng được đánh số và nằm trong công thức.",
        "Phiếu KGara chỉ lưu số đã gồm thuế, nên tiền thuế từng bên được tách theo thuế suất chung của phiếu.",
      ],
    },
  ],
};

export const FLOWS = { A: payers };
