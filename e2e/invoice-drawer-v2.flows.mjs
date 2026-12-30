// Nội dung trang lưu đồ của `invoice-drawer-v2.e2e.mjs`. Ảnh và kết quả kiểm tra do kịch bản gắn lúc chạy.
const ACCOUNTANT = { id: "acc", title: "Kế toán" };
const SYSTEM = { id: "sys", title: "Hệ thống tự làm", auto: true };

const parties = {
  title: "Đọc nhanh một hóa đơn",
  lead: "Ví dụ đi suốt trang: hóa đơn mua vào số 207 của Minh Phát bán cho Sao Mai. Tên, mã số thuế và dòng hàng trong ảnh là dữ liệu mẫu.",
  lanes: [ACCOUNTANT],
  phases: [
    { title: "Mở hóa đơn", col: 0, tools: ["Hóa đơn"] },
    { title: "Xem nội dung", col: 1, span: 3, tools: ["Tab Chi tiết"] },
  ],
  nodes: [
    {
      id: "parties",
      col: 0,
      lane: "acc",
      title: "Xem ai bán, ai mua",
      result: "Biết ngay bên nào là công ty mình",
      detail:
        "Đầu trang ghi Hóa đơn mua vào hoặc Hóa đơn bán ra. Ngay dưới là một khung chia đôi: Bên bán bên trái, Bên mua bên phải, bên của mình có nhãn Công ty mình. Bấm mũi tên ở góc khung thì cả hai bên thu gọn cùng lúc.",
    },
    {
      id: "lines",
      col: 1,
      lane: "acc",
      title: "Chọn phần cần xem",
      result: "Bốn tab con trên một hàng",
      detail:
        "Tài liệu & PDF là tab con thứ tư. Chứng từ liên kết có ba nút Sơ đồ, Cấn trừ, Liên kết tra cứu; mỗi lần hiện một phần nên không phải cuộn.",
    },
    {
      id: "debt",
      col: 2,
      lane: "acc",
      title: "Xem công nợ",
      result: "Còn lại bao nhiêu nằm đầu cột phải",
      detail:
        "Tên và mã số thuế đối tác không lặp lại ở cột phải nữa vì đã có ở khung phía trên.",
    },
    {
      id: "accounting",
      col: 3,
      lane: "acc",
      title: "Xem hạch toán",
      result: "Bút toán, hoặc tài khoản dự kiến",
      detail:
        "Hóa đơn chưa có bút toán thì tab này cho biết sẽ ghi Nợ, Có tài khoản nào theo phân loại. Có bút toán rồi, kể cả đang chờ duyệt, thì chỉ hiện bút toán thật.",
    },
  ],
  edges: [
    { from: "parties", to: "lines" },
    { from: "lines", to: "debt" },
    { from: "debt", to: "accounting" },
  ],
  tables: [
    {
      title: "Bên nào là công ty mình",
      head: ["Loại hóa đơn", "Bên bán", "Bên mua"],
      rows: [
        ["Hóa đơn mua vào", "Nhà cung cấp", "Công ty mình"],
        ["Hóa đơn bán ra", "Công ty mình", "Khách hàng"],
      ],
    },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Khách lẻ không có tên đơn vị: khung Bên mua hiện tên người mua và số CCCD nếu hóa đơn có ghi.",
        "Hóa đơn điều chỉnh, thay thế: có thêm khung Hóa đơn liên quan ở cột phải, ngay sau công nợ.",
        "Phân loại hóa đơn nằm trong Thông tin chung ở cột phải. Khi sửa và đổi phân loại, tài khoản dự kiến hiện ngay dưới ô chọn.",
        "Trên điện thoại: Bên bán và Bên mua xếp trên dưới, cột phải nằm cuối trang.",
      ],
    },
  ],
};

const pdf = {
  title: "Lấy và xem PDF gốc",
  lead: "Hóa đơn 207 tải PDF từ cổng bị lỗi. Kế toán mở tab Tài liệu & PDF, tải lại hoặc tự tải tệp lên, rồi xem ngay tại đó.",
  lanes: [ACCOUNTANT, SYSTEM],
  phases: [
    { title: "Thấy trạng thái", col: 0, tools: ["Cột phải"] },
    { title: "Lấy tệp", col: 1, span: 2, tools: ["Tài liệu & PDF"] },
    { title: "Xem tệp", col: 3, span: 2, tools: ["Danh sách tệp"] },
  ],
  nodes: [
    {
      id: "status",
      col: 0,
      lane: "acc",
      title: "Bấm trạng thái PDF",
      result: "Mở tab Tài liệu & PDF",
      detail:
        "Dòng PDF gốc trong Thông tin chung cho biết đã có tệp, chưa có hay tải lỗi.",
    },
    {
      id: "download",
      col: 1,
      lane: "acc",
      title: "Tải từ cổng",
      result: "Hệ thống lấy PDF của nhà cung cấp",
      detail:
        "Thanh PDF gốc nằm trên cùng, có mã tra cứu, lý do lỗi và nút mở cổng tra cứu.",
    },
    {
      id: "upload",
      col: 2,
      lane: "acc",
      title: "Hoặc tự tải lên",
      result: "Tệp trong máy thành PDF gốc",
      detail:
        "Dùng khi cổng không cho tải tự động. Chỉ nhận PDF, tối đa 10 MB.",
    },
    {
      id: "refresh",
      col: 2,
      lane: "sys",
      kind: "auto",
      title: "Làm mới danh sách tệp",
      result: "Tệp mới hiện ngay, không cần mở lại hóa đơn",
    },
    {
      id: "read",
      col: 3,
      lane: "acc",
      title: "Xem PDF gốc",
      result: "Tệp gốc có nhãn và mở sẵn",
      detail:
        "Cột phải vẫn mở để đối chiếu công nợ với PDF. Ảnh chụp từ hóa đơn khác đã có PDF; khung xem để trống vì tệp là hóa đơn thật.",
    },
    {
      id: "side",
      col: 4,
      lane: "acc",
      title: "Thu gọn cột phải",
      result: "Khung xem PDF rộng hơn",
      detail:
        "Chỉ cần khi muốn xem PDF rộng. Các tab con khác cùng thu gọn theo; bấm lại mũi tên để mở.",
    },
  ],
  edges: [
    { from: "read", to: "side" },
    { from: "status", to: "download" },
    { from: "download", to: "upload", label: "Lỗi", labelDy: -14 },
    {
      from: "download",
      fromSide: "t",
      to: "read",
      toSide: "t",
      via: { lane: "acc", side: "top" },
      label: "Tải được",
    },
    { from: "upload", fromSide: "b", to: "refresh", toSide: "t" },
    { from: "refresh", to: "read", toSide: "b" },
  ],
  tables: [
    {
      title: "Hai chỗ tải lên khác nhau",
      head: ["Nút", "Dùng cho", "Kết quả"],
      rows: [
        ["Tải lên PDF gốc", "Bản PDF của chính hóa đơn", "Thành PDF gốc"],
        [
          "Ô tải lên dưới danh sách tệp",
          "Hợp đồng, bảng kê, tài liệu khác",
          "Thành tệp đính kèm, không đổi PDF gốc",
        ],
      ],
    },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Lỗi ghi Cần tải tay: nút Tải lên PDF gốc đứng trước nút tải từ cổng.",
        "Đang sửa hóa đơn mà mở tab này: biểu mẫu sửa vẫn nằm ở cột phải.",
        "Tài khoản chỉ có quyền xem: vẫn xem và tải tệp về được, không thấy hai nút lấy PDF.",
      ],
    },
  ],
};

export const FLOWS = { A: parties, B: pdf };
