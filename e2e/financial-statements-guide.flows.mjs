// Nội dung trang lưu đồ của `financial-statements-guide.e2e.mjs`: làn, ô, mũi tên, bảng ví dụ.
// Ảnh, thao tác và kết quả kiểm tra do kịch bản gắn vào lúc chạy.
const ACC = { id: "acc", title: "Kế toán", sub: "người xem báo cáo" };
const MASKED = "Số tiền trong ảnh đã được làm mờ.";

const reports = {
  title: "Xem báo cáo tài chính",
  lead: "Ví dụ đi suốt trang: cuối năm, kế toán mở Báo cáo tài chính để xem lãi lỗ, tiền ra vào, tài sản, rồi dò lại từng tài khoản. Bốn tab dùng chung bộ lọc nằm cùng hàng với tên trang.",
  lanes: [ACC],
  phases: [
    { title: "Mở báo cáo", col: 0, tools: ["Báo cáo tài chính"] },
    { title: "Xem ba báo cáo", col: 1, span: 3, tools: ["B02, B03, B01"] },
    { title: "Dò tài khoản", col: 4, tools: ["Cân đối phát sinh"] },
  ],
  nodes: [
    {
      id: "open",
      col: 0,
      lane: "acc",
      title: "Mở trang, chọn bộ lọc",
      result: "Vào thẳng Kết quả kinh doanh",
      detail: `Bật Gồm chờ duyệt để xem trước cả bút toán chưa duyệt. ${MASKED}`,
    },
    {
      id: "notes",
      col: 1,
      lane: "acc",
      title: "Đọc ghi chú ở nút ⓘ",
      result: "Biết số liệu lấy từ đâu",
      detail:
        "Ghi chú không còn nằm phía trên bảng. Rê chuột vào nút ⓘ, trên điện thoại thì chạm.",
    },
    {
      id: "b03",
      col: 2,
      lane: "acc",
      title: "Xem Lưu chuyển tiền tệ",
      result: "Tiền thu, chi từng tháng",
      detail: `B03 lấy từ sao kê và sổ quỹ nên không có ô Sổ và công tắc Gồm chờ duyệt. ${MASKED}`,
    },
    {
      id: "b01",
      col: 3,
      lane: "acc",
      title: "Xem Cân đối kế toán",
      result: "Bảng lệch thì có dòng đỏ báo ngay",
      detail: `Bảng cân thì chỉ hiện nhãn Cân nhỏ cạnh nút ⓘ. ${MASKED}`,
    },
    {
      id: "trial",
      col: 4,
      lane: "acc",
      title: "Mở tài khoản đã tách",
      result: "Từng tài khoản con theo chi nhánh",
      detail: `Tab này có thêm ô Kỳ để xem cả năm hoặc một tháng. ${MASKED}`,
    },
  ],
  edges: [
    { from: "open", to: "notes" },
    { from: "notes", to: "b03" },
    { from: "b03", to: "b01" },
    { from: "b01", to: "trial" },
  ],
  tables: [
    {
      title: "Bốn tab theo thứ tự",
      head: ["Tab", "Mẫu TT133", "Mẫu TT200", "Cho biết"],
      rows: [
        ["Kết quả kinh doanh", "B02-DNN", "B02-DN", "Lãi lỗ từng tháng"],
        [
          "Lưu chuyển tiền tệ",
          "B03-DNN",
          "B03-DN",
          "Tiền thu, chi, tiền cuối kỳ",
        ],
        [
          "Cân đối kế toán",
          "B01-DNN",
          "B01-DN",
          "Tài sản và nguồn vốn cuối từng tháng",
        ],
        [
          "Cân đối phát sinh",
          "Không có",
          "Không có",
          "Số dư và phát sinh từng tài khoản",
        ],
      ],
    },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Người chỉ có quyền sao kê hoặc sổ quỹ chỉ thấy tab Lưu chuyển tiền tệ.",
        "Đổi ô Chế độ chỉ để xem tạm, không đổi hồ sơ công ty.",
        "Dòng Chưa phân loại khác 0 nghĩa là còn tài khoản chưa gắn vào chỉ tiêu nào.",
        "Chi nhánh lấy theo chi nhánh đang chọn ở thanh trên cùng, bỏ chọn là toàn công ty.",
        "Quản trị viên còn thấy trang cũ trùng tên trên menu, ghi thêm (cũ).",
      ],
    },
  ],
};

const setup = {
  title: "Thiết lập trước khi xem",
  lead: "Hai chỗ quyết định báo cáo ra mẫu nào và tách chi nhánh ra sao: Thông tư ở hồ sơ công ty, và mã số hai chữ số của chi nhánh.",
  lanes: [ACC],
  phases: [
    { title: "Hồ sơ công ty", col: 0, tools: ["Chế độ kế toán"] },
    { title: "Chi nhánh", col: 1, tools: ["Mã số chi nhánh"] },
  ],
  nodes: [
    {
      id: "regime",
      col: 0,
      lane: "acc",
      title: "Xem Thông tư đang theo",
      result: "Mặc định cho B01, B02, B03",
      detail:
        "Muốn đổi thì bấm Chỉnh sửa, chọn Thông tư 200 hoặc 133, rồi lưu.",
    },
    {
      id: "branch",
      col: 1,
      lane: "acc",
      title: "Nhập mã số chi nhánh",
      result: "Để trống thì không lưu được",
      detail:
        "Ví dụ 1111021 là tài khoản 1111, chi nhánh 02, sổ tài chính (số 1 cuối).",
    },
  ],
  edges: [{ from: "regime", to: "branch" }],
};

export const FLOWS = { A: reports, B: setup };
