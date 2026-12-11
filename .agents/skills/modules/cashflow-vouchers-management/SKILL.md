---
name: cashflow-vouchers-management
description: Module tri thức Sao kê & sổ quỹ V2 trong erp-web (src/v2/modules/cashflow-vouchers-management, route /cashflow-management-v2 chỉ admin, API /api/v2/cashflow-vouchers-management và /api/v2/cashflow-links-flow-finance): 2 tab Sao kê ngân hàng / Sổ quỹ, cột hóa đơn đã link và lọc đã/chưa link, drawer xem và sửa nhãn (ghi chú, đối tác, chi nhánh, phân loại, mục đích), gắn / gợi ý / gỡ hóa đơn chỉ để tra cứu. Đọc trước khi sửa trang sao kê/sổ quỹ V2.
---

# Sao kê & sổ quỹ V2 - Frontend (`erp-web`)

## 1. Phạm vi

- Trang chạy song song V1 (`/cashflow`, giữ nguyên). Chỉ admin; `ai-test-admin` khi chạy dev. Menu mục KẾ TOÁN "Sao kê & sổ quỹ (v2)".
- Chưa có (đợt sau): nhập tay, import, rollback lô, hạch toán, xuất Excel, tab Tổng quan, danh mục tài khoản/sổ quỹ, cấn trừ (vẫn làm ở V1), link từ phía hóa đơn, gắn phiếu garage, sửa category.
- Không gọi API `bank-transactions-core`.

## 2. Cấu trúc

- Lõi `src/v2/core/cashflow-vouchers`: `CashflowInvoiceLinks`, `CashflowInvoiceSuggestions`, giá trị và nhãn phân loại/mục đích (`cashflowAttributes`, `cashflowAttributeLabels`; `bank-statements` re-export từ đây).
- Module: `api/` (client, DTO, query, mutation), `components/organisms/cashflow-management-table/`, `pages/cashflow-management-list/`, `drawers/cashflow-management-drawer/`, locale `v2.cashflowManagement.*`.
- Tùy chọn chi nhánh dùng chung: `src/v2/shared/api/v2BranchOptionsApi.ts`.

## 3. Hành vi cần nhớ

- Tab theo quyền `BANK_STATEMENTS` / `CASH_STATEMENTS`; sửa và link cần quyền UPDATE theo nguồn của dòng.
- Cột Số tiền: một cột có dấu `signedAmount` (`buildCashflowAmountColumns` của lõi, dùng chung với phiếu thu chi garage), tổng là Thu − Chi; không còn cột Thu / Chi riêng.
- URL: `?tab=bank|cash`, `?bankAccount=`, `?cashBook=`, `?open=<id>`.
- `partnerName` của API là tên đối ứng chép từ sao kê; đối tác đã chọn là `partnerMasterName`. Lọc/sắp cột Đối tác (khóa `partnerName`) theo tên đang hiện: danh mục, rồi `partnerName`, rồi `correspondentName`. Đổi tài khoản/sổ quỹ khi đang ở trang 2 trở đi thì bảng dựng lại ở trang 1.
- Form chỉ gửi trường đã đổi. Đối tượng lấy từ hóa đơn (chưa có trong danh mục) phải tạo trước vì API chỉ nhận `partnerId`.
- "Đã link" gồm link V2 (`LINK`) và cấn trừ V1 (`NET_OFF`, chỉ đọc). Link không trừ công nợ, không sinh bút toán.

## 4. Kiểm tra

- Unit: `bunx vitest run src/v2/modules/cashflow-vouchers-management src/v2/core/cashflow-vouchers`
- E2E: `bun run e2e:cashflow-management-v2` (xem skill `erp-e2e-playwright`).
