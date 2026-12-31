# Tìm kiếm và bộ lọc cột của bảng V2: không còn 0 dòng khó hiểu

Track: N/A (module đã ở V2) · Structure: `/erp-ui-structure` + `/standardize-table` (API sửa nhỏ, không đổi cấu trúc)
Repo: `erp-api`, `erp-web`, nhánh `erp-master` · DB trong `.env`: `erp_demo` (không ghi dữ liệu, không migration)
Demo: http://100.75.67.115:5173/e2e/.artifacts/plan-v2-search-filter-clarity/index.html (đã duyệt 31/12/2026)
Trang E2E: `e2e/.artifacts/v2-search-filter-clarity/index.html`
Consistency Check: đạt, trừ trang demo chưa có trước `OK` như trên
Plane: Story KINDU-6905; task 0.1.1 = 6906, 1.1.1 = 6907, 2.1.1 = 6908, 2.1.2 = 6909, 2.2.1 = 6910, 2.2.2 = 6911, 2.2.3 = 6912, 3.1.1 = 6913, 3.1.2 = 6914, 3.1.3 = 6915

## Context

Ở Phiếu dịch vụ garage, người dùng tìm một từ, sau đó lọc cột thì bảng ra 0 dòng. Xóa chữ trong ô tìm kiếm thì lại có kết quả. Đọc code thấy ba nguyên nhân:

1. **Popup lọc bỏ quên từ khóa.** `serializeOtherFilters` (`utils/v2TableSerialize.ts`) chỉ gửi bộ lọc các cột khác, không gửi `query.search`. API `column-options` cũng gọi `baseQuery` không có `search`. Popup vì vậy đưa ra cả giá trị chắc chắn cho 0 dòng.
2. **Từ khóa không được tính là điều kiện đang áp dụng.** `countActiveFilters` và hàng bộ lọc ghim không có nó. Từ khóa chỉ nằm trong ô tìm kiếm ở header, tách khỏi hàng bộ lọc.
3. **Thông báo rỗng không nói lý do.** Bảng chỉ ghi "Không có phiếu dịch vụ nào". Bộ lọc Kỳ mặc định (tháng này) gây ra cùng kiểu nhầm lẫn khi tìm phiếu tháng trước.

**Anh đã chốt:** giữ cả từ khóa và bộ lọc nhưng hiện rõ; áp dụng cho mọi bảng V2; Kỳ giữ nguyên, khi 0 dòng thì gợi ý bỏ lọc Kỳ.

## 🔎 Tiền lệ trên Plane

Tạo mới, có liên kết với hai Story dưới. Không thấy việc nào trùng.
- KINDU-6578 `[garage-cases-pinned-filters]`: hàng bộ lọc ghim và Kỳ mặc định.
- KINDU-6661 `[v2-filter-drawer]`: ngăn Bộ lọc.

## 💡 Sau khi làm thì khác gì

Ví dụ: tháng 12 có 40 phiếu, 3 phiếu khớp "30A", cả 3 đều Kết thúc.

| Bước | Hiện tại | Sau khi làm |
| :--- | :--- | :--- |
| Tìm "30A" | 3 dòng, hàng bộ lọc không nhắc từ khóa | 3 dòng, hàng bộ lọc có thêm chip `Từ khóa: "30A" ×` |
| Mở lọc Trạng thái | Có cả Báo giá, Đang làm | Chỉ có Kết thúc |
| Vẫn ra 0 dòng (đã lọc Báo giá trước, rồi mới tìm) | "Không có phiếu dịch vụ nào" | Thông báo bên dưới |

```
Không có dòng nào khớp đồng thời các điều kiện sau
( Từ khóa: "30A" × ) ( Kỳ: Tháng 12/2026 × ) ( Trạng thái: Báo giá × )
[ Xóa từ khóa ]  [ Bỏ lọc Kỳ ]  [ Bỏ tất cả bộ lọc ]
```

