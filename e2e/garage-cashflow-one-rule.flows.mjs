// Nội dung trang lưu đồ của `garage-cashflow-one-rule.e2e.mjs`: làn, ô, mũi tên, trường hợp hay gặp.
// Ảnh, thao tác và kết quả kiểm tra do kịch bản gắn vào lúc chạy.
const ACC = { id: "acc", title: "Kế toán garage", sub: "người thu, chi" };
const SYSTEM = { id: "sys", title: "Hệ thống tự làm", auto: true };
const CASHFLOW = ["Trang Thu chi"];
const TAB = ["Tab Tài chính"];

const collect = {
  title: "Thu ở trang Thu chi",
  lead: "Ví dụ đi suốt trang: phiếu xe bảo hiểm, khoản của khách đã có hóa đơn. Kế toán lập phiếu thu ở trang Thu chi và chọn dòng sao kê.",
  lanes: [ACC, SYSTEM],
  phases: [
    { title: "Lập phiếu", col: 0, tools: CASHFLOW },
    { title: "Ghi sổ", col: 1, tools: CASHFLOW },
    { title: "Kết quả", col: 2, tools: TAB },
  ],
  nodes: [
    {
      id: "create",
      col: 0,
      lane: "acc",
      title: "Chọn khoản nợ và sao kê",
      result: "Phiếu thu có đủ hai thông tin",
      detail: "Lập phiếu như trước, không có thao tác mới.",
    },
    {
      id: "net",
      col: 1,
      lane: "sys",
      kind: "auto",
      title: "Cấn sao kê với hóa đơn",
      result: "Cùng lúc với lưu phiếu",
      detail:
        "Chỉ cấn với hóa đơn đã cấn vào khoản mà phiếu trả. Công nợ chỉ trừ một lần.",
    },
    {
      id: "same",
      col: 2,
      lane: "acc",
      title: "Mở phiếu dịch vụ",
      result: "Khoản của khách hiện Xong",
      detail: "Giống hệt khi thu bằng nút Thu tiền ở từng khoản.",
    },
  ],
  edges: [
    { from: "create", to: "net", toSide: "l" },
    { from: "net", to: "same", toSide: "b" },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Khoản chưa có hóa đơn: phiếu vẫn lưu, gắn hóa đơn sau thì hệ thống cấn tiếp.",
        "Người lập không có quyền cấn sao kê: phiếu vẫn lưu kèm cảnh báo, người có quyền bấm Bổ sung sau.",
        "Sửa số tiền: phần cấn tăng, giảm theo.",
      ],
    },
  ],
};

const undo = {
  title: "Gỡ sao kê, hủy phiếu ở trang Thu chi",
  lead: "Hộp xác nhận nói trước những gì sẽ bị gỡ. Phần cấn của khoản khác và phần cấn tay giữ nguyên.",
  lanes: [ACC],
  phases: [
    { title: "Gỡ sao kê", col: 0, tools: CASHFLOW },
    { title: "Hủy phiếu", col: 1, tools: CASHFLOW },
  ],
  nodes: [
    {
      id: "unlink",
      col: 0,
      lane: "acc",
      title: "Bấm Gỡ ở tab Sao kê",
      result: "Phiếu và công nợ giữ nguyên",
      detail: "Phần sao kê đã cấn với hóa đơn được gỡ theo.",
    },
    {
      id: "cancel",
      col: 1,
      lane: "acc",
      title: "Bấm Hủy phiếu",
      result: "Nợ, sao kê, hóa đơn về như trước khi thu",
      detail: "Bấm Quay lại thì không có gì thay đổi.",
    },
  ],
  edges: [{ from: "unlink", to: "cancel" }],
};

const missing = {
  title: "Bổ sung phần cấn còn thiếu",
  lead: "Ví dụ: tiền bảo hiểm đã có phiếu, sao kê, hóa đơn nhưng sao kê chưa cấn với hóa đơn.",
  lanes: [ACC],
  phases: [
    { title: "Thấy việc còn thiếu", col: 0, tools: TAB },
    { title: "Bổ sung", col: 1, tools: ["Cửa sổ Bổ sung"] },
    { title: "Kết quả", col: 2, tools: TAB },
  ],
  nodes: [
    {
      id: "see",
      col: 0,
      lane: "acc",
      title: "Xem hàng Sao kê",
      result: "Chưa cấn với hóa đơn",
      detail: "Trước đây trường hợp này báo Xong.",
    },
    {
      id: "fill",
      col: 1,
      lane: "acc",
      title: "Đọc và bấm Lưu",
      result: "Không phải chọn gì",
      detail: "Cửa sổ chỉ hiện phần sẽ cấn.",
    },
    {
      id: "done",
      col: 2,
      lane: "acc",
      title: "Kiểm lại khoản",
      result: "Khoản của bảo hiểm hiện Xong",
      detail: "Công nợ không đổi.",
    },
  ],
  edges: [
    { from: "see", to: "fill" },
    { from: "fill", to: "done" },
  ],
};

const other = {
  title: "Khoản khác ở tab Tài chính",
  lead: "Form này chỉ còn những việc không làm được ở từng khoản.",
  lanes: [ACC],
  phases: [
    { title: "Xe chưa hoàn thành", col: 0, tools: TAB },
    { title: "Xe đã hoàn thành", col: 1, tools: TAB },
  ],
  nodes: [
    {
      id: "advance",
      col: 0,
      lane: "acc",
      title: "Thu tạm ứng",
      result: "Tự trừ khi xe hoàn thành",
      detail: "Phiếu chưa có khoản phải thu nên vẫn lập phiếu thu ở đây.",
    },
    {
      id: "pay",
      col: 1,
      lane: "acc",
      title: "Lập phiếu chi khác",
      result: "Không trừ công nợ",
      detail:
        "Thu theo khoản thì bấm nút ở từng khoản. Thu dư thì lập ở trang Thu chi.",
    },
  ],
  edges: [{ from: "advance", to: "pay" }],
};

export const FLOWS = { A: collect, B: undo, C: missing, D: other };
