# Link drawer dùng số chứng từ, bỏ chữ hoa của mã nội bộ

Repo: `erp-api` rồi `erp-web`, nhánh `erp-master`. Không đổi schema, không ghi dữ liệu.
Track: N/A · Structure: /erp-ui-structure (web); API chỉ thêm tra cứu nhỏ · Plane: KINDU-3578 (task 3579 đến 3586), liên kết KINDU-3563

## Context
Link hiện là `?open=13761f5c-…` và `group=PAYABLE:vehicle:71A29087`: dài, khó đọc, có mã nội bộ viết hoa.

## Kết quả
```
garage-cashflow-v2?tab=vouchers&open=PT-GARA-261206-016
garage-cases-v2?tab=cases&open=GR-PDV2611-0046
garage-cashflow-v2?tab=receivable&group=vehicle:71A29087
garage-cashflow-v2?tab=debts-overview&group=payable:vehicle:71A29087
```
Số chứng từ và biển số giữ nguyên chữ hoa. Link UUID và link `PAYABLE:…` cũ vẫn mở được.

## Tiêu chí chấp nhận
- AC-1: `GET :id` của thu chi và phiếu DV nhận cả UUID lẫn số chứng từ, giữ nguyên quyền và lọc chi nhánh.
- AC-2: mở drawer thì URL hiện số chứng từ; F5, Back, gửi link vẫn đúng; drawer không nháy hay mount lại khi URL đổi.
- AC-3: link UUID cũ (chăm sóc khách, trang khách hàng) vẫn mở và tự đổi sang số.
- AC-4: `group` không còn mã viết hoa; chiều nợ bỏ đi khi trùng tab.

## Thiết kế
**API**: bỏ `ParseUUIDPipe` chỉ ở route chi tiết. Tham số là UUID thì đi đường cũ; không thì tra `id` theo `voucherCode` / `caseCode` (kèm chi nhánh, bỏ bản đã xoá) rồi gọi lại hàm cũ. Các route con (`allocations`, đính kèm, lệnh ghi) vẫn chỉ nhận UUID.
- Số phiếu thu chi: unique toàn bảng.
- Số phiếu DV: chỉ unique theo `(accountKey, caseCode)` trong bản còn hiệu lực. Ưu tiên bản còn hiệu lực; nếu vẫn hơn một thì trả 409, không đoán. `erp_demo` hiện không có trường hợp này.

**Web**: hook chung `shared/hooks/useV2RecordRef.ts`.
- Nơi gọi vẫn truyền UUID như cũ. Khi chi tiết tải xong (cùng query key với drawer, không gọi thêm), đổi `open=<uuid>` thành `open=<số>` bằng replace và nhớ cặp số ↔ id trong cache React Query.
- Mở link dạng số: tra ra id rồi mới đưa cho drawer, nên mọi thứ bên trong drawer vẫn chạy bằng UUID.
- Đổi lại: URL hiện UUID trong khoảnh khắc trước khi chi tiết tải xong. Nếu ai đó sửa số phiếu DV thì link số cũ không mở được nữa.

## Task
| Task | Việc | File | AC |
|---|---|---|---|
| 2.1.1 | Thu chi: chi tiết theo UUID hoặc số, kèm spec | `cashflow-vouchers-garage.controller.ts`, `cashflow-voucher-garage-query.service.ts` | 1 |
| 2.2.1 | Phiếu DV: tương tự, xử lý trùng số, kèm spec | `cases-garage.controller.ts`, `case-detail-query.service.ts` | 1 |
| 3.1.1 | Hook `useV2RecordRef` + test | `src/v2/shared/hooks/` | 2, 3 |
| 3.2.1 | Nối vào drawer thu chi | `useGarageCashflowDrawerState.ts` | 2, 3 |
| 3.2.2 | Nối vào trang phiếu DV | `GarageCasesPage.tsx` (hook riêng bên cạnh `useGarageCaseOpenParam`) | 2, 3 |
| 3.3.1 | `group` viết thường, bỏ chiều khi trùng `tab`, đọc không phân biệt hoa thường | `useGarageDebtsDrawerParams.ts` | 4 |
| 4.1.1 | Module Skill (cashflow, debts, cases) | `.agents/skills/modules/` | |
| 4.1.2 | Commit và push `erp-api` trước, rồi `erp-web`, chờ CI xanh | | |

## Verification
- API: `bunx jest <spec liên quan>` và `bun run type:check`.
- Web: `bunx vitest run src/v2` và `bun run type:check`.
- Trình duyệt trên `erp_demo` (chỉ xem): mở dòng → URL ra số; F5; Back; link UUID cũ; link `group` cũ.

## Lưu ý triển khai
Push `erp-master` là pipeline tự deploy qua Komodo. API phải lên trước web, nếu không link dạng số sẽ lỗi trong lúc chờ.
