# Cảnh báo phiếu thu chi nghi ngờ trên cases-garage V2

Repo `erp-api` + `erp-web` · nhánh `erp-master` · anh duyệt 2026-12-02 (chọn cách (b)).
Nguồn: danh sách nghi ngờ khi nạp bù phiếu thu chi production (`erp-api/backups/cashflow-voucher-suspects-erp_greenway_production-20261202.csv`, runbook `../cases-garage-v2-tab-cases/production-backfill-runbook.md` mục 9).

## Context
Nạp bù 798 phiếu thu chi V1 sang `cashflow_vouchers_garage` theo đúng thực tế V1 (không sửa số). Một số phiếu có dấu hiệu nhập sai: thu trùng, phiếu chi bằng đúng tổng phải thu (phiếu `MIG-`), thu vượt phải thu, thu trên phiếu DV đã hủy. Anh muốn V2 hiện cảnh báo để kế toán xử lý, không tự sửa dữ liệu.

## Quy tắc (tính lúc đọc từ `cashflow_vouchers_garage`, bỏ phiếu `is_deleted` và `CANCELLED`)
"Thu chi thực" = trạng thái khác `EXPECTED` (dự thu) và `CANCELLED`. Ngày theo giờ VN. Sai số tiền 1 đồng.

| Mã | Mức phiếu DV | Badge trên phiếu thu chi | Production 2026-12-02 |
|---|---|---|--:|
| `SUSPECT_VOUCHER_DUPLICATE` | ≥ 2 phiếu thực cùng loại, cùng số tiền, cùng ngày | các phiếu trong nhóm trùng | 1 phiếu DV |
| `SUSPECT_VOUCHER_PAYMENT_EQUALS_RECEIVABLE` | phiếu chi thực, số tiền > 0, bằng tổng phải thu | phiếu chi đó | 5 |
| `SUSPECT_VOUCHER_RECEIPT_OVER` | tổng phiếu thu thực > tổng phải thu | mọi phiếu thu thực của phiếu DV | 29 |
| `SUSPECT_VOUCHER_ON_CANCELLED_CASE` | phiếu DV đã hủy còn phiếu thu chi chưa hủy | các phiếu đó | 1 |

Phiếu không gắn phiếu DV (79) chỉ nằm trong file CSV: V2 chưa có trang phiếu thu chi riêng.

## Task
- [x] **2.1** API `cases-garage`: hàm thuần `rules/case-voucher-warning.rules.ts` (4 mã, theo phiếu DV và theo phiếu) + SQL lọc/đếm cùng quy tắc; nối vào `dataWarnings` của danh sách, bộ lọc `column_filters.dataWarnings` (từng mã, `ANY`, `NONE`). Spec: từng mã, ca không bắt (hủy, dự thu, lệch 1 đồng), lọc.
- [x] **2.2** API `cashflow-vouchers-garage`: dòng phiếu trả thêm `warnings: string[]`, dùng chung hàm thuần 2.1. Spec mapper/query.
- [x] **3.1** Web `core/cases-garage`: 4 mã trong config cảnh báo, locale VI/EN.
- [x] **3.2** Web `GarageCaseVouchersPanel`: badge cảnh báo từng phiếu (tooltip lý do). vitest + story.
- [x] **4.1** QC: tsc, eslint, jest các module, vitest cases-garage, audit cấu trúc.
- [x] **4.2** ⛔ Đếm chỉ đọc trên staging và production: số phiếu DV theo từng mã khớp bảng trên (cho phép lệch do dữ liệu mới). Push/sync khi anh yêu cầu; liệt kê migration mới trước khi sync production (runbook #21).
- [x] **4.3** SKILL `cases-garage` (API, web), `money-rules.md` mục cảnh báo, runbook.

## Rủi ro
- Thêm truy vấn khi đọc danh sách: đo thời gian trước và sau (một truy vấn gộp theo `case_id = ANY($1)`).
- Hai mã cũ (`SUSPECT_DUPLICATE_RECEIPT`, `SUSPECT_PAYMENT_EQUALS_RECEIVABLE`) tính trên cấn trừ; giữ cả hai, nhãn mới ghi "theo phiếu thu chi".

## Plane
Story KINDU-2732; Task KINDU-2733 (2.1), 2734 (2.2), 2735 (3.1), 2736 (3.2), 2737 (4.1), 2738 (4.2), 2739 (4.3).

## ⏸️ Session Checkpoint
- **Hoàn tất 2026-12-02.** Commit `erp-master`: erp-api `7d7e28b4`, erp-web `ea9ada63`.
- Staging (api `893eb2ac`, web `8de67141`): đếm DB và API khớp 1 / 6 / 28 / 1, 66 phiếu có badge.
- Production: backup `/opt/backups/erp-infra/erp_greenway_production/2026-12-02/erp_greenway_production-050230.dump`; không có migration mới; container api `055a318a`, web `e6c287fb` healthy; API (`ai-test-admin`, chỉ GET) khớp 1 / 5 / 29 / 1. Web production kéo theo các commit employees import và calendar-events đã có trên `erp-master`.
- Còn mở (plan riêng nếu cần): sắp theo số cảnh báo ~1,7 s trên production (phần chậm chủ yếu ở 2 mã cũ theo cấn trừ); phản hồi ghi phiếu của `debts-flow-garage` trả `warnings: []`.
