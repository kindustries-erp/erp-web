// Nội dung trang lưu đồ của `garage-case-print-payment.e2e.mjs`: làn, ô, mũi tên, bảng ví dụ.
// Ảnh, thao tác và kết quả kiểm tra do kịch bản gắn vào lúc chạy.
const ADVISOR = { id: "adv", title: "Cố vấn dịch vụ", sub: "người in phiếu" };
const SYSTEM = { id: "sys", title: "Hệ thống tự làm", auto: true };

const insured = {
  title: "Xe bảo hiểm",
  lead: "Ví dụ đi suốt trang: phiếu 4.320.000, khách trả 2.160.000 và bảo hiểm trả 2.160.000. Khách đã chuyển 2.420.000, dư 260.000; bảo hiểm chưa trả. Bản in ghi riêng từng bên, tiền dư của khách không trừ vào số bảo hiểm còn nợ.",
  lanes: [ADVISOR, SYSTEM],
  phases: [
    { title: "Mở phiếu", col: 0, span: 2, tools: ["Phiếu dịch vụ"] },
    { title: "Xem bản in", col: 2, span: 2, tools: ["Bản in A4"] },
    { title: "Gửi file", col: 4, tools: ["Excel"] },
  ],
  nodes: [
    {
      id: "calc",
      col: 0,
      lane: "sys",
      kind: "auto",
      title: "Tính tiền từng bên",
      result: "Đã trả, còn phải trả, thu dư",
      detail:
        "Số lấy theo sổ công nợ của phiếu, giống cột Còn phải thu và Thu dư ngoài danh sách.",
    },
    {
      id: "menu",
      col: 1,
      lane: "adv",
      title: "Chọn loại bản in",
      result: "Mở hộp thoại in",
      detail:
        "Quyết toán lệnh chỉ có khi phiếu đã hoàn thành. Báo giá in được ở mọi trạng thái.",
    },
    {
      id: "settlement",
      col: 2,
      lane: "adv",
      title: "Xem Quyết toán lệnh",
      result: "Bảng cuối có thêm ba dòng",
      detail:
        "Dòng Thu dư chỉ hiện khi có tiền dư. Bên bảo hiểm nhận tờ này sẽ thấy khách đã trả bao nhiêu.",
    },
    {
      id: "quote",
      col: 3,
      lane: "adv",
      title: "Xem Báo giá sửa chữa",
      result: "Bảng cuối dừng ở Tổng cộng",
      detail:
        "Báo giá xe bảo hiểm không in Đã TT, Còn phải TT, Thu dư. Xem số đã trả ở Quyết toán lệnh.",
    },
    {
      id: "excel",
      col: 4,
      lane: "sys",
      kind: "auto",
      title: "Xuất Excel",
      result: "File có đủ ba dòng đã trả",
      detail:
        "Áp dụng cho cả Xuất Excel báo giá và Xuất Excel quyết toán trong cùng menu.",
    },
  ],
  edges: [
    { from: "calc", to: "menu", toSide: "b" },
    { from: "menu", to: "settlement" },
    { from: "settlement", to: "quote" },
    { from: "quote", to: "excel" },
  ],
  tables: [
    {
      title: "Bảng cuối trang Quyết toán lệnh trong ví dụ",
      head: ["Dòng", "Khách hàng", "Bảo hiểm", "Tổng thành"],
      rows: [
        ["Tổng cộng", "2.160.000", "2.160.000", "4.320.000"],
        ["Đã TT", "2.420.000", "0", "2.420.000"],
        ["Còn phải TT", "0", "2.160.000", "2.160.000"],
        ["Thu dư", "260.000", "0", "260.000"],
      ],
    },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Phiếu chưa thu đồng nào: Đã TT là 0, Còn phải TT bằng Tổng cộng của từng bên.",
        "Cột Khách hàng và BH hiện dấu gạch: phiếu đã thu tiền nhưng sổ công nợ chưa có hoặc lệch tổng phiếu. Cột Tổng thành vẫn có số.",
        "Đang sửa phiếu rồi in ngay: tổng đã đổi so với sổ nên cũng có thể hiện dấu gạch. Lưu phiếu rồi in lại.",
      ],
    },
  ],
};

const plain = {
  title: "Xe thường",
  lead: "Ví dụ: phiếu 2.484.000, khách chuyển 2.505.600. Trước đây bản in ghi Còn phải TT là -21.600.",
  lanes: [ADVISOR],
  phases: [
    { title: "Mở phiếu", col: 0, tools: ["Phiếu dịch vụ"] },
    { title: "Xem bản in", col: 1, tools: ["Bản in A4"] },
  ],
  nodes: [
    {
      id: "menu",
      col: 0,
      lane: "adv",
      title: "Chọn Báo giá sửa chữa",
      result: "Mở hộp thoại in",
      detail: "Mở phiếu, bấm In báo giá rồi chọn loại bản in.",
    },
    {
      id: "quote",
      col: 1,
      lane: "adv",
      title: "Xem khối tổng tiền",
      result: "Còn phải TT là 0, có dòng Thu dư",
      detail:
        "Khách trả đủ hoặc chưa trả hết thì không có dòng Thu dư. Số tiền bằng chữ vẫn là Tổng cộng.",
    },
  ],
  edges: [{ from: "menu", to: "quote" }],
};

export const FLOWS = { A: insured, B: plain };
