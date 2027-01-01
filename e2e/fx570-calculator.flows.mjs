// Nội dung trang lưu đồ của `fx570-calculator.e2e.mjs`. Ảnh, thao tác và kết quả do kịch bản gắn vào lúc chạy.
const LANE = { id: "user", title: "Người nhập phiếu", sub: "đang ở form" };

const field = {
  title: "Tính ngay trong ô số",
  lead: "Ví dụ: nhập phiếu dịch vụ, đơn giá đang là 1.000.000 và cần cộng thêm 10%. Không phải rời bàn phím, không phải chép kết quả.",
  lanes: [LANE],
  phases: [
    { title: "Mở máy tính", col: 0, tools: ["Alt+C"] },
    { title: "Tính và chèn", col: 1, span: 2, tools: ["Ctrl+Enter"] },
    { title: "Cất máy", col: 3, tools: ["Esc"] },
  ],
  nodes: [
    {
      id: "open",
      col: 0,
      lane: "user",
      title: "Đứng ở ô Đơn giá, bấm Alt+C",
      result: "Máy tính mở với 1.000.000",
      detail:
        "Máy tính lấy số đang có trong ô và ghi nhớ ô đó làm đích. Máy Mac dùng phím Option thay Alt. Biểu tượng máy tính trong ô vẫn dùng như trước.",
    },
    {
      id: "calc",
      col: 1,
      lane: "user",
      title: "Gõ + 10%",
      result: "Xem trước 1.100.000",
      detail:
        "Cộng hoặc trừ phần trăm tính theo số đứng trước. Nhân và chia giữ như cũ: 200 × 10% = 20.",
    },
    {
      id: "insert",
      col: 2,
      lane: "user",
      title: "Bấm Ctrl+Enter",
      result: "Ô Đơn giá thành 1.100.000",
      detail:
        "Con trỏ về lại ô Đơn giá, gõ tiếp được ngay. Máy tính vẫn mở để tính ô khác.",
    },
    {
      id: "close",
      col: 3,
      lane: "user",
      title: "Trong máy tính, bấm Esc",
      result: "Chỉ máy tính thu lại",
      detail:
        "Phiếu đang nhập không bị đóng. Bấm Alt+C để bật lại, số và nhật ký còn nguyên.",
    },
  ],
  edges: [
    { from: "open", to: "calc" },
    { from: "calc", to: "insert" },
    { from: "insert", to: "close" },
  ],
  tables: [
    {
      title: "Ví dụ phép tính",
      head: ["Gõ vào", "Kết quả", "Trước đây"],
      rows: [
        ["1.000.000 + 10%", "1.100.000", "1.000.000,1"],
        ["1.000.000 - 5%", "950.000", "999.999,95"],
        ["200 × 10%", "20", "20"],
        ["-3^2", "-9", "9"],
        ["(-3)^2", "9", "9"],
      ],
    },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Gọi lại phép tính cũ: khi ô tính trống hoặc vừa tính xong, bấm mũi tên lên, xuống. Đang gõ dở thì mũi tên chỉ di chuyển con trỏ.",
        "Ô tìm nhanh Ctrl+K tính phần trăm theo cùng quy tắc.",
        "Muốn cộng đúng 0,1 thay vì 10% thì gõ 0,1 hoặc đặt trong ngoặc: 100 + (10%).",
        "Màn hình thấp thì phím tự thấp lại; thấp hơn nữa thì cuộn trong máy tính.",
      ],
    },
  ],
};

const many = {
  title: "Mở nhiều máy và bật lại",
  lead: "Ví dụ: đang tính dở đơn giá thì cần tính riêng chiết khấu của phiếu. Mở thêm máy thứ hai, phép tính cũ còn nguyên.",
  lanes: [LANE],
  phases: [
    { title: "Mở thêm", col: 0, span: 2, tools: ["Alt+Shift+C", "Nút +"] },
    { title: "Ẩn và bật lại", col: 2, span: 2, tools: ["Nút ở chân trang"] },
  ],
  nodes: [
    {
      id: "add",
      col: 0,
      lane: "user",
      title: "Bấm + trên máy tính",
      result: "Máy #2 mở bên cạnh",
      detail:
        "Alt+Shift+C cho kết quả như nút +. Mỗi máy có phép tính, Ans, bộ nhớ M, nhật ký và ô đích riêng.",
    },
    {
      id: "full",
      col: 1,
      lane: "user",
      title: "Mở đến máy thứ ba",
      result: "Nút + mờ đi",
      detail:
        "Tối đa ba máy. Alt+Shift+C lúc này đưa con trỏ về máy dùng gần nhất.",
    },
    {
      id: "hide",
      col: 2,
      lane: "user",
      title: "Bấm nút máy tính ở chân trang",
      result: "Cả ba máy thu lại",
      detail:
        "Các máy nằm ở góc dưới bên phải, mỗi máy một thẻ theo tên: fx-570ES, #2, #3.",
    },
    {
      id: "restore",
      col: 3,
      lane: "user",
      title: "Bấm lại nút đó",
      result: "Cả ba máy hiện lại",
      detail:
        "Chỉ cần một máy thì bấm Alt+C để bật máy dùng gần nhất, hoặc bấm đúng thẻ ở góc dưới bên phải.",
    },
  ],
  edges: [
    { from: "add", to: "full" },
    { from: "full", to: "hide" },
    { from: "hide", to: "restore" },
  ],
  tables: [
    {
      title: "Phím tắt",
      head: ["Phím", "Lúc nào", "Kết quả"],
      rows: [
        ["Alt+C", "Chưa mở máy nào", "Mở máy tính, hoặc bật lại máy gần nhất"],
        ["Alt+C", "Con trỏ đang ở ngoài", "Đưa con trỏ vào máy trên cùng"],
        ["Alt+C", "Con trỏ đang trong máy", "Thu máy đó"],
        ["Alt+C", "Đang ở ô số", "Lấy số của ô, ghi nhớ ô làm đích"],
        ["Alt+Shift+C", "Bất kỳ", "Mở thêm một máy trống"],
        ["Ctrl+Enter", "Có ô đích", "Chèn kết quả, con trỏ về ô"],
        ["Esc", "Con trỏ đang trong máy", "Thu máy đó, trả con trỏ về chỗ cũ"],
      ],
    },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Form phủ kín màn hình thì không thấy chân trang: dùng Alt+C.",
        "Bấm X là đóng hẳn máy, nhưng nhật ký của máy đó vẫn còn khi mở lại.",
        "Một ô số chỉ gắn với một máy. Gắn sang máy khác thì máy cũ bỏ ô đó.",
      ],
    },
  ],
};

export const FLOWS = { A: field, B: many };
