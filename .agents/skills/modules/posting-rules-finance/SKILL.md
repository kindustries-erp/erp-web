---
name: posting-rules-finance
description: Trang Quy tắc hạch toán V2 (/posting-rules-finance). Core src/v2/core/posting-rules, API /api/v2/posting-rules-finance, quyền accounting_configs.
---

# Quy tắc hạch toán (web)

- Core `src/v2/core/posting-rules/`: kiểu, API, query, bảng, drawer, locale `v2.postingRules.*`.
- Module `src/v2/modules/posting-rules-finance/`: trang và cổng quyền `accounting_configs`.
- PageKey và URL: `posting-rules-finance`.
- Tab "Chưa cấu hình" (`?tab=missing`): phân loại chưa có quy tắc, bấm để tạo quy tắc điền sẵn hoặc bật lại quy tắc đang tắt.
- `ClassificationAccounts` (core) hiện tài khoản Nợ, Có của phân loại đang chọn trên drawer hóa đơn V2 và sao kê V2; hóa đơn V2 có ô chọn phân loại, gán hàng loạt, cột phân loại và tài khoản.
- E2E: `bun run e2e:classification-accounts-v2` (đặt `E2E_TAO_EMAIL=ai-test-admin@example.com`).
- Mục đích hóa đơn (danh mục `INVOICE`) lấy từ `/api/v2/invoices/purposes`, kèm tài khoản theo quy tắc hạch toán (KINDU-7241).
- Kiểm thử: `bunx vitest --run src/v2/core/posting-rules`.
