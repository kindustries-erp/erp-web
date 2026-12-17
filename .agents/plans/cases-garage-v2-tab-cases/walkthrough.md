# Walkthrough: garage-cases V2, đợt 1 (tab Phiếu dịch vụ và drawer chi tiết)

Story KINDU-2301. Chốt ngày 2026-11-30. Kế hoạch: [implementation_plan.md](implementation_plan.md); đối chiếu chức năng: [parity.md](parity.md); quy tắc tiền: [money-rules.md](money-rules.md); backfill: [production-backfill-runbook.md](production-backfill-runbook.md).

**Kết luận:** đợt 1 làm xong phạm vi đã duyệt, trừ task 2.2.10 (ghi sổ, chưa duyệt). V2 chạy song song V1. **Chưa thể tắt V1** (mục 5, 6) và **chưa sẵn sàng backfill production**.

## 1. Đã giao
- **Trang** `/garage-cases-v2?tab=overview|cases`, chỉ admin; khi chạy dev thêm `ai-test-admin@example.com`. `/garage-cases` (V1) giữ nguyên.
- **Bảng:** cột, lọc, sắp xếp, dòng tổng, 3 view hệ thống và view tùy chỉnh, nhóm trạng thái, thao tác dòng, đổi phân loại và cờ loại trừ ngay trên dòng, cột cảnh báo, thu dư, chi dư.
- **Drawer:** báo giá, tài chính (chỉ xem), sơ đồ chứng từ (chỉ xem), khách hàng, lịch sử, cột phải; sửa cấu hình ERP.
- **Đồng bộ KGara** (một phiếu và theo kỳ) và **xuất Excel** bảng kê qua API V2.
- **API và dữ liệu:** V2 tự tính tiền (`rules/`), lưu `data_warnings`, đọc dữ liệu V1 qua một cửa `legacy-source/`, ghi cấu hình có mirror một chiều sang V1.
- **Công cụ:** script kiểm bất biến, backfill, khôi phục backfill (đã diễn tập trên DB tạm).

## 2. Tiêu chí chấp nhận

| AC | Kết quả | Bằng chứng và giới hạn |
|---|---|---|
| 1 Đường dẫn, quyền | Đạt (đã đổi) | Anh yêu cầu thêm tài khoản thử, chỉ ở bản dev. Chốt admin có 5 test; chưa thử bằng bản build production |
| 2 Đủ chức năng | Đạt trong phạm vi đợt 1 | [parity.md](parity.md) mục 9. Mục đợt 2 và chỗ còn thiếu ở mục 5 dưới |
| 3 Số đúng quy tắc | Đạt | Bất biến chạy 2026-11-30 trên `erp_greenway_staging` (chỉ đọc): `MISMATCH 0`, `UNEXPLAINED 0`; 768 phiếu, 5.574 dòng |
| 4 Lọc, sắp, tổng | Đạt | Cùng lần chạy: 5 bộ lọc, tổng bằng tổng dòng |
| 5 Drawer | Đạt | Vitest, jest; đã xem 5 tab trên trình duyệt desktop và mobile (4.1.3) |
| 6 Ghi cấu hình | Đạt, kiểm thật 1 phiếu | Smoke `GR-PDV2611-0029`: ghi chú và `excludeFromReports`, V2, V1, sổ nợ cùng đổi rồi hoàn nguyên, không sinh override. Đổi phân loại chỉ có jest |
| 7 Không gọi `/api/v1` | Đạt, 1 ngoại lệ | Code core và module không còn `api/v1`. Ngoại lệ: logo báo giá dùng URL lưu trong Hồ sơ công ty (`/api/v1/files/:id`) |
| 8 Đồng bộ, xuất Excel | Đạt qua API | Đồng bộ thật 1 phiếu; xuất thật 1 file, 7 sheet, 6 tổng khớp danh sách. Chưa bấm nút trên giao diện |
| 9 Chuẩn V2 | Đạt, có ngoại lệ | Core và module `cases-garage` trong `src/v2` chỉ import auth store của V1. `App.tsx` vượt ngưỡng dòng (legacy) |
| 10 Quy tắc tiền được duyệt | Đạt | [money-rules.md](money-rules.md), mỗi khoản có test |
| 11 Một cửa đọc V1 | Đạt | `legacy-source/legacy-boundary.spec.ts` |
| 12 Cảnh báo nhìn và lọc được | Đạt | Cột cảnh báo, thu dư, chi dư; jest và vitest |
| 13 Hai tab bằng nhau | Đạt | Bất biến 2026-11-30: 13 tháng khớp |

Lệch so với số trên màn hình V1 (735 phiếu, đã phân loại hết): doanh thu và chi phí 61 phiếu do chiết khấu TK521; 3 phiếu V1 lưu cột khác sổ lãi gộp (lãi đổi theo ở 3 phiếu); còn thu 145 phiếu chưa hoàn thành (V2 để trống).

