---
name: journal-entries-finance
description: Trang Nhật ký chung V2 (/journal-entries-finance) - duyệt, từ chối, hủy, tạo bút toán chờ duyệt. Core src/v2/core/journal-entries, quyền journal_entries.
---

# Nhật ký chung V2 (web)

- Core `src/v2/core/journal-entries/`: kiểu, API (`journal-entries-finance` và `posting-flow-finance`), bảng, drawer, hộp thoại duyệt/tạo bút toán, locale `v2.journalEntries.*`.
- Module `src/v2/modules/journal-entries-finance/`: trang, 3 tab (chờ duyệt, đã ghi sổ, tất cả), cổng quyền `journal_entries`.
- PageKey và URL: `journal-entries-finance`. Trang cũ `/journal-entry` là sổ V1, không đổi.
- Editor dòng không hiện chi nhánh; `toJournalPayload` giữ `branchId` theo id dòng gốc.
- Kết quả duyệt và tạo bút toán là `FlowResult`: lỗi từng chứng từ nằm trong `issues`, hiện bằng `V2FlowIssues`. "Duyệt dù lệch nguồn" chỉ gửi lại bút toán có mã `SOURCE_CHANGED` kèm `acceptStale`; không có thì ẩn nút.
- Kiểm thử: `bunx vitest --run src/v2/core/journal-entries`.

## Chi nhánh và hóa đơn theo dòng (2026-12-20, KINDU-5375/5376)
- Drawer bút toán có khối chỉ đọc `JournalLineDimensions` (tài khoản, chi nhánh, có hay không hóa đơn), ẩn khi không dòng nào mang chiều. Lưu giữ nguyên `branchId` và `invoiceFlag` của dòng gốc.
- Cảnh báo `CHILD_ACCOUNT_MISSING` có nhãn VI/EN. Ô chọn tài khoản bỏ tài khoản `isPostable=false`, trừ tài khoản dòng đang trỏ tới.

## Nguồn kho và phiếu dịch vụ (2026-12-20, module Plane `garage-stock-accounting`, KINDU-5558..5561)

- Nhãn cho `GOODS_RECEIPT`, `STOCK_ISSUE`, `STOCK_RECEIPT`, `STOCK_ADJUSTMENT`, `SERVICE_CASE`; phạm vi tạo bút toán có thêm `STOCK`. Cảnh báo mới: `ITEM_ACCOUNT_MISSING`, `PARENT_ACCOUNT`, `BRANCH_MISMATCH`.
- `JournalSourceLink` mở chứng từ nguồn từ drawer bút toán.
