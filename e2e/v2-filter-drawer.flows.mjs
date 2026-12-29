// Nội dung trang lưu đồ của `v2-filter-drawer.e2e.mjs`: làn, ô, mũi tên, bảng ví dụ.
// Ảnh, thao tác và kết quả kiểm tra do kịch bản gắn vào lúc chạy.
const USER = {
  id: "user",
  title: "Người dùng",
  sub: "mọi bảng V2 có nút Bộ lọc",
};

const filter = {
  title: "Lọc bảng theo cột",
  lead: "Ví dụ đi suốt trang: anh cần xem các đề nghị mua hàng theo một trạng thái. Mở Bộ lọc, chọn trạng thái ngay trên danh sách cột, bấm Áp dụng. Lần sau mở lại, giá trị đang lọc hiện sẵn trên dòng.",
  lanes: [USER],
  phases: [
    { title: "Mở", col: 0, tools: ["Mua hàng Garage"] },
    { title: "Chọn điều kiện", col: 1, tools: ["Ngăn Bộ lọc"] },
    { title: "Xem và gỡ", col: 2, span: 2, tools: ["Bảng", "Ngăn Bộ lọc"] },
  ],
  nodes: [
    {
      id: "open",
      col: 0,
      lane: "user",
      title: "Mở Bộ lọc",
      result: "Ngăn lọc hiện bên phải, bảng vẫn thấy",
      detail: "Mỗi cột một dòng, xếp đúng thứ tự cột trên bảng.",
    },
    {
      id: "pick",
      col: 1,
      lane: "user",
      title: "Chọn trạng thái",
      result: "Giá trị hiện ngay trên dòng",
      detail: "Bảng chưa đổi cho tới khi bấm Áp dụng.",
    },
    {
      id: "result",
      col: 2,
      lane: "user",
      title: "Xem kết quả",
      result: "Bảng chỉ còn dòng khớp",
      detail: "Số trên nút Bộ lọc cho biết đang có mấy điều kiện.",
    },
    {
      id: "clear",
      col: 3,
      lane: "user",
      title: "Gỡ điều kiện",
      result: "Bảng hiện lại đủ dòng",
      detail: "Bấm dấu ✕ trên dòng để gỡ một cột, hoặc Xóa tất cả để gỡ hết.",
    },
  ],
  edges: [
    { from: "open", to: "pick" },
    { from: "pick", to: "result" },
    { from: "result", to: "clear" },
  ],
  tables: [
    {
      title: "Mở một cột sẽ thấy gì",
      head: ["Loại cột", "Hiện sẵn", "Gập lại"],
      rows: [
        [
          "Chữ",
          "Ô tìm và danh sách giá trị",
          "Điều kiện khác: chứa, bắt đầu bằng...",
        ],
        ["Trạng thái", "Ô tìm và danh sách giá trị", "Không có"],
        ["Số", "So sánh: lớn hơn, trong khoảng...", "Chọn từ danh sách"],
        ["Ngày", "Chọn nhanh, từ ngày, đến ngày", "Không có"],
      ],
    },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Đóng ngăn lọc mà chưa bấm Áp dụng thì bảng giữ nguyên.",
        "Trên điện thoại, mở dòng ra mới thấy nút sắp xếp.",
        "Phần đang gập mà có điều kiện thì tự mở.",
      ],
    },
  ],
};

