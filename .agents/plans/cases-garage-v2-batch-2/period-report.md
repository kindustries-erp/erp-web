# Báo cáo kỳ Garage V2: nguồn số liệu và chênh lệch với V1

Task 2.3.2.1 (KINDU-2646). Đo trên `erp_greenway_staging` ngày 2026-12-01, chỉ đọc.

V1: `kgara-api-core/services/garage-period-report.service.ts` dựng file từ dữ liệu thô (`GaragePeriodReportData`), rồi `helpers/garage-period-report.helper.ts` ghi sheet. V2 giữ tên sheet và tên cột như V1 (quyết định ngày 2026-12-01), chỉ thay nguồn số liệu.

## 1. Mục và nguồn

| Mục (sheet) | Nguồn V1 | Nguồn V2 | Ghi chú |
|---|---|---|---|
| Tổng quan (Dashboard) | Các mục bên dưới, cộng kỳ liền trước cùng độ dài | Các mục V2 bên dưới, cộng kỳ liền trước | Kỳ trước: `previousPeriodRange`, kẹp theo mốc công nợ 2026-07-01 |
| Lãi lỗ | `GaragePnlService.getPnlReport(năm, tháng)` × 12 tháng | Doanh thu, giá vốn từ phiếu: `cases_garage` (`revenue`, `cost`, `completed_at` giờ VN, `BASE_FILTER`, bỏ `CANCELLED`). Chi phí trực tiếp nhập tay, vận hành, tài chính, bán hàng, hoa hồng: `GarageOpexService.getSummaryByPeriod` qua port `legacy-source/` | V1 không lọc chi nhánh. V2 giữ toàn công ty cho lãi lỗ, vì chi phí vận hành không có chi nhánh |
| Phải thu | `GarageDebtsExportService.loadCustomerRows` (kỳ) | `buildCustomerLedgerQuery` (`debts_garage` RECEIVABLE, `due_base_date` trong kỳ) | Cùng tên cột `GarageDebtExportRow` |
| Phải thu theo nhóm | `getMonthlyReceivablesBreakdown`: Doanh nghiệp, Cá nhân, Bảo hiểm | Sổ nợ: `party_type` INSURER thành nhóm Bảo hiểm. Khách CUSTOMER chia Doanh nghiệp hoặc Cá nhân theo luật của V1 | Luật chia nhóm V1 (`garage-monthly-receivables-breakdown.service.ts`) chưa đọc hết; đọc và mang sang ở 2.3.2.2 |
| Phải trả | `loadSupplierRows` (kỳ) | `buildSupplierLedgerQuery` (`debts_garage` PAYABLE) | Sổ nợ phải trả gồm cả `COMMISSION_BROKER` (hoa hồng môi giới) |
| Nợ quá hạn phải thu, phải chi | Dòng còn mở từ 2026-07-01, tuổi nợ 0-30, 31-60, 61-90, trên 90 | Hai truy vấn sổ nợ trên, `from` = 2026-07-01, `con_phai_thu > 0` | Tuổi nợ tính theo `due_base_date` |
| Thu chi trong kỳ | Sổ quỹ Hub `getPeriodLedger` (`kgara_cashflow_vouchers`), 4 nhóm: Thu, Dự thu, Chi, Dự chi | Phiếu V1 qua port `legacy-source/` (anh chốt cách a, 2026-12-01) | Chuyển sang `cashflow_vouchers_garage` khi đã nạp bù, xem mục 2.3 |

## 2. Chênh lệch đo được

### 2.1 Công nợ (script `reconcile-garage-debts-ledger.ts`, từ 2026-07-01)

| Chỉ tiêu | V1 | V2 = sổ nợ | Lệch |
|---|---:|---:|---:|
| Còn phải thu | 742.698.650 | 742.698.650 | 0 |
| Chi phí phải trả | 1.368.956.618 | 1.319.792.793 | −49.163.825 |
| Đã chi | 589.995.253 | 572.851.588 | −17.143.665 |
| Còn phải trả | 784.604.725 | 756.105.825 | −28.498.900 |