## 3. Trạng thái triển khai (2026-11-30)
- Đã push `erp-master`: erp-api `10d8eb7f`, erp-web `d619f723`; CI xanh, deploy `elite` (demo). Chưa smoke giao diện bản deploy.
- Commit local, **chưa push:** erp-api `60c7da3c`, erp-web `10de245d` (script khôi phục, runbook), và tài liệu của 4.3.1 khi được commit.
- Greenway staging và production: chưa sync trong đợt này; chưa kiểm bản code đang chạy ở đó. Backfill production chưa chạy.

## 4. Chờ anh quyết định
1. **Task 2.2.10:** ghi sổ nợ phải trả cho 33 phiếu trên staging. Chưa duyệt; đề xuất chưa chạy.
2. **"Số xe · số lệnh" ở tab Tổng quan:** xe đếm mọi lệnh chưa hủy (giống V1), lệnh chỉ đếm hoàn thành. Đề xuất: đếm xe của lệnh hoàn thành.
3. **Tên chi nhánh:** V2 hiện tên chi nhánh ERP, V1 hiện tên chi nhánh KGara (parity mục 7). Cần xác nhận chấp nhận.
4. **Kế toán xem:** phải trả đã `VOID` (ví dụ `GR-PDV2609-0025`), phiếu chi dư, phiếu bị loại khỏi công nợ mà chưa phân loại.

5. **Khoản `TienFeedback` của KGara có được trừ khỏi phải thu không** (mục 4.1).

### 4.1. Vì sao phải thu KH + BH khác tổng phải thu (task 4.3.2)
Đo 2026-11-30 trên `erp_greenway_staging`, chỉ đọc.
- File xuất kỳ tháng 10: 2/45 phiếu, đủ 9.446.000: `GR-PDV2610-0004` thiếu 9.302.000, `GR-PDV2610-0056` thiếu 144.000.
- Toàn bộ dữ liệu: 20 phiếu hoàn thành mang `SPLIT_MISMATCH`, KH + BH nhỏ hơn tổng 30.053.490. **Cả 20 phiếu, phần thiếu bằng đúng khóa `TienFeedback` của KGara.** V1 đặt nhãn khóa này là "Chiết khấu phản hồi (Feedback)" trong code, nhưng bảng chứa nhãn không được component nào import. Không có phiếu lệch nào thiếu cảnh báo. 2 phiếu khác có `TienFeedback` mà chia vẫn khớp tổng: một đang báo giá, một đã hủy.
- Excel làm đúng quy tắc 2.1: "Phải thu" lấy tổng KGara (`TienCoThue`, gồm cả khoản này), cột KH và BH giữ số chia của KGara (đã bớt khoản này).
- Ảnh hưởng: 15/20 phiếu còn thu, tổng còn thu 158.012.996, trong đó 22.922.250 tương ứng `TienFeedback`. Nếu khoản này là giảm trừ thì còn thu đang cao hơn thật đúng số đó. V2 chưa lưu và chưa hiện khoản này.
- Thực thu không thống nhất: `GR-PDV2604-0019`, `GR-PDV2605-0005` bảo hiểm trả đúng bằng phần BH. `GR-PDV2605-0007`, `GR-PDV2608-0017`, `GR-PDV2608-0026` đã thu đủ tổng; trong đó `GR-PDV2608-0017` có một phiếu thu 2.000.000 (bằng khoản feedback) ghi chú "Chiếc khấu cho khách". Chưa đủ để kết luận bản chất khoản này; cần kế toán xác nhận.

### 4.2. Đối chiếu bản in KGara và đồng bộ lại `GR-PDV2610-0004` (task 4.3.3, 2026-11-30)
- Anh gửi bản in KGara "Lợi nhuận dự kiến": khoản 9.302.000 nằm ở dòng **"Chi phí hoa hồng"**. Lãi tạm tính 22.998.000 = 82.300.000 − 50.000.000 − 9.302.000; lãi có thuế 29.582.000 = 88.884.000 − 50.000.000 − 9.302.000. ERP ra 32.300.000 vì không trừ `TienFeedback`. Công thức mới đối chiếu với 1 bản in.
- Đồng bộ một phiếu trên `erp_greenway_staging` qua `POST /api/v2/cases-garage/:id/sync` (API local, `ai-test-admin`; trả 201). Số tiền ở `cases_garage` và 3 dòng sổ nợ không đổi. Payload KGara mới đổi `TienConPhaiThanhToan` 88.884.000 → **79.582.000** (bằng phần bảo hiểm).
- Đổi kèm theo: `status_name` "Kết thúc" thành trống (payload chi tiết không có tên trạng thái), thêm ngày giao xe, vài khóa xe trong `raw_data` thành trống (cột xe không đổi). Phiếu dự thu trong `kgara_cashflow_vouchers` bị chạm `updated_at`; bảng này không có trong bản chụp trước đồng bộ. Bản chụp: `erp-api/backups/20261130-before-resync-GR-PDV2610-0004-erp_greenway_staging.json`.
- **Sổ nợ:** phiếu có phải thu KHÁCH 9.302.000 đang mở, trong khi KGara in "Khách hàng TT 0". Nguyên nhân: `garage-debt-origin.builder.ts` tính phần khách = tổng − bảo hiểm. Ở 7/7 phiếu `SPLIT_MISMATCH` có dòng phải thu, nợ khách = phần khách của KGara + `TienFeedback`. Phiếu dự thu 88.884.000 cũng lấy theo tổng.
- **Rủi ro trừ hai lần:** 6/20 phiếu đã có bút toán hoa hồng 1543; `GR-PDV2603-0018-Copy1` có bút toán 860.000 bằng đúng feedback. 20 phiếu hoàn thành: lãi ERP 111.290.700, tổng feedback 30.053.490.
- Bản in còn một chỗ lệch ở KGara: phụ tùng SL 1, đơn giá vốn 40.000.000 nhưng thành tiền vốn 50.000.000 (ERP dùng 50.000.000).
- Chưa sửa code và quy tắc tiền. Cần anh duyệt định nghĩa mới trước khi sửa.

