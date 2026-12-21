---
name: chart-of-accounts-management
description: Trang Hệ thống tài khoản kế toán V2 (/settings-accounts) và ô chọn tài khoản. Core src/v2/core/chart-of-accounts, API /api/v2/chart-of-accounts-management, quyền accounting_configs.
---

# Hệ thống tài khoản kế toán (web)

## Cấu trúc
- Core `src/v2/core/chart-of-accounts/`: cột, form, view, drawer, API client, query và mutation, locale `v2.chartOfAccounts.*`.
- Module `src/v2/modules/chart-of-accounts-management/`: trang và cổng quyền `accounting_configs` (read, create, update, delete).
- PageKey `settings-accounts`, URL `/settings-accounts`.

## Quy tắc
- Lọc cột trạng thái gửi bằng tham số `isActive`, không qua `column_filters`.
- Ô chọn tài khoản gọi `GET /options` (đủ mọi tài khoản). V2 dùng `chartAccountsV2Api.accountOptions` hoặc `useChartAccountOptionsQuery`; mã ngoài V2 dùng `accountingApi.getChartOfAccountOptions`.
- Lưu hoặc xóa tài khoản làm mới mọi query có khóa bắt đầu bằng `chart-of-accounts` / `chartOfAccounts`; ô chọn mới phải đặt khóa theo tiền tố đó.
- Lỗi 409 (trùng mã, đang được dùng) hiện nguyên văn thông báo của API.

## Kiểm thử
- `bunx vitest --run src/v2/core/chart-of-accounts src/v2/modules/chart-of-accounts-management`
- `bun run e2e:chart-of-accounts` (tạo rồi xóa một tài khoản `E2E-COA-*`, chỉ staging/dev).

## Tách theo chi nhánh và hóa đơn (2026-12-20, KINDU-5375/5376)
- Form có công tắc "Tách theo chi nhánh và hóa đơn"; tài khoản con (`baseAccountId`) khóa mã, loại, mẹ và công tắc. Drawer xem có nút "Sinh tài khoản con" (modal xác nhận) khi công tắc đã lưu; API từ chối thì hiện nguyên văn lý do (ví dụ chi nhánh chưa có mã số).
- Cột `branchId`, `invoiceFlag` chỉ hiện ở chế độ xem "Tất cả cột"; `splitState` hiện ở cả hai. Tên chi nhánh lấy từ `useChartAccountBranchesQuery` (khóa `branches-options`).
- Ô mã số chi nhánh nằm ở form V1 `src/modules/branches/components/BranchFormDrawer.tsx` (`branchNo.helper.ts`; chỉ gửi `branchNo` khi đổi).
- E2E: `bun run e2e:account-dimensions` (11 kiểm tra, ghi DB dev/demo, dữ liệu tạm tiền tố `E2ED`, tự dọn).
