# Bảng kê HHDV theo đối tác trong drawer hóa đơn V2

Track: T2 (module V2 có sẵn). Repo: `erp-api`, `erp-web`, nhánh `erp-master`.
Structure: `/erp-api-structure` + `/erp-ui-structure` + `/standardize-table`
Consistency Check: đạt.
Plane: Story KINDU-5317, task KINDU-5328 đến KINDU-5338.

## 🔎 Tiền lệ trên Plane
Không có việc trùng cho "HHDV", "bảng kê" (chỉ có xuất Excel garage). Tạo mới, liên kết KINDU-5288.

## Hiện trạng (đo chỉ đọc trên `erp_demo`)

| Phát hiện | Cách xử lý |
| :-- | :-- |
| 732 hóa đơn có tổng dòng lệch tiền trước thuế ở đầu hóa đơn, chủ yếu do dòng chiết khấu cũ lưu số dương (bán ra thừa 1.961.275.133đ, mua vào 16.915.644đ) | Nhận ra dòng chiết khấu, tính số âm |
| 16.702 dòng có thuế suất nhưng tiền thuế bằng 0 | Tính trong SQL, hiện cảnh báo |
| 720 dòng thuộc hóa đơn bị thay thế | Gạch ngang, không cộng, ghi rõ số đã loại |
| 1.073 dòng bán ra không có MST người mua | Báo rõ, không gom |

Quy tắc dòng chiết khấu (dòng cũ chưa có `lineKind`), cần đủ hai điều kiện: diễn giải bắt đầu bằng
"Giảm…", "Chiết khấu", "Khấu trừ", "Mức khấu trừ", "Khoản miễn thường"; và đổi dấu các dòng đó thì
tổng khớp đầu hóa đơn. Chỉ dựa vào chữ thì sai ("Giảm xóc", 547 hóa đơn bán ra vốn đã khớp).

## 📝 Spec
- **AC-1:** Tab con chỉ gồm dòng hàng cùng MST, cùng chiều; bấm số hóa đơn mở hóa đơn đó.
- **AC-2:** Tìm, lọc, sắp xếp, phân trang ở server theo đúng số đang hiển thị.
- **AC-3:** Dòng chiết khấu mang số âm; không lọc thì tổng trước thuế bằng tổng hóa đơn được tính, trừ hóa đơn đã báo lệch hoặc không có dòng.
- **AC-4:** Hóa đơn bị thay thế/hủy không vào tổng và có ghi chú; số tự tính có cảnh báo.
- **AC-5:** Tab "Chi tiết hóa đơn" dùng cùng quy tắc.
- **AC-6:** VI/EN, mobile, tab key cũ vẫn mở đúng chỗ.

Ngoài phạm vi: tổng hợp theo mặt hàng, xuất Excel, tab bảng kê ở trang danh sách, "Biến động & Phân tích", sửa dữ liệu cũ, màn V1.

## 📋 Task
- [x] **2.1.1** (KINDU-5328) Hàm thuần nhận dòng chiết khấu + spec
- [x] **2.1.2** (KINDU-5329) Áp dụng vào chi tiết hóa đơn
- [x] **2.2.1** (KINDU-5330) SQL và whitelist cột
- [x] **2.2.2** (KINDU-5331) `InvoiceLinesQueryService` + DTO
- [x] **2.2.3** (KINDU-5332) Controller + spec
- [x] **3.1.1** (KINDU-5333) DTO, API client, adapter, query web
- [x] **3.2.1** (KINDU-5334) Cột và `InvoicePartnerLinesPanel`
- [x] **3.2.2** (KINDU-5335) Tab con, tab key `partnerLines`, VI/EN
- [x] **4.1.1** (KINDU-5336) QC số liệu trên `erp_demo`
- [x] **4.1.2** (KINDU-5337) E2E desktop, mobile
- [x] **4.2.1** (KINDU-5338) check:ci, audit, skill, AFFiNE

Rollback: revert commit, không đổi DB.

## ⏸️ Session Checkpoint
- **Active Task**: None
- **Tiến độ chi tiết**: xong toàn bộ, chưa commit và push.
- **Hành động tiếp theo khi Resume**: commit và push hai repo khi được yêu cầu.