## 5. Đợt 2 và việc còn thiếu

### 5.1. Chức năng đợt 2 (đã chốt để sau)
- Thêm, sửa, xóa cấn trừ; gắn hóa đơn; thanh toán theo dòng.
- Thêm, gỡ, sửa liên kết trên sơ đồ chứng từ.
- Xem chứng từ gốc và PDF.
- Đổi URL chính sang V2.

### 5.2. Phải có trước khi thay V1
- Xuất Excel báo cáo kỳ của tab Tổng quan (V2 chưa có; cần plan riêng).
- Chặn Back và reload khi cấu hình còn thay đổi chưa lưu.

### 5.3. Chỉnh nhỏ đã biết
- Cột Tuổi nợ ở tab Khách hàng không lọc, sắp được (API chưa có khóa).
- Mobile: form sửa nằm dưới báo giá; bảng cấn trừ phải cuộn ngang.
- Chế độ báo giá hiện cơ cấu chi phí hai lần.
- Đồng bộ xong khi drawer đã đóng thì không có thông báo.
- "Chi tiết theo đối tượng" mở cùng chỗ với "Xem chi tiết" (giống V1).
- Xuất Excel đọc toàn bộ kết quả lọc, chưa giới hạn số dòng.
- Còn 2 chỗ opacity trên token màu ở file ngoài phạm vi (`GarageVehicleOverrideNotice.tsx`, `GarageCasesTable.progress-columns.tsx`).

### 5.4. Chưa kiểm
- Bấm Lưu và Xuất trên giao diện; mở Excel bằng Microsoft Excel; tải lại Excel sau khi sửa nhãn trạng thái.
- Logo báo giá: API local không đọc được vì bucket local thiếu file; bucket bản deploy chưa kiểm.
- Thanh tab drawer khi cuộn ngang trên desktop; stories chưa xem bằng mắt.
- Phiếu nhập tay và field sửa đè chưa thử trên dữ liệu thật (staging có 0).

## 6. Phụ thuộc V1 còn lại

| Phụ thuộc | Ở đâu | Cần gì để bỏ |
|---|---|---|
| Đồng bộ KGara | `legacy-case-sync.port.ts` gọi bộ đồng bộ V1 | V2 tự đồng bộ, lưu payload gốc không gộp |
| Nguồn dữ liệu phiếu | Projector đọc `kgara_cases` | Như trên |
| Cấn trừ | `kgara_case_settlements`, V1 ghi | Bảng cấn trừ V2 và chuyển dữ liệu cũ |
| Hóa đơn liên kết, lãi gộp | `kgara_case_linked_invoice`, `kgara_gross_profit` | Bảng V2 |
| Sơ đồ chứng từ | `common/services/document-traceability.service.ts`; chưa kiểm chi nhánh cho nút liên quan | Rà quyền chi nhánh hoặc bản V2 |
| Luật công nợ OJ | `legacy-oj.rules.ts` bọc helper V1 | Chuyển luật sang V2 |
| Mirror cấu hình ERP | `legacy-case-config.mirror.ts` | Gỡ khi không còn nơi đọc cột V1 |
| **Công nợ V2** | `debts-garage`, `debts-flow-garage` còn đọc `kgara_cases`, `kgara_case_settlements`, `kgara_gross_profit` (`debts-flow-garage` đọc thêm `kgara_cashflow_vouchers`) | Chuyển hai module sang bảng V2 |
| Chiếu V1 → V2 | Code `kgara-api-core` gọi `notifyCaseProjector` | Bỏ cùng đồng bộ V1 |
| Màn V1 khác | `garage-dashboard`, `garage-cashflow`, `garage-partners`, `garage-debts`… vẫn là trang V1 | Chưa kiểm kê; kiểm kê trước khi tắt |

`cases-dashboard-garage` (tab Tổng quan) không còn đọc `kgara_*`.

## 7. Thứ tự đề xuất
1. Hỏi kế toán về khoản `TienFeedback` (mục 4.1) trước khi người dùng dựa vào số còn thu và cột KH, BH.
2. Anh xem trang trên bản demo, chốt mục 4.
3. Đóng việc mở của runbook trước khi backfill production.
4. Lập plan đợt 2; sau đó mỗi dòng ở mục 6 một plan, bắt đầu từ đồng bộ KGara và cấn trừ.
