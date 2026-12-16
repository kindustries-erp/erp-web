---
name: journal-entries-finance
description: Trang Nhật ký chung V2 (/journal-entries-finance) - duyệt, từ chối, hủy, tạo bút toán chờ duyệt. Core src/v2/core/journal-entries, quyền journal_entries.
---

# Nhật ký chung V2 (web)

- Core `src/v2/core/journal-entries/`: kiểu, API (`journal-entries-finance` và `posting-flow-finance`), bảng, drawer, hộp thoại duyệt/tạo bút toán, locale `v2.journalEntries.*`.
- Module `src/v2/modules/journal-entries-finance/`: trang, 3 tab (chờ duyệt, đã ghi sổ, tất cả), cổng quyền `journal_entries`.
- PageKey và URL: `journal-entries-finance`. Trang cũ `/journal-entry` là sổ V1, không đổi.
- Editor dòng không hiện chi nhánh; `toJournalPayload` giữ `branchId` theo id dòng gốc.
- Kết quả duyệt trả theo từng dòng; "Duyệt dù lệch nguồn" gửi `acceptStale`.
- Kiểm thử: `bunx vitest --run src/v2/core/journal-entries`.