Phải trả lệch 59 (vụ × chỉ tiêu), đều có lý do: chiết khấu TK521 (33) và hệ quả của chênh chi phí (26). `MISMATCH 0`, `UNEXPLAINED 0`.

### 2.2 Lãi lỗ, phần phiếu (hoàn thành từ 2026-06)

| Tháng | Số phiếu V1 = V2 | Doanh thu V2 − V1 | Giá vốn V2 − V1 |
|---|---:|---:|---:|
| 2026-06 | 35 | −9.443.036 | −9.443.036 |
| 2026-07 | 52 | −5.818.260 | −5.818.260 |
| 2026-08 | 65 | −20.338.915 | −20.338.915 |
| 2026-09 | 60 | −4.522.400 | −4.522.400 |
| 2026-10 | 45 | −17.084.000 | −17.084.000 |
| 2026-11 | 38 | −2.175.000 | −2.175.000 |

Doanh thu và giá vốn lệch cùng một số, nên **lãi gộp V1 = V2**. Lý do: V2 trừ chiết khấu TK521 khỏi cả doanh thu và giá vốn. Các dòng chi phí vận hành, tài chính, hoa hồng đọc cùng service V1 nên không lệch.

### 2.3 Thu chi: V2 chưa có dữ liệu

`cashflow_vouchers_garage` trên staging chỉ có 32 phiếu (từ 2026-11). Script `backfill-cashflow-vouchers-garage.ts` (chạy thử, chỉ đọc) báo **791 phiếu V1 chưa có ở V2**, 0 phiếu lệch, 0 trùng mã:

| Loại | Trạng thái | Số phiếu | Tổng tiền |
|---|---|---:|---:|
| Chi | Đã chi | 155 | 1.105.309.081 |
| Chi | Chờ duyệt | 35 | 281.030.721 |
| Thu | (trống) | 205 | 1.695.846.348 |
| Thu | Đã hủy | 38 | 2.503.440 |
| Thu | Dự thu | 287 | 2.425.500.733 |
| Thu | Đã thu | 71 | 508.481.800 |

Đọc `cashflow_vouchers_garage` lúc này thì sheet Thu chi gần như trống. Hai cách:
- (a) Đọc phiếu V1 qua port `legacy-source/` (cùng sổ quỹ Hub) cho tới khi nạp bù xong. Không ghi DB.
- (b) Nạp bù (`--apply`) trên staging và production rồi đọc V2. Đây là thao tác ghi, có dựng lại sổ nợ của vụ liên quan, cần anh duyệt từng môi trường.

### 2.4 Phải thu theo nhóm (sau 2.3.2.2, `PeriodDebtQueryService`)

So với V1 `getMonthlyReceivablesBreakdown`, staging, chỉ đọc:

| Kỳ | Nhóm của từng phiếu | Số tiền |
|---|---|---|
| 11/2026 | khớp | khớp 100% (3 nhóm, 29 phần thu, lệch 0) |
| 08/2026 | khớp | 4 phần thu của khách lệch |
| 07–11/2026 | khớp | 7 phần thu của khách lệch, 1 phiếu chỉ có ở V2 |

Lý do lệch: ở các phiếu này, phần khách cộng phần bảo hiểm theo KGara nhỏ hơn tổng tiền phiếu (ví dụ GR-PDV2608-0017: tổng 13.753.800, bảo hiểm 4.340.749, khách theo KGara 7.413.051, hụt 2.000.000).
- V1 bỏ mất phần hụt. GR-PDV2610-0004 có phần khách theo KGara bằng 0 nên V1 không đưa phiếu vào phải thu, dù hóa đơn đầu ra 9.302.000 đã xuất.
- Sổ nợ V2 dồn phần hụt vào phần khách. Nhờ đó tổng ba nhóm bằng đúng sheet Phải thu (kỳ 07–11: còn phải thu 742.698.650, khớp script đối soát). Tổng nhóm của V1 không khớp danh sách công nợ của chính V1 (732.953.010).
- Đã thu của từng phần lấy theo phân bổ của sổ nợ, nên khác cách V1 chia theo `payer_type`. V1 có kỳ đã thu bảo hiểm lớn hơn phải thu (08/2026: 78.155.859 so với 64.882.619).

