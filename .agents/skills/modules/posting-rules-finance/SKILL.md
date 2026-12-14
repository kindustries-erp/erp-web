---
name: posting-rules-finance
description: Trang Quy tắc hạch toán V2 (/posting-rules-finance). Core src/v2/core/posting-rules, API /api/v2/posting-rules-finance, quyền accounting_configs.
---

# Quy tắc hạch toán (web)

- Core `src/v2/core/posting-rules/`: kiểu, API, query, bảng, drawer, locale `v2.postingRules.*`.
- Module `src/v2/modules/posting-rules-finance/`: trang và cổng quyền `accounting_configs`.
- PageKey và URL: `posting-rules-finance`.
- Danh mục phân loại hóa đơn còn lấy từ `/api/v1/module-config/categories?moduleKey=INVOICE`.
- Kiểm thử: `bunx vitest --run src/v2/core/posting-rules`.
