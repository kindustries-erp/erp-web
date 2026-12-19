import type { ErpHomeGuideMap } from "./erpHomeGuide.type";

export const manufacturingGuideVi = {
  "erp-bom": {
    purpose:
      "Khai báo định mức linh kiện để lắp một thành phẩm. Lệnh sản xuất dựa vào đây để tính nguyên vật liệu cần xuất.",
    steps: [
      "Tạo BOM mới: nhập tên BOM, chọn thành phẩm và ngày hiệu lực.",
      "Bấm “Thêm dòng” để thêm từng linh kiện: số lượng, đơn vị tính, tỷ lệ hao hụt. Danh sách dài thì dùng “Nhập từ file Excel” theo “Tải file mẫu Excel”.",
      "Bấm “Lưu Nháp” nếu chưa xong, hoặc “Lưu và Áp dụng” để dùng ngay cho sản xuất.",
      "Đổi định mức thì nhân bản BOM cũ, sửa rồi áp dụng bản mới.",
    ],
    notes: [
      "Chỉ BOM đang áp dụng mới chọn được trong lệnh sản xuất.",
      "BOM đã phát sinh sản xuất chỉ sửa được ngày hết hiệu lực và ghi chú.",
      "Không xóa được BOM đang áp dụng; phải “Ngừng áp dụng” trước.",
    ],
  },
  "erp-production": {
    purpose:
      "Điều hành lắp ráp: giữ nguyên vật liệu, xuất kho cho sản xuất và nhập kho thành phẩm.",
    steps: [
      "Tạo lệnh: chọn thành phẩm, số lượng, kho và ngày. Thành phẩm phải có BOM đang áp dụng.",
      "Xác nhận lệnh để giữ chỗ nguyên vật liệu.",
      "Bấm “Bắt đầu sản xuất & Xuất kho”; hệ thống tự sinh phiếu xuất nguyên vật liệu.",
      "Làm xong thì khai báo số khung, số máy, serial rồi bấm “Xác nhận hoàn thành & Nhập kho”; hệ thống tự sinh phiếu nhập thành phẩm.",
      "Kiểm tra xe mới ở trang Thành phẩm.",
    ],
    notes: [
      "Thiếu nguyên vật liệu thì kiểm tra số khả dụng ở Tồn kho trước khi xác nhận.",
      "Hủy lệnh thì hàng đang giữ chỗ được trả lại. Chỉ xóa được lệnh nháp.",
    ],
  },
  "erp-finished-goods": {
    purpose:
      "Danh sách xe thành phẩm theo từng chiếc, kèm số VIN, số máy và trạng thái tồn.",
    steps: [
      "Tìm xe theo số VIN hoặc số máy.",
      "Xem trạng thái để biết xe còn trong kho hay đã xuất.",
      "Mở chi tiết để xem vòng đời của xe từ lúc sản xuất tới lúc bán.",
    ],
    notes: ["Xe xuất hiện ở đây sau khi lệnh sản xuất nhập kho thành phẩm."],
  },
} satisfies ErpHomeGuideMap;
