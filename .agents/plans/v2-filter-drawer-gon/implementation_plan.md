# Làm gọn drawer Bộ lọc của bảng V2

- **Plane**: Story KINDU-6661, Task KINDU-6662 đến KINDU-6671, Module `v2-filter-drawer`.
- **Repo / nhánh**: `erp/erp-web`, `erp-master`. Chỉ sửa giao diện, không đụng API và DB.
- **Structure**: `/erp-ui-structure` Phần B + `/standardize-drawer`. **Track**: N/A (component V2 dùng chung).
- **Phạm vi anh đã chốt**: tab Bộ lọc trên máy tính và mobile; bố cục một cột gọn; ghim bộ lọc để riêng.

## Context

Anh thấy drawer lọc rối và khó dùng. Đối chiếu code và ảnh `e2e/.artifacts/D1-filter.png`, em thấy các nguyên nhân sau:

| # | Hiện tại | Sau khi làm |
|---|---|---|
| 1 | Bấm nút Bộ lọc nhưng drawer tên "Cài đặt bảng", rộng 68–78% màn hình, che gần hết bảng | Tên "Bộ lọc (n)", rộng 32–42%, vẫn thấy bảng |
| 2 | Ba lớp khung lồng nhau: khối → nhóm → thẻ cột | Một danh sách phẳng, mỗi cột một dòng |
| 3 | Nhóm theo kiểu dữ liệu (Văn bản, Chọn, Ngày, Số), "Chi nhánh" nằm trong "Văn bản" | Theo đúng thứ tự cột trên bảng |
| 4 | Cột đang lọc chỉ có chấm nhỏ, phải mở ra mới biết giá trị | Giá trị hiện ngay trên dòng, có nút ✕ để gỡ |
| 5 | Mở một cột thấy đủ thứ: sắp xếp, tìm, danh sách, lọc nâng cao, xóa | Chỉ hiện phần hay dùng, phần còn lại gập |
| 6 | Cột phải "Bộ lọc đã lưu" thường trống, có hai nút lưu/tạo | Một hàng nhỏ trên cùng, một nút "Lưu bộ lọc" |
| 7 | **Lỗi**: chọn bộ lọc đã lưu khi drawer đang mở thì bảng đổi nhưng drawer giữ điều kiện cũ; bấm Áp dụng sẽ ghi đè bộ lọc vừa chọn (em đọc từ code, chưa chạy thử) | Drawer nạp theo bộ lọc vừa chọn |

**Ví dụ**: anh cần đề nghị mua hàng "Chờ duyệt" của chi nhánh LVL. Mở drawer, bấm dòng Trạng thái, tick "Chờ duyệt", dòng ghi "Chờ duyệt". Bấm dòng Chi nhánh, tick "LVL". Bấm Áp dụng. Lần sau mở lại, hai giá trị thấy ngay trên hai dòng.

## Bố cục mới

```
Bộ lọc (2)                              —  ⤢  ✕
[ Bộ lọc 2 ] [ Chế độ xem ]
Đã lưu: [Chờ duyệt LVL ✓] [Tháng này] [⋯]
[ 🔍 Tìm cột cần lọc...                      ]
────────────────────────────────────────────
Số đề nghị                                  ›
Trạng thái              Chờ duyệt        ✕  ⌄
   [ 🔍 Tìm... ]
   ☑ Chờ duyệt   ☐ Đã duyệt   ☐ Từ chối
   › Điều kiện khác
Chi nhánh               LVL              ✕  ›
Ngày đề nghị                                ›
────────────────────────────────────────────
Xóa tất cả          Lưu bộ lọc     [Áp dụng]
```

- **Dòng cột**: tên bên trái, tóm tắt bên phải lấy từ `buildActiveFilterChips`. Vì vậy bỏ hàng chip "Đang lọc" trong drawer. Cột có điều kiện không nhảy lên đầu, tránh danh sách xê dịch lúc đang thao tác.
- **Thân dòng theo kiểu cột**:
  - Chữ, trạng thái: ô tìm + danh sách tick; toán tử (chứa, bắt đầu bằng...) gập trong "Điều kiện khác".
  - Số: toán tử và ô giá trị lên trước; danh sách giá trị gập lại.
  - Ngày: giữ chọn nhanh và từ ngày/đến ngày.
  - Phần đang gập mà có điều kiện thì tự mở.
