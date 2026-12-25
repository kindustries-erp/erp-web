---
name: journal-entries-finance
description: Trang Nhật ký chung V2 (/journal-entries-finance) - duyệt, từ chối, hủy, tạo bút toán chờ duyệt. Core src/v2/core/journal-entries, quyền journal_entries.
---

# Nhật ký chung V2 (web)

- Core `src/v2/core/journal-entries/`: kiểu, API (`journal-entries-finance` và `posting-flow-finance`), bảng, drawer, hộp thoại duyệt/tạo bút toán, locale `v2.journalEntries.*`.
- Module `src/v2/modules/journal-entries-finance/`: trang, 3 tab (chờ duyệt, đã ghi sổ, tất cả), cổng quyền `journal_entries`.
- PageKey và URL: `journal-entries-finance`. Tên hiển thị là "Nhật ký chung", không kèm "(v2)". Trang cũ `/journal-entry` (sổ V1) đã bỏ khỏi menu, tìm nhanh và Trang chủ (KINDU-6360); gõ thẳng URL vẫn mở được để tra cứu.
- Editor dòng không hiện chi nhánh; `toJournalPayload` giữ `branchId` theo id dòng gốc.
- Kết quả duyệt và tạo bút toán là `FlowResult`: lỗi từng chứng từ nằm trong `issues`, hiện bằng `V2FlowIssues`. "Duyệt dù lệch nguồn" chỉ gửi lại bút toán có mã `SOURCE_CHANGED` kèm `acceptStale`; không có thì ẩn nút.
- Kiểm thử: `bunx vitest --run src/v2/core/journal-entries`.

## Chi nhánh và hóa đơn theo dòng (2026-12-20, KINDU-5375/5376)
- Chi nhánh của dòng là một cột trong bảng dòng định khoản. Lưu giữ nguyên `branchId` và `invoiceFlag` của dòng gốc.
- Cảnh báo `CHILD_ACCOUNT_MISSING` có nhãn VI/EN. Ô chọn tài khoản bỏ tài khoản `isPostable=false`, trừ tài khoản dòng đang trỏ tới.

## Nguồn kho và phiếu dịch vụ (2026-12-20, module Plane `garage-stock-accounting`, KINDU-5558..5561)

- Nhãn cho `GOODS_RECEIPT`, `STOCK_ISSUE`, `STOCK_RECEIPT`, `STOCK_ADJUSTMENT`, `SERVICE_CASE`; phạm vi tạo bút toán có thêm `STOCK`. Cảnh báo mới: `ITEM_ACCOUNT_MISSING`, `PARENT_ACCOUNT`, `BRANCH_MISMATCH`.
- `JournalSourceLink` mở chứng từ nguồn từ drawer bút toán.

## Sổ của bút toán và bút toán cặp (2026-12-25, KINDU-6226)

- `JournalEntry` có `invoiceFlag` (sổ) và `siblings` (bút toán cặp cùng chứng từ ở sổ còn lại). Nhãn sổ lấy từ `journalBookLabel` trong `core/journal-entries/domain/journalEntry.ts`, khóa `v2.journalEntries.books.*`.
- Bảng Nhật ký chung có cột "Sổ" (`invoiceFlag`), lọc theo Có hóa đơn hoặc Không hóa đơn.
- Drawer hiện sổ cạnh trạng thái. Bút toán cặp nằm trong sơ đồ chữ T, nút "Mở bút toán này" (prop `onOpenEntry` của `JournalEntryDrawer`, trang truyền `setDetailId`), kèm lời nhắc khi hai bút toán chưa cùng trạng thái.
- API từ chối bút toán nhập tay hoặc sửa tay có dòng ở hai sổ (400 "Mỗi bút toán chỉ thuộc một sổ").
- Drawer bút toán có `key` theo id và chỉ cho mở bút toán cặp ở chế độ xem, nên không mang chế độ sửa hay thay đổi dở sang bút toán khác.

## Drawer theo sơ đồ chữ T, xử lý cả cặp (2026-12-25, KINDU-6337)

- Toàn bộ nội dung nằm trong `DrawerSection`: Thông tin chung (`JournalGeneralSection`), Sơ đồ chữ T (`JournalTDiagram`), Dòng định khoản (`JournalLinesTable` khi xem, `V2PostingLinesEditor` khi sửa). Đã bỏ `JournalLineDimensions` và `JournalSiblingEntries`.
- **Mỗi bút toán một chữ T:** trái liệt kê tài khoản ghi Nợ, phải ghi Có, dưới là tổng. Không vẽ chữ T riêng cho từng tài khoản. Chứng từ hai sổ thì hai chữ T cạnh nhau, sổ có hóa đơn luôn đứng trước, kèm dòng kiểm 1388 (đỏ khi hai sổ chưa bù nhau). Hàm gộp ở `domain/journalTDiagram.ts`.
- Bấm tài khoản trên chữ T thì tô nổi dòng ở bảng. Đang sửa thì chữ T đổi theo số đang gõ.
- Nút đổi thành "Duyệt/Từ chối/Hủy/Xóa cả cặp" khi bút toán cặp cũng bị tác động (`domain/journalPair.ts`, `JournalEntryDrawer.actions.ts`). Từ chối và Xóa khóa kèm lý do khi cặp đã ghi sổ.
- Duyệt nhiều dòng: hộp xác nhận ghi số bút toán đi kèm (`modals/journalPairMessage.ts`, `useJournalPairsQuery` đọc tối đa 30 bút toán).
- E2E: `garage-entry-pair` (cặp), `posting-flow-finance` (bút toán đơn).
