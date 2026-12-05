# Thu chi garage V2: badge bo góc, nút chia đôi, drawer section + QR chuyển khoản, danh bạ đối tượng

Track: T1 (module V2) | Branch: `erp-master` (erp-api, erp-web) | Plane: Story KINDU-3057, Task KINDU-3058..3079 (module `garage-cashflow-v2`). Tiền lệ: KINDU-2176 (QR phiếu V1).

## Quyết định đã chốt
- Badge: mọi V2 badge `rounded-md` như button.
- Nút chính "Tạo phiếu thu" + menu (Tạo phiếu thu, Tạo phiếu chi | Xuất Excel; Xuất Excel ẩn ở tab Tổng quan). Không có quyền tạo thì chỉ menu "Thao tác".
- Drawer tạo/sửa phiếu chia DrawerSection ở cả trang thu chi và tab phiếu trong drawer phiếu DV.
- QR "Đầy đủ": 6 cột `qr_*` cho `cashflow_vouchers_garage` (chép từ V1 cùng UUID), API nhận/trả và mirror sang V1, drawer tạo/sửa/xem, bản in V2 có QR.
- Danh bạ đối tượng `cashflow_partners_garage` (dùng chung chi nhánh): tự ghi khi lưu phiếu (phiếu chi kèm tài khoản nhận, phiếu thu chỉ tên); gợi ý theo tên không dấu hoặc số TK; chọn thì tự điền tên + thông tin chuyển khoản.

## Tasks
| Task | Plane | Nội dung |
|---|---|---|
| 1.1.1 | 3058 | Migration 6 cột `qr_*` + chép từ V1 |
| 1.2.1 | 3059 | Migration `cashflow_partners_garage` + backfill |
| 2.1.1 | 3060 | Entity, types, mapper trả `qr*` |
| 2.1.2 | 3061 | DTO Create/Update kế thừa `GarageCashflowQrFieldsDto` |
| 2.2.1 | 3062 | Luồng ghi gọi `resolveVoucherQrFields`; mirror QR sang V1 |
| 2.3.1 | 3063 | Entity `CashflowPartnerGarage` + `partnerNameKey` |
| 2.3.2 | 3064 | `CashflowPartnerGarageService` (upsert trong SAVEPOINT, search) |
| 2.3.3 | 3065 | Gắn upsert vào luồng ghi; `GET api/v2/cashflow-vouchers-garage/partners` |
| 3.1.1 | 3066 | Badge V2 `rounded-md` |
| 3.2.1 | 3067 | V2SplitButton + menu |
| 3.3.1 | 3068 | `GarageCaseVoucherForm` chia DrawerSection |
| 3.4.1–3.4.4 | 3069–3072 | Rule QR, DTO/query tài khoản công ty, `CashflowPaymentQrSection`, gắn drawer |
| 3.5.1 | 3073 | Bản in V2 có QR |
| 3.6.1–3.6.3 | 3074–3076 | API gợi ý, `CashflowPartnerAutocomplete` + `applyPartnerToDraft`, nối vào form |
| 4.1.1 | 3077 | type-check + vitest/jest |
| 4.1.2 | 3078 | E2E staging |
| 4.2.1 | 3079 | Knowledge sync + `/sync-agents` |

## ⏸️ Session Checkpoint
- 2026-12-04: Phase 1 (DB, đã chạy trên `erp_greenway_staging`) và Phase 2 (API) xong; đang Phase 3.
- 2026-12-04: Phase 3 (Web) và Phase 4 QC xong. type:check sạch 2 repo; vitest V2 934 file / 4408 test PASS; jest API 40 suite / 243 test PASS; E2E `garage-cashflow-v2` 18/18 PASS trên `erp_greenway_staging` (phiếu thử đã hủy; đối tượng mẫu "E2E NCC QR" giữ lại trong danh bạ). Knowledge sync xong. Chưa commit/push (chờ anh yêu cầu).