Bấm nút nào thì chỉ điều kiện đó mất. "Bỏ tất cả bộ lọc" giữ lại từ khóa.

## 📝 Spec

| AC | Nội dung | Task |
| :--- | :--- | :--- |
| AC-1 | Popup lọc của Phiếu dịch vụ và OJ chỉ đưa ra giá trị có trong kết quả tìm; xóa từ khóa thì đủ lại | 1.1.1, 2.1.1, 2.1.2 |
| AC-2 | Có từ khóa thì ô tìm kiếm đổi viền màu chính ở mọi bảng V2; bảng có hàng bộ lọc ghim thì thêm chip từ khóa | 2.2.1 |
| AC-3 | 0 dòng mà có điều kiện: liệt kê đủ từ khóa, bộ lọc cột, nhóm trạng thái; gỡ được từng cái | 2.2.2, 2.2.3 |
| AC-4 | Có từ khóa và đang lọc cột ngày: có nút "Bỏ lọc {tên cột}", bấm xong từ khóa còn nguyên | 2.2.2 |
| AC-5 | 0 dòng mà không có điều kiện: giữ `emptyLabel` như cũ | 2.2.2 |
| AC-6 | Desktop và điện thoại, nền sáng và tối, VI và EN đều đúng | 2.2.3, 3.1.1 |

**Ngoài phạm vi**
- Popup lọc theo từ khóa ở các module khác: mỗi API phải nhận thêm tham số, làm đợt sau. Các trang đó vẫn có chip và thông báo 0 dòng.
- Bảng V1.
- Nút × của "Bộ lọc (N)" trên toolbar: vẫn xóa cả từ khóa như quy ước hiện có.

## 🏛️ Thiết kế

- **API**: `GET /api/v2/cases-garage/column-options` nhận thêm `tableSearch` (tùy chọn), chuyển vào `baseQuery({ search })` có sẵn ở cả hai nhánh, gồm `invoiceNumbers`. `search` vẫn là chữ gõ trong popup. Web cũ không gửi thì chạy như trước. Phát hành API trước Web.
- **Web, tầng bảng**: `V2FetchOptionsParams` thêm `tableSearch?`. `useV2HeaderFilters` nhận và đưa vào query key của `useV2ColumnOptions`. Dùng trường riêng, không nhét vào `filtersStr`, để API khác không nhận dữ liệu lạ.
- **Thông báo 0 dòng**: component mới `empty/V2TableEmptyNotice`, dùng lại `buildActiveFilterChips`, `useV2FilterValueLabels`, `linkedFilterKeys`, `V2FilterChip`, `V2EmptyState`. State thêm `clearFilters()` (xóa bộ lọc cột, giữ từ khóa). Body nhận `emptyContent?: ReactNode`, không truyền thì dùng `emptyLabel`.
- **Nhóm trạng thái** (Báo giá, Đang làm, Kết thúc) nằm ngoài query của bảng: gỡ bằng `filterGroup.onChange(allKey ?? "all")`.
- **Bảng không có hàng ghim**: không thêm hàng mới, tránh bảng bị đẩy xuống khi gõ; chỉ đổi viền ô tìm kiếm.
- **Rollback**: revert commit từng repo, không có dữ liệu phải khôi phục.

## 📋 Task (31/12/2026)

`T` = `erp/erp-web/src/v2/shared/components/organisms/v2-standard-table`

**Phase 0: Demo**
- [x] **0.1.1** Trang demo `erp/erp-web/e2e/.artifacts/plan-v2-search-filter-clarity/index.html`: ảnh hiện tại cạnh mô phỏng bấm được, 1440px và 390px, sáng và tối. DoD: tự soát đạt, gửi link `http://100.75.67.115:5173/...`. **Dừng chờ anh duyệt hình rồi mới làm Phase 1.**