Quy tắc V2 thêm:
- Chi phí của nhóm bằng tổng dòng PAYABLE của phiếu trong sổ nợ, chia theo tỷ trọng phần thu. V1 dùng chi phí lãi gộp.
- Tuổi nợ tính từ `due_base_date` tới ngày xuất theo giờ VN.

### 2.5 Lãi lỗ theo tháng (sau 2.3.2.3, `PeriodPnlQueryService`)

So với V1 `GaragePnlService.getPnlReport`, 12 tháng 12/2025–11/2026, staging, phiên read-only:
- Số phiếu theo 4 nhóm (Ký gửi, Sửa chữa chung, OJ, Khác): khớp mọi tháng.
- Doanh thu và giá vốn V2 thấp hơn V1 cùng một số mỗi tháng (TK521, từ 0 đến 20.338.915).
- Lãi gộp, chi phí vận hành, tài chính, HHBH, hoa hồng (Sale, DV, nhập tay) và lợi nhuận sau hoa hồng: **lệch 0 cả 12 tháng**.

Khác V1: `getPnlReport` của V1 tự đồng bộ phiếu chi hoa hồng (ghi DB) mỗi lần đọc. Khi so sánh, lệnh ghi này bị phiên read-only chặn, không có gì được ghi. V2 chỉ đọc chi phí nhập tay (`getSummaryByPeriod`), không ghi.

### 2.6 Thu chi trong kỳ (sau 2.3.2.4, `PeriodCashflowQueryService`)

Nguồn: phiếu V1 `kgara_cashflow_vouchers` qua `legacy-source/legacy-period-vouchers.reader.ts` (cách a). Nhóm Thu, Dự thu, Chi, Dự chi cùng luật V1.

Lọc chi nhánh khác V1:
- V1 lọc theo mã đơn vị KGara (`branch_external_id`).
- V2 lọc theo chi nhánh ERP qua `cases_garage.branch_id`, như trang công nợ V2.
- Phiếu không gắn phiếu dịch vụ, hoặc phiếu dịch vụ chưa có chi nhánh, vẫn được giữ như V1.

So với sổ quỹ V1, staging, phiên read-only:

| Kỳ | Toàn công ty | Chi nhánh chính |
|---|---|---|
| 11/2026 | 85 = 85 phiếu, 4 nhóm lệch 0 | khớp |
| 10/2026 | 159 = 159, lệch 0 | khớp |
| 07–11/2026 | 516 = 516, lệch 0 | khớp |

Chi nhánh ERP thứ hai (2 phiếu V2 nhập tay, không có mã KGara) không so được với V1: V1 không lọc được chi nhánh này. V2 trả đúng phiếu của chi nhánh đó, cộng phiếu không gắn phiếu dịch vụ.

Kỳ trước (dòng so sánh trên Tổng quan): cùng luật V1 `previousPeriodRange`. Ví dụ 11/2026 so với 10/2026: 159 phiếu, 27 biển số phải thu, 24 biển số phải trả.

### 2.7 File Excel (sau 2.3.2.5, `PeriodReportBuilderService`)

File dựng bằng bộ dựng V1 `buildGaragePeriodReport` (anh chốt 2026-12-01, cách a) nên tên sheet, cột, biểu đồ giữ nguyên V1. V2 chỉ thay nguồn số liệu (mục 2.4–2.6). Chỉ tải nguồn mà mục được chọn cần; Tổng quan cần công nợ kỳ, nợ quá hạn, thu chi và kỳ trước.

Staging read-only 11/2026 toàn công ty: 9 sheet, 0,54 giây. Chọn riêng Thu chi chỉ ra sheet "Thu chi trong kỳ".

### 2.8 Đối chiếu file V2 với file V1 và màn hình V2 (2.3.2.7)

