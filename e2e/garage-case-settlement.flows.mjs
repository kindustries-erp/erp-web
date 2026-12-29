// Nội dung trang lưu đồ của `garage-case-settlement.e2e.mjs`: làn, ô, mũi tên, trường hợp hay gặp.
// Ảnh, thao tác và kết quả kiểm tra do kịch bản gắn vào lúc chạy.
const ACC = { id: "acc", title: "Kế toán garage", sub: "người thu, chi" };
const SYSTEM = { id: "sys", title: "Hệ thống tự làm", auto: true };
const TAB = ["Tab Tài chính"];

const collect = {
  title: "Thu tiền trong một lần Lưu",
  lead: "Ví dụ đi suốt trang: phiếu xe bảo hiểm có hai khoản phải thu, một của khách, một của bảo hiểm. Khách đã chuyển khoản và có hóa đơn gắn sẵn trong phiếu.",
  lanes: [ACC, SYSTEM],
  phases: [
    { title: "Xem khoản", col: 0, tools: TAB },
    { title: "Thu tiền", col: 1, span: 2, tools: ["Cửa sổ Thu tiền"] },
    { title: "Kết quả", col: 3, tools: TAB },
  ],
  nodes: [
    {
      id: "open",
      col: 0,
      lane: "acc",
      title: "Xem các khoản của phiếu",
      result: "Biết khoản nào còn thiếu gì",
      detail:
        "Mỗi khoản có ba hàng: Tiền, Sao kê, Hóa đơn. Nút bên phải là việc còn thiếu.",
    },
    {
      id: "pay",
      col: 1,
      lane: "acc",
      title: "Chọn sao kê, kiểm hóa đơn",
      result: "Thấy trước những gì sẽ ghi",
      detail:
        "Số tiền điền sẵn. Hóa đơn đã gắn vào phiếu được chọn sẵn, bỏ chọn được.",
    },
    {
      id: "write",
      col: 2,
      lane: "sys",
      kind: "auto",
      title: "Ghi cả chuỗi",
      result: "Đủ hết hoặc không ghi gì",
      detail:
        "Tạo phiếu thu, gắn sao kê, cấn hóa đơn vào khoản, cấn sao kê với hóa đơn.",
    },
    {
      id: "done",
      col: 3,
      lane: "acc",
      title: "Kiểm lại khoản",
      result: "Khoản của khách hiện Xong",
      detail: "Bấm vào mã chứng từ để mở xem.",
    },
  ],
  edges: [
    { from: "open", to: "pay" },
    { from: "pay", to: "write", toSide: "l" },
    { from: "write", to: "done", toSide: "b" },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Khách trả tiền mặt: chọn Tiền mặt, không cần sao kê.",
        "Chưa có hóa đơn: vẫn thu được, bổ sung sau.",
        "Một dòng sao kê trả cho nhiều phiếu: mỗi phiếu lấy một phần, dòng ghi rõ số còn lại.",
        "Khách trả dư: ghi ở phiếu thu chi như trước, cửa sổ này không nhận số vượt nợ.",
      ],
    },
    {
      title: "Trường hợp bị chặn",
      items: [
        "Số tiền vượt số còn nợ hoặc số còn lại của sao kê: báo lỗi, khóa nút Lưu.",
        "Dòng sao kê chuyển vốn nội bộ, hoặc đã có phiếu thu ở dữ liệu cũ: không chọn được.",
        "Thiếu quyền ở bước nào thì bước đó chỉ xem.",
      ],
    },
  ],
};

const complete = {
  title: "Bổ sung chứng từ còn thiếu",
  lead: "Ví dụ: tiền bảo hiểm đã có phiếu thu nhưng quên gắn sao kê, và chưa cấn hóa đơn.",
  lanes: [ACC],
  phases: [
    { title: "Bổ sung", col: 0, span: 2, tools: ["Cửa sổ Bổ sung"] },
    { title: "Kết quả", col: 2, tools: TAB },
  ],
  nodes: [
    {
      id: "fill",
      col: 0,
      lane: "acc",
      title: "Bấm Bổ sung",
      result: "Chỉ hỏi phần còn thiếu",
      detail: "Đã có phiếu thu nên không hỏi lại số tiền.",
    },
    {
      id: "choose",
      col: 1,
      lane: "acc",
      title: "Chọn sao kê và hóa đơn",
      result: "Không sinh phiếu thu thứ hai",
      detail: "Dòng khớp đúng số tiền có nhãn Gợi ý.",
    },
    {
      id: "filled",
      col: 2,
      lane: "acc",
      title: "Kiểm lại khoản",
      result: "Đủ tiền, sao kê, hóa đơn",
      detail: "Công nợ không đổi vì tiền đã trừ nợ từ lúc lập phiếu thu.",
    },
  ],
  edges: [
    { from: "fill", to: "choose" },
    { from: "choose", to: "filled" },
  ],
};

const release = {
  title: "Gỡ khi làm nhầm",
  lead: "Ví dụ: gắn nhầm sao kê cho khoản của khách, sau đó hủy luôn phiếu thu.",
  lanes: [ACC],
  phases: [
    { title: "Gỡ sao kê", col: 0, tools: TAB },
    { title: "Hủy phiếu thu", col: 1, tools: TAB },
  ],
  nodes: [
    {
      id: "unlink",
      col: 0,
      lane: "acc",
      title: "Bấm Gỡ cạnh sao kê",
      result: "Phiếu thu giữ nguyên, nợ không đổi",
      detail: "Phần cấn sao kê với hóa đơn của khoản này cũng được gỡ theo.",
    },
    {
      id: "cancel",
      col: 1,
      lane: "acc",
      title: "Bấm Hủy phiếu",
      result: "Nợ tăng lại đúng số đã thu",
      detail:
        "Phiếu trả cho nhiều khoản thì hộp xác nhận nói rõ còn khoản nào.",
    },
  ],
  edges: [{ from: "unlink", to: "cancel" }],
};

export const FLOWS = { A: collect, B: complete, C: release };
