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
        "Thẻ Phải thu là tiền khách và bảo hiểm trả cho garage, thẻ Phải trả là tiền garage trả ra. Mỗi dòng bắt đầu bằng hạng mục và số tiền, nút cuối dòng là việc cần làm.",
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
      result: "Dòng tiền của khách ghi Khớp",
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
      title: "Chọn Gỡ sao kê",
      result: "Phiếu thu giữ nguyên, nợ không đổi",
      detail: "Phần cấn sao kê với hóa đơn của khoản này cũng được gỡ theo.",
    },
    {
      id: "cancel",
      col: 1,
      lane: "acc",
      title: "Chọn Hủy phiếu",
      result: "Nợ tăng lại đúng số đã thu",
      detail:
        "Phiếu trả cho nhiều khoản thì hộp xác nhận nói rõ còn khoản nào.",
    },
  ],
  edges: [{ from: "unlink", to: "cancel" }],
};

const other = {
  title: "Phiếu chưa theo dõi nợ và màn cũ",
  lead: "Ví dụ: phiếu có tiền thu nhưng chưa có khoản phải thu trong sổ nợ, và một phiếu xem ở màn cũ.",
  lanes: [ACC],
  phases: [
    { title: "Màn mới", col: 0, tools: TAB },
    { title: "Màn cũ", col: 1, tools: ["Tài chính & Quyết toán"] },
  ],
  nodes: [
    {
      id: "untracked",
      col: 0,
      lane: "acc",
      title: "Xem phiếu chưa có khoản nợ",
      result: "Phiếu thu vẫn nằm trong bảng",
      detail:
        "Chia theo Khách hàng và Bảo hiểm. Số phải thu lấy từ phiếu dịch vụ, chỉ để đối chiếu, nên không có nút Thu tiền.",
    },
    {
      id: "legacy",
      col: 1,
      lane: "acc",
      title: "Xem cùng cách đọc ở màn cũ",
      result: "Thấy sao kê và hóa đơn của từng khoản tiền",
      detail: "Bấm mã sao kê hoặc số hóa đơn để mở chứng từ.",
    },
  ],
  edges: [{ from: "untracked", to: "legacy" }],
  lists: [
    {
      title: "Cột Tình trạng",
      items: [
        "Khớp: có tiền, có sao kê hoặc tiền mặt, đủ hóa đơn.",
        "Thiếu sao kê, Thiếu hóa đơn: bấm Bổ sung ở cuối dòng.",
        "Chưa cấn: đủ chứng từ nhưng sao kê chưa nối với hóa đơn.",
        "Không thuộc phiếu này: sao kê đang cấn với hóa đơn chưa gắn vào phiếu dịch vụ, cần rà lại.",
        "Chi khác, Thu khác: tiền của phiếu nhưng không nằm trong số phải trả, phải thu.",
        "Phiếu dự thu và phiếu đã hủy nằm ở dòng cuối bảng, không cộng vào tổng.",
      ],
    },
  ],
};

export const FLOWS = { A: collect, B: complete, C: release, D: other };
