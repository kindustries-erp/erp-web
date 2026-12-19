import type { ErpHomeGuideMap } from "./erpHomeGuide.type";

export const inventoryGuideVi = {
  "erp-inventory-vouchers": {
    purpose:
      "Nơi ghi mọi lần hàng vào, ra hoặc điều chỉnh kho. Gồm phiếu nhập (NK), phiếu xuất (XK) và phiếu điều chỉnh (KK, DC).",
    steps: [
      "Bấm “Thêm mới” rồi chọn “Nhập kho”, “Xuất kho” hoặc “Điều chỉnh kho”.",
      "Chọn kho, ngày và chứng từ gốc nếu có (đơn mua hàng, đơn bán hàng).",
      "Thêm dòng hàng và số lượng. Phiếu nhiều dòng thì dùng “Nhập từ Excel”.",
      "Với xe, khai báo đủ số khung, số máy, serial xe và serial nội bộ cho từng chiếc.",
      "Phiếu xuất thì chọn đúng loại xuất: bán hàng, sản xuất, bảo hành, nội bộ hoặc khác. Phiếu điều chỉnh thì chọn lý do.",
      "Kiểm tra lại rồi ghi nhận phiếu; tồn kho đổi theo ngay.",
    ],
    notes: [
      "Phiếu nháp chưa làm thay đổi tồn kho.",
      "Hủy phiếu thì hệ thống tạo bút toán đảo để trả lại tồn, không xóa dấu vết.",
      "Phiếu của lệnh sản xuất do lệnh tự sinh, không cần lập tay.",
    ],
  },
  "erp-inventory-stock": {
    purpose:
      "Xem mỗi mặt hàng còn bao nhiêu, đang giữ chỗ bao nhiêu và còn dùng được bao nhiêu.",
    steps: [
      "Lọc nhanh bằng “Còn tồn kho”, “Hết hàng” hoặc “Tồn âm”.",
      "Đọc ba số chính: tồn thực, giữ chỗ và khả dụng.",
      "Mở “Xem chi tiết” của mặt hàng để xem “Lịch sử xuất nhập kho”.",
      "Bấm “Xuất Excel” khi cần đối chiếu với kiểm kê.",
    ],
    notes: [
      "Khả dụng = tồn thực − giữ chỗ. Hứa giao hàng thì nhìn số khả dụng, không nhìn tồn thực.",
      "Tồn lệch thực tế thì lập phiếu điều chỉnh ở Chứng từ kho, không sửa trực tiếp ở đây.",
    ],
  },
  "inventory-dashboard": {
    purpose:
      "Nhìn nhanh tình hình kho: số mặt hàng, phiếu nhập xuất, hàng sắp hết và hàng nằm lâu không xuất.",
    steps: [
      "Chọn kỳ, kho và loại hàng.",
      "Xem các chỉ số đầu trang.",
      "Kiểm tra nhóm “Hết hàng” và “Sắp hết” để lên kế hoạch mua.",
      "Kiểm tra nhóm “Trì đọng”: hàng từ 90 ngày trở lên chưa xuất.",
    ],
    notes: [
      "Ngưỡng sắp hết tính theo số lượng đủ lắp 5 xe theo BOM; hàng không thuộc BOM thì ngưỡng là 5.",
    ],
  },
  "erp-inventory-tracking": {
    purpose:
      "Tra một chiếc xe hoặc một lô hàng cụ thể theo serial, VIN hoặc số lô: đang ở đâu, đã bán cho ai.",
    steps: [
      "Nhập số serial, VIN hoặc số lô vào ô tìm kiếm.",
      "Xem trạng thái hiện tại: còn tồn, giữ chỗ, đã lắp ráp hay đã bán.",
      "Mở “Xem chi tiết” để xem đầy đủ thông tin.",
      "Dùng “Xem phiếu xuất kho” hoặc “Xem đơn hàng” để mở chứng từ liên quan.",
    ],
    notes: ["Sai số khung hoặc số máy thì dùng “Chỉnh sửa” (cần có quyền)."],
  },
} satisfies ErpHomeGuideMap;