- **Sắp xếp**: bỏ khỏi drawer máy tính vì tiêu đề cột đã có. Mobile giữ, vì mobile không có tiêu đề cột.
- **Bộ lọc đã lưu**: dãy nút, bấm là áp dụng ngay như hiện nay, bấm lại để bỏ chọn. Sửa và xóa nằm trong menu ⋯. Chưa có bộ lọc nào thì ẩn cả hàng.
- **Lưu bộ lọc**: nút ở footer, mở form tên hiện có ngay trên danh sách; khóa khi chưa có điều kiện hoặc đã đủ 50 bộ lọc.
- **Mobile**: cùng danh sách phẳng trong sheet hiện có, dòng cao 44px. Tìm kiếm, nhóm lọc và nút dưới giữ nguyên.
- **Tab Chế độ xem**: hai khối xếp dọc, chế độ xem đã lưu ở trên, danh sách cột ở dưới. Thao tác không đổi.

**Không đổi**: popup lọc ở tiêu đề cột, hộp thoại sửa bộ lọc, định dạng bộ lọc đã lưu, URL, props của `V2StandardTable`. Các trang không phải sửa. Rollback bằng cách revert commit.

## File chính

Gốc: `src/v2/shared/components/`

- `organisms/v2-standard-table/filterpanel/filterdrawer/`: `V2TableFilterDrawer.tsx`, `.filters-tab.tsx`, `.views-tab.tsx`, `.presets.tsx`, `.body.tsx`, `.actions.ts`; xóa `.groups.ts` cùng test khi không còn nơi dùng.
- `organisms/v2-standard-table/filterpanel/V2StandardTable.filtercards.tsx`: truyền tóm tắt và nút gỡ xuống dòng.
- `molecules/v2-filter-card/`: thêm kiểu dòng phẳng, `summary`, `onClear`. Mặc định giữ kiểu cũ vì hộp thoại sửa bộ lọc cũng dùng.
- `molecules/v2-column-header-filter/V2ColumnHeaderFilter.panel.tsx`: thêm `hideSort` và chế độ gọn, mặc định tắt nên popup tiêu đề không đổi. File đang 150 dòng nên tách phần gập ra file riêng.
- `src/v2/shared/locales/vi.table.ts`, `en.table.ts`.

Dùng lại: `buildActiveFilterChips`, `linkedFilterKeys`, `useV2FilterCardsState`, `V2FilterColumnSearch`, `V2InlineCreateFilterForm`, `V2StandardDrawer` cỡ SM.

## Tiền lệ trên Plane

- **KINDU-6578, 6585** (ghim bộ lọc): Done 28/12, nhưng em không tìm thấy code ở ba workspace, các nhánh local và các nhánh remote đã fetch. Đợt này không làm; cần truy riêng xem code ở đâu trước khi tin trạng thái Done.
- Các kết quả tìm khác ("bộ lọc", "filter") không trùng việc này. Đề xuất tạo Story mới, liên kết KINDU-6578.

## Các bước

**Bước 0, trang demo (cổng dừng).** Quy trình đòi trang demo HTML trước khi duyệt, nhưng plan mode chặn ghi file nên em chưa dựng được. Sau khi anh duyệt plan, em chỉ dựng trang này rồi **dừng chờ anh OK giao diện**, chưa sửa code.

- [ ] **0.1.1 Trang demo** `e2e/.artifacts/plan-v2-filter-drawer-gon/index.html`: ảnh hiện tại cạnh bản mô phỏng bấm được, 1440px và 390px, nền sáng và tối. Gửi link `http://100.75.67.115:5173/...`. *Kiểm*: Playwright không lỗi JS, không tràn ngang.

Sau khi anh OK demo: hỏi anh có theo dõi trên Plane không, có thì tạo đủ Story và Task trước khi sửa file.

