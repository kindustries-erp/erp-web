// Nội dung trang lưu đồ của `spreadsheet-personal-pivot.e2e.mjs`. Ảnh, thao tác và kết quả do kịch bản gắn vào lúc chạy.
const USER = { id: "user", title: "Người dùng", sub: "chủ bảng tính" };
const SYSTEM = { id: "sys", title: "Hệ thống tự làm", auto: true };

const pivot = {
  title: "Tổng hợp số liệu bằng pivot",
  lead: "Ví dụ đi suốt trang: bảng thu chi có Ngày, Đối tượng, Loại, Hạng mục, Số tiền. Cần biết mỗi đối tượng đã chi bao nhiêu từng tháng.",
  lanes: [USER, SYSTEM],
  phases: [
    { title: "Tạo", col: 0, tools: ["Nút Pivot"] },
    { title: "Chọn cột", col: 1, tools: ["Cấu hình pivot"] },
    { title: "Xem và kiểm lại", col: 2, span: 2, tools: ["Sheet pivot"] },
    { title: "Lưu, xuất", col: 4, tools: ["Lưu", "Tệp"] },
  ],
  nodes: [
    {
      id: "create",
      col: 0,
      lane: "user",
      title: "Tạo pivot từ bảng",
      result: "Sheet mới Pivot 1",
      detail:
        "Đứng ở một ô bất kỳ trong bảng, dòng đầu là tên cột. Muốn lấy một phần bảng thì bôi chọn phần đó trước. Trang chọn sẵn một cột chữ làm Hàng và một cột số để cộng.",
    },
    {
      id: "config",
      col: 1,
      lane: "user",
      title: "Chọn Hàng, Cột, Bộ lọc",
      result: "Bảng tổng hợp đổi ngay",
      detail:
        "Hàng là thứ liệt kê theo chiều dọc, Cột là chiều ngang, Giá trị là số cần tính. Cột ngày tự nhóm theo tháng, đổi được sang quý hoặc năm.",
    },
    {
      id: "auto",
      col: 2,
      lane: "sys",
      kind: "auto",
      title: "Tự tính lại khi sửa nguồn",
      result: "Không cần bấm làm mới",
      detail:
        "Sửa số ở bảng nguồn thì pivot và công thức trỏ vào pivot đổi theo. Gõ thêm dòng ngay dưới bảng thì pivot lấy luôn dòng đó.",
    },
    {
      id: "drill",
      col: 3,
      lane: "user",
      title: "Bấm đúp xem dòng gốc",
      result: "Sheet mới liệt kê các dòng",
      detail:
        "Dùng khi thấy một số lạ và muốn biết nó gồm những khoản nào. Bấm mũi tên cạnh tên nhóm để thu gọn.",
    },
    {
      id: "save",
      col: 4,
      lane: "user",
      title: "Lưu và xuất Excel",
      result: "Mở lại vẫn sửa được pivot",
      detail:
        "Cấu hình lưu cùng bảng tính. File Excel chứa kết quả của pivot dưới dạng số, không phải PivotTable của Excel.",
    },
  ],
  edges: [
    { from: "create", to: "config" },
    { from: "config", to: "auto", toSide: "l" },
    { from: "config", to: "drill" },
    { from: "drill", to: "save" },
  ],
  lists: [
    {
      title: "Trường hợp hay gặp",
      items: [
        "Giá trị có thể là Tổng, Đếm, Đếm không trùng, Trung bình, Lớn nhất, Nhỏ nhất; hiện theo số hoặc phần trăm.",
        "Kéo tay nắm bên trái tên cột để đổi thứ tự nhóm.",
        "Muốn sửa tay hoặc tô màu kết quả: bấm Chuyển thành bảng thường. Từ lúc đó bảng không tự tính lại.",
        "Cột tiền có ô lỗi hoặc ô chữ: bảng cấu hình báo số ô không được tính.",
      ],
    },
    {
      title: "Trường hợp bị chặn",
      items: [
        "Gõ vào sheet pivot: trang không nhận và nhắc đổi ở bảng cấu hình.",
        "Xóa sheet đang là nguồn: trang hỏi trước, pivot giữ số cuối cùng dưới dạng bảng thường.",
        "Kết quả vượt 5.000 dòng hoặc 52 cột: trang báo, không vẽ thiếu.",
        "Không lập pivot từ một pivot khác hoặc gộp nhiều sheet.",
      ],
    },
  ],
};

export const FLOWS = { A: pivot };