**Phase 1: API**
- [x] **1.1.1** `tableSearch` cho column-options. Files: `cases-garage.controller.ts`, `case-column-options.service.ts` (kèm spec), trong `erp/erp-api/src/v2/modules/cases-garage/`. Verify: `bunx jest case-column-options.service.spec`

**Phase 2: Web**
- [x] **2.1.1** Đưa từ khóa tới nguồn gợi ý. Files: `src/v2/shared/types/v2-table.ts`, `T/hooks/V2StandardTable.options.hook.ts`, `V2StandardTable.filter.hook.ts` và ba nơi gọi (desktop hook, mobile, `filterdialog.tsx`). DoD: đổi từ khóa thì popup lấy lại gợi ý. Verify: `bunx vitest run T/hooks/V2StandardTable.options.hook.test.tsx`
- [x] **2.1.2** Garage gửi `tableSearch`. Files: `useGarageCasesListColumns.ts`, `domain/caseQuery.type.ts`, `api/casesApi.test.ts`. Verify: `bunx vitest run` file test
- [x] **2.2.1** Chip từ khóa ở `T/filterpanel/V2StandardTable.pinnedfilters.tsx`, viền ô tìm kiếm ở `V2SearchInput.tsx`, chữ VI/EN ở `vi.table.ts`, `en.table.ts`. Verify: `bunx vitest run` test pinnedfilters
- [x] **2.2.2** `T/empty/V2TableEmptyNotice.tsx` (kèm test, story) và `clearFilters` ở `T/hooks/V2StandardTable.state.hook.ts`. DoD: đủ tổ hợp của AC-3, 4, 5; không hiện hai nút cùng tác dụng. Verify: `bunx vitest run` hai file test
- [x] **2.2.3** Gắn thông báo vào `T/body`, `T/grid`, `T/desktop`, `T/mobile`. `mobile.tsx` đang 209 dòng và `desktop.hook.ts` 246 dòng, nên logic nằm trong component mới, không vượt 250. Verify: `bunx vitest related` các file sửa, `bunx tsc --noEmit`

**Phase 3: QC**
- [x] **3.1.1** E2E `e2e/v2-search-filter-clarity.e2e.mjs` bằng `flow-page.mjs`, tài khoản `ai-test-*`, trên `erp_demo`, chỉ đọc phiếu. Các luồng: tìm rồi mở popup; lọc rồi tìm ra 0 dòng và gỡ từng điều kiện; tìm phiếu tháng trước rồi Bỏ lọc Kỳ, sau đó xóa từ khóa thì Kỳ không tự bật lại; tab OJ; một bảng V2 ngoài garage; điện thoại. Chạy lại `e2e:garage-cases-pinned-filters` và `e2e:v2-filter-drawer`.
- [x] **3.1.2** Cập nhật `standardize-table/references/v2-table.md` (mục 8, 10, 16), skill `garage-cases` ở cả hai repo và note AFFiNE tương ứng nếu có; chạy `/sync-agents`.
- [/] **3.1.3** `/erp-local-changes-audit` từng repo, sửa hết FAIL. **Commit và push `erp-master` chỉ khi anh yêu cầu**, API trước Web, rồi xem CI. Greenway và Klotus không nằm trong đợt này.

## Kiểm tra cuối

1. Tìm một biển số có trong tháng, mở lọc Trạng thái: chỉ thấy trạng thái của các phiếu tìm được.
2. Lọc Trạng thái Báo giá, tìm biển số của phiếu đã Kết thúc: thấy đủ điều kiện, bấm Xóa từ khóa thì có dòng trở lại.
3. Tìm biển số chỉ có ở tháng trước, bấm Bỏ lọc Kỳ: ra phiếu, ô tìm kiếm còn chữ.

## ⏸️ Session Checkpoint
- **Active Task**: 3.1.3. Audit đã đạt, chưa commit, chưa push.
- **Hành động tiếp theo khi Resume**: anh yêu cầu thì commit và push `erp-master`, API trước Web, xem CI, rồi chuyển KINDU-6915 và 6905 sang Done.
