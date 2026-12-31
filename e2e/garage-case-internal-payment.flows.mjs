// Nội dung trang lưu đồ của `garage-case-internal-payment.e2e.mjs`: làn, ô, mũi tên, bảng ví dụ.
// Ảnh, thao tác và kết quả kiểm tra do kịch bản gắn vào lúc chạy.
const ADVISOR = {
  id: "adv",
  title: "Cố vấn, kế toán garage",
  sub: "người lập và kiểm phiếu dịch vụ",
};

const entry = {
  title: "Nhập và in Nội bộ thanh toán",
  lead: "Ví dụ đi suốt trang: hạng mục 3.250.000, chiết khấu 325.000, miễn thường 1.500.000, thuế 8%. Xưởng chịu thay khách 1.000.000. Khoản này trừ vào phần khách trả trước thuế, bản thân nó không có thuế.",
  lanes: [ADVISOR],
  phases: [
    { title: "Nhập", col: 0, span: 3, tools: ["Phiếu dịch vụ"] },
    { title: "In", col: 3, tools: ["Bản in A4"] },
  ],
  nodes: [
    {
      id: "over",
      col: 0,
      lane: "adv",
      title: "Nhập quá phần khách trả",
      result: "Ô báo đỏ, không lưu được",
      detail:
        "Mức cao nhất là phần khách trả trước thuế, ở đây là 1.500.000. Xe thường thì là cả phiếu sau chiết khấu.",
    },
    {
      id: "input",
      col: 1,
      lane: "adv",
      title: "Nhập đúng số xưởng chịu",
      result: "Khách trả giảm từ 1.620.000 còn 540.000",
      detail:
        "Phần bảo hiểm giữ nguyên 1.539.000. Khung Nội bộ thanh toán ghi riêng 1.000.000.",
    },
    {
      id: "save",
      col: 2,
      lane: "adv",
      title: "Lưu phiếu",
      result: "Phải thu 2.079.000",
      detail:
        "Khoản nội bộ ghi vào chi phí khi phiếu hoàn thành, không thu ai.",
    },
    {
      id: "print",
      col: 3,
      lane: "adv",
      title: "In báo giá",
      result: "Cột Nội bộ thanh toán có số",
      detail: "Cột này không có thuế. Cột Khách hàng thanh toán là 540.000.",
    },
  ],
  edges: [
    { from: "over", to: "input" },
    { from: "input", to: "save" },
    { from: "save", to: "print" },
  ],
  tables: [
    {
      title: "Các khoản của phiếu ví dụ",
      head: ["Bên", "Trước thuế", "Thuế 8%", "Tổng"],
      rows: [
        ["Bảo hiểm", "1.425.000", "114.000", "1.539.000"],
        ["Khách hàng", "1.500.000 − 1.000.000 = 500.000", "40.000", "540.000"],
        ["Nội bộ", "1.000.000", "0", "1.000.000"],
        ["Tổng phiếu", "2.925.000", "154.000", "3.079.000"],
      ],
    },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Hóa đơn của khách ghi số khách thực trả, ở đây là 540.000. Hóa đơn của bảo hiểm không đổi.",
        "Xe thường: báo giá có thêm dòng Nội bộ thanh toán, Tổng cộng là số khách thực trả.",
      ],
    },
  ],
};

const old = {
  title: "Phiếu cũ: mở ra và lưu lại",
  lead: "Phiếu lập trước khi đổi cách tính vẫn giữ số cũ. Mở sửa rồi bấm Lưu thì phiếu tính lại, kể cả khi không đổi ô nào.",
  lanes: [ADVISOR],
  phases: [{ title: "Lưu lại", col: 0, span: 3, tools: ["Phiếu dịch vụ"] }],
  nodes: [
    {
      id: "view",
      col: 0,
      lane: "adv",
      title: "Mở phiếu cũ",
      result: "Khách trả vẫn là 1.620.000",
      detail: "Chỉ xem thì số không đổi.",
    },
    {
      id: "edit",
      col: 1,
      lane: "adv",
      title: "Mở sửa, bấm Lưu thay đổi",
      result: "Màn hình hiện số mới 540.000",
      detail: "Không cần đổi ô nào.",
    },
    {
      id: "warn",
      col: 2,
      lane: "adv",
      title: "Xác nhận khi phiếu đã có hóa đơn",
      result: "Xem lại thì chưa lưu, Vẫn lưu thì phiếu tính lại",
      detail: "Phiếu chưa có hóa đơn thì lưu luôn, không hỏi.",
    },
  ],
  edges: [
    { from: "view", to: "edit" },
    { from: "edit", to: "warn" },
  ],
  lists: [
    {
      title: "Trường hợp bị chặn",
      items: [
        "Phiếu ERP đã hoàn thành và đã có phiếu thu trừ nợ: không sửa được báo giá, phiếu giữ số cũ.",
        "Hóa đơn đã gắn không tự sửa theo, cần kiểm lại sau khi lưu.",
      ],
    },
  ],
};

export const FLOWS = { A: entry, B: old };