| Task | Nội dung | DoD | Kiểm |
|---|---|---|---|
| 1.1.1 | `v2-filter-card`: dòng phẳng, tóm tắt, nút gỡ + test, story | Kiểu cũ không đổi | `bunx vitest run` file test của card |
| 1.1.2 | Panel cột: `hideSort`, chế độ gọn theo kiểu dữ liệu + test | Popup tiêu đề không đổi; phần gập có điều kiện thì tự mở | test `v2-column-header-filter` |
| 2.1.1 | `filters-tab`, `filtercards`: danh sách phẳng theo thứ tự cột + test, bỏ `groups` | AC-2, AC-3 | `V2StandardTable.filterpanel.test.tsx` |
| 2.1.2 | `presets`: hàng bộ lọc đã lưu, menu ⋯ + test | AC-5; xóa vẫn qua hộp xác nhận | như trên |
| 2.1.3 | Drawer một cột cỡ SM, tiêu đề, footer, nạp lại bản nháp khi bộ lọc của bảng đổi + test tái hiện lỗi #7 | AC-1, AC-6; test đỏ trước, xanh sau | như trên |
| 2.2.1 | `views-tab` xếp dọc | Tạo, sửa, xóa, kéo cột vẫn chạy | như trên |
| 2.2.2 | Sheet mobile dùng danh sách mới, giữ sắp xếp + test | AC-4 | `V2StandardTable.mobile.test.tsx` |
| 2.2.3 | Nhãn VI, EN; xóa nhãn không còn dùng | Không chuỗi cứng, đủ hai ngôn ngữ | `bunx tsc --noEmit` |
| 3.1.1 | E2E mới `e2e/v2-filter-drawer.e2e.mjs` kèm trang HTML có hình | Các AC đạt trên trình duyệt | chạy với tài khoản `ai-test-*`, web 5173 |
| 3.1.2 | Cập nhật `standardize-table/references/v2-table.md` (đang mô tả drawer cũ), skill E2E, note AFFiNE `[ERP] erp-structure-standards` nếu có nhắc | Tài liệu khớp code | đọc lại |

## Tiêu chí nghiệm thu

| AC | Nội dung | Task |
|---|---|---|
| 1 | Ở 1440px, drawer không quá 45% bề ngang, tiêu đề là "Bộ lọc" | 2.1.3, 3.1.1 |
| 2 | Cột xếp đúng thứ tự bảng, không còn nhóm theo kiểu dữ liệu và khung lồng | 1.1.1, 2.1.1 |
| 3 | Giá trị đang lọc đọc và gỡ được ngay trên dòng, không cần mở | 1.1.1, 2.1.1 |
| 4 | Mobile 390px không tràn ngang, dòng cao ít nhất 44px, vẫn sắp xếp được | 1.1.2, 2.2.2, 3.1.1 |
| 5 | Chọn, bỏ chọn, lưu, sửa, xóa bộ lọc đã lưu đều chạy | 2.1.2, 2.1.3, 3.1.1 |
| 6 | Chọn bộ lọc đã lưu rồi bấm Áp dụng thì bộ lọc đó vẫn còn | 2.1.3, 3.1.1 |
| 7 | Popup lọc ở tiêu đề cột và hộp thoại sửa bộ lọc không đổi | 1.1.1, 1.1.2, 3.1.1 |

## Kiểm chứng cuối

1. `bunx vitest run src/v2/shared/components/organisms/v2-standard-table src/v2/shared/components/molecules/v2-column-header-filter src/v2/shared/components/molecules/v2-filter-card`, rồi `bunx tsc --noEmit`.
2. E2E mới trên Mua hàng Garage và Sao kê & sổ quỹ (trang có thêm bộ lọc riêng qua `extraContent`); chạy lại `garage-procurement`, `cashflow-management-v2`, `invoice-partner-lines-v2`.
3. Xem ảnh 1440px và 390px, nền sáng và tối; gửi link trang E2E.
4. `/erp-local-changes-audit` đạt trước khi commit.

## Lưu ý

- Component dùng chung nên mọi trang V2 bật panel lọc đều đổi giao diện cùng lúc.
- `erp-web` đang có thay đổi chưa commit của KINDU-6605 và 6622, không trùng file với việc này. Khi commit em chỉ chọn file của việc này. Commit và push chờ anh yêu cầu.

**Consistency Check**: AC và task khớp hai chiều. Chỗ lệch duy nhất với quy trình là trang demo làm sau khi duyệt plan, đã xử lý bằng cổng dừng ở Bước 0.