Staging, phiên read-only. Dựng cả hai file cho cùng kỳ: V1 bằng `GaragePeriodReportService.exportExcel`, V2 bằng `PeriodReportBuilderService`. Sau đó so từng sheet theo tổng cột, rồi theo từng dòng. Kỳ đã chạy: 11/2026 toàn công ty, 07–11/2026 toàn công ty, 11/2026 chi nhánh chính.

Màn hình công nợ V2 cùng kỳ, cùng chi nhánh, so với dữ liệu đưa vào file V2:

| Màn hình | Số dòng | Tổng tiền | Đã thu/chi | Còn lại |
|---|---|---|---|---|
| Phải thu | khớp | lệch 0 | lệch 0 | lệch 0 |
| Phải trả | khớp | lệch 0 | lệch 0 | lệch 0 |

Ở kỳ 07–11 toàn công ty, màn hình phải thu còn 742.698.650. Màn hình phải trả có chi phí 1.319.792.793 và còn 756.105.825.

V2 so với V1:

| Sheet | Kết quả | Lý do |
|---|---|---|
| Danh sách sheet | giống hệt (9 sheet, cùng thứ tự) | cùng bộ dựng V1 |
| Thu chi trong kỳ | lệch 0 (89 và 520 dòng) | cùng sổ quỹ V1 |
| Nợ quá hạn phải thu | lệch 0 | |
| Thu theo nhóm 11/2026 | lệch 0 cả 3 sheet | |
| Thu theo nhóm 07–11/2026 | tổng còn phải thu V2 cao hơn 9.745.640 (742.698.650 so với 732.953.010); đã thu chuyển giữa phần khách và phần bảo hiểm, tổng không đổi; 1 phiếu chỉ có ở V2 (GR-PDV2610-0004); vài dòng đổi chỗ khi bằng tiền | mục 2.4: V2 dồn phần hụt vào phần khách và chia đã thu theo sổ nợ. V1 có dòng đã thu lớn hơn phát sinh (GR-PDV2606-0049: phát sinh 11.880.000, đã thu 23.760.000) |
| Công nợ phải trả | chi phí −49.163.825, còn phải trả −28.498.900 (07–11); 11/2026 có 1 biển số chỉ có ở V1 (510.500) | chiết khấu TK521 và hệ quả chi phí, khớp số đã giải thích ở mục 2.1 (`UNEXPLAINED 0`) |
| Nợ quá hạn phải chi | còn nợ −26.373.900, 1 biển số chỉ có ở V1 (523.900) | như trên, phần quá hạn (trừ nhóm 0–30 ngày) |
| Báo cáo lợi nhuận | doanh thu và giá vốn thấp hơn cùng một số mỗi tháng (11/2026 −2.175.000; 10/2026 −17.084.000), lãi gộp trở xuống lệch 0 | TK521, mục 2.2 và 2.5 |
| Báo cáo (thẻ, biểu đồ) | thẻ phải trả 784.604.725 → 756.105.825, chi phí kỳ, tuổi nợ phải trả, chi phí theo nhóm khách (11/2026: −2.175.000) | đều suy ra từ các dòng trên. Kỳ 07–11, chi phí theo nhóm còn khác thêm vì V2 lấy chi phí từ dòng phải trả của sổ nợ, còn V1 lấy chi phí lãi gộp (mục 2.4). Phần này chưa tách số đến từng phiếu |

Khác về hành vi: mỗi lần xuất file, V1 tự ghi phiếu chi hoa hồng vào DB (phiên read-only đã chặn, không có gì được ghi). V2 không ghi DB.

## 3. Quy tắc giữ nguyên từ V1
- Ngày xuất là mốc tính số dư và tuổi nợ.
- Lãi lỗ: 12 kỳ, kết thúc ở tháng chứa ngày cuối kỳ (không quá hôm nay); kỳ quý hoặc nhiều tháng thì cộng gộp tháng.
- Biểu đồ gom theo ngày, tuần hoặc tháng theo độ dài kỳ (`resolveBucketUnit`).
- Phiếu thu chi đã hủy không vào tổng nào.
