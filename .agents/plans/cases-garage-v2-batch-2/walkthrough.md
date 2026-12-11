# Walkthrough: cases-garage V2, đợt 2 (thao tác ghi và việc tồn đợt 1)

Story KINDU-2615. Chốt ngày 2026-12-02. Kế hoạch: [implementation_plan.md](implementation_plan.md); báo cáo kỳ: [period-report.md](period-report.md); đối chiếu chức năng: [../cases-garage-v2-tab-cases/parity.md](../cases-garage-v2-tab-cases/parity.md) mục 10, 10b.

**Kết luận:** code đợt 2 đã push `erp-master` (CI xanh) và sync staging; smoke ghi thật trên staging đạt (2026-12-02). V2 vẫn chạy song song V1, **chưa tắt V1** (mục 5).

## 1. Đã giao
- **Phiếu thu chi từ phiếu dịch vụ** (thay cho cấn trừ, Q4): tab Tài chính có danh sách phiếu thu chi garage V2 của phiếu và nút tạo phiếu điền sẵn. Nội dung và phương thức chọn theo danh mục của API.
- **Hóa đơn liên kết**: gắn từ danh sách hóa đơn V2, gỡ có xác nhận, trên tab Chứng từ và sơ đồ. API V2 ghi bảng V1, đổi cờ công nợ xe OJ cùng transaction, dựng lại sổ nợ sau commit, có audit.
- **Chứng từ gốc**: mở drawer hóa đơn V2 (có PDF) hoặc drawer giao dịch ngân hàng, tiền mặt V2 từ tab Tài chính và sơ đồ.
- **Tab Khách hàng**: lọc khoảng, lọc trống và sắp cột Tuổi nợ phía server.
- **Tab Tổng quan**: xuất Excel báo cáo kỳ đủ 6 mục như V1, chạy nền, có lịch sử.
- **Dữ liệu staging** (anh duyệt): nạp bù 791 phiếu thu chi V1 sang `cashflow_vouchers_garage`; tính lại cảnh báo 7 phiếu (`SUPPORT_PENDING`). Bất biến sau đó `MISMATCH 0`, `UNEXPLAINED 0`.

## 2. Tiêu chí chấp nhận

| AC | Kết quả | Bằng chứng và giới hạn |
|---|---|---|
| 1, 2, 3, 5 | Bỏ theo Q4 | Code cấn trừ và ứng viên thanh toán đã gỡ (2.4.1, 3.0.1) |
| 4 Hóa đơn liên kết | Đạt (local) | jest writer, service integration, controller; vitest panel; E2E gắn, mở, gỡ trên `erp_greenway_test`. Cờ OJ chỉ có jest, chưa kiểm thật trên xe OJ |
| 6 Chứng từ gốc | Đạt (local) | vitest; E2E mở chứng từ gốc của hóa đơn. Giao dịch ngân hàng, tiền mặt chỉ có vitest |
| 7 Tuổi nợ | Đạt | jest cột, vitest; E2E thấy bộ lọc |
| 8 Báo cáo kỳ | Đạt | Staging chỉ đọc: tổng từng sheet khớp màn hình V2, chênh lệch với V1 có lý do ([period-report.md](period-report.md) mục 2.8). E2E tải file qua giao diện |
| 9 Sổ nợ phải trả staging | Đạt | Dry-run 0 thay đổi, không cần ghi |
| 10 Route an toàn | Đạt | DTO class, RBAC, chi nhánh, SQL tham số, transaction khóa phiếu; scanner sạch |
| 11 Chuẩn web | Đạt, 1 ngoại lệ | File mới dưới 180 dòng, i18n VI/EN, E2E mobile 390×844. `App.tsx` (V1, 744 dòng) vượt sẵn |

QC 4.1.1 (2026-12-02): API tsc 0, jest 282 suite / 2.215 test; web tsc 0, vitest 202 file / 1.041 test; eslint, prettier sạch. E2E 4.1.3: 28 PASS / 0 FAIL.

## 3. Quyết định trong đợt
- Q1: V2 ghi vào bảng V1 qua `legacy-source/` cho tới plan tắt V1.
- Q3: giữ tên chi nhánh ERP.
- Q4: thanh toán chỉ qua phiếu thu chi garage V2; bỏ cấn trừ và thanh toán theo dòng.
- Báo cáo kỳ: giữ tên sheet, cột như V1; công nợ lấy sổ nợ V2; thu chi tạm đọc phiếu V1.
- Hộp chọn hóa đơn dùng danh sách hóa đơn V2 (cách 1).

## 4. Lỗi tìm thấy khi kiểm
- E2E bắt lỗi tạo phiếu thu chi trả 400 (nội dung, phương thức ngoài danh mục). Sửa ở 3.6.5 (KINDU-2706).
- Cảnh báo lưu cũ của 7 phiếu sau khi nạp bù; đã tính lại.

## 5. Còn lại
- 4.1.2 xong: smoke API trên `erp_greenway_staging` 15/0, dữ liệu hoàn nguyên, bất biến `MISMATCH 0`.
- Production (mỗi việc duyệt riêng): nạp bù phiếu thu chi V1, tính lại cảnh báo `SUPPORT_PENDING`, backfill cases-garage theo runbook đợt 1.
- Production đã chạy xong 2026-12-02 (runbook đợt 1 mục 9).
- 2026-12-03: V1 garage giữ lại chỉ làm cầu sync KGara → V2; lộ trình mới ở `../cases-garage-v2-tab-cases/implementation_plan.md` mục "Lộ trình tắt V1".
- Trước khi tắt V1: chặn Back/reload khi cấu hình còn thay đổi, đổi URL chính sang V2, chuyển mục Thu chi của báo cáo kỳ sang bảng V2 khi production đã nạp bù.