const saved = {
  title: "Lưu và dùng lại bộ lọc",
  lead: 'Ví dụ: bộ lọc theo trạng thái ở lưu đồ trước được dùng mỗi ngày, nên anh lưu lại với tên "Theo dõi hằng ngày" rồi bấm một lần là có.',
  lanes: [USER],
  phases: [
    { title: "Lưu", col: 0, tools: ["Ngăn Bộ lọc"] },
    { title: "Dùng lại", col: 1, tools: ["Hàng Đã lưu"] },
    { title: "Sửa, xóa", col: 2, span: 2, tools: ["Menu ba chấm"] },
  ],
  nodes: [
    {
      id: "save",
      col: 0,
      lane: "user",
      title: "Lưu bộ lọc",
      result: "Tên bộ lọc hiện ở hàng Đã lưu",
      detail: "Nút Lưu bộ lọc chỉ bấm được khi đã có điều kiện.",
    },
    {
      id: "use",
      col: 1,
      lane: "user",
      title: "Bấm để dùng",
      result: "Bảng lọc ngay, bấm lại để bỏ",
      detail: "Bấm Áp dụng sau đó thì bộ lọc vẫn giữ nguyên.",
    },
    {
      id: "edit",
      col: 2,
      lane: "user",
      title: "Đổi tên hoặc điều kiện",
      result: "Tên mới hiện ở hàng Đã lưu",
      detail: "Mở menu ba chấm ở cuối hàng Đã lưu.",
    },
    {
      id: "delete",
      col: 3,
      lane: "user",
      title: "Xóa bộ lọc",
      result: "Hỏi lại trước khi xóa",
      detail: "Xóa bộ lọc đã lưu không xóa dữ liệu trên bảng.",
    },
  ],
  edges: [
    { from: "save", to: "use" },
    { from: "use", to: "edit" },
    { from: "edit", to: "delete" },
  ],
  tables: [
    {
      title: "Ví dụ",
      head: ["Việc", "Bảng", "Ngăn Bộ lọc"],
      rows: [
        [
          "Bấm Theo dõi hằng ngày",
          "Lọc theo trạng thái đã lưu",
          "Dòng Trạng thái hiện giá trị",
        ],
        ["Bấm lại lần nữa", "Hiện đủ dòng", "Không còn điều kiện"],
      ],
    },
  ],
  lists: [
    {
      title: "Trường hợp bị chặn",
      items: [
        "Chưa có điều kiện nào thì không lưu được.",
        "Hai bộ lọc trong cùng bảng không được trùng tên.",
        "Mỗi bảng lưu tối đa 50 bộ lọc.",
      ],
    },
  ],
};

const sort = {
  title: "Sắp xếp ngay trong ngăn lọc",
  lead: "Ví dụ: anh muốn xem đề nghị cũ nhất trước. Mở Bộ lọc, bấm mũi tên ở dòng Ngày đề nghị, bấm Áp dụng. Bấm lần nữa để đảo lại, lần ba để bỏ.",
  lanes: [USER],
  phases: [
    { title: "Mở", col: 0, tools: ["Mua hàng Garage"] },
    { title: "Sắp xếp", col: 1, span: 2, tools: ["Ngăn Bộ lọc", "Bảng"] },
    { title: "Bỏ", col: 3, tools: ["Ngăn Bộ lọc"] },
  ],
  nodes: [
    {
      id: "open",
      col: 0,
      lane: "user",
      title: "Mở Bộ lọc",
      result: "Mỗi dòng có một nút mũi tên",
      detail: "Nút nằm cạnh mũi tên mở dòng.",
    },
    {
      id: "asc",
      col: 1,
      lane: "user",
      title: "Bấm lần một",
      result: "Cũ → mới",
      detail: "Không cần mở dòng. Bảng đổi khi bấm Áp dụng.",
    },
    {
      id: "desc",
      col: 2,
      lane: "user",
      title: "Bấm lần hai",
      result: "Mới → cũ",
      detail: "Mở lại ngăn lọc, nút của cột đang sắp xếp sáng lên.",
    },
    {
      id: "off",
      col: 3,
      lane: "user",
      title: "Bấm lần ba",
      result: "Bỏ sắp xếp",
      detail: "Bấm Áp dụng thì bảng về thứ tự ban đầu.",
    },
  ],
  edges: [
    { from: "open", to: "asc" },
    { from: "asc", to: "desc" },
    { from: "desc", to: "off" },
  ],
  tables: [
    {
      title: "Mỗi loại cột sắp xếp thế nào",
      head: ["Loại cột", "Bấm lần một", "Bấm lần hai"],
      rows: [
        ["Chữ, trạng thái", "A → Z", "Z → A"],
        ["Số", "Nhỏ → lớn", "Lớn → nhỏ"],
        ["Ngày", "Cũ → mới", "Mới → cũ"],
      ],
    },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Mỗi lúc chỉ sắp xếp theo một cột. Bấm cột khác thì cột cũ tự bỏ.",
        "Cột đang ẩn khỏi bảng vẫn sắp xếp được.",
        "Dấu ✕ và Xóa tất cả chỉ gỡ điều kiện lọc, không gỡ sắp xếp.",
        "Lưu bộ lọc thì chiều sắp xếp được lưu theo.",
      ],
    },
  ],
};

export const FLOWS = { A: filter, B: saved, C: sort };
