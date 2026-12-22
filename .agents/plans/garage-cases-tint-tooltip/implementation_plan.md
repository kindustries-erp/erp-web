# Bảng phiếu garage: HQKD bỏ Tổng phải thu, nền nhóm thu/chi, tooltip chỉ khi chữ bị cắt

Track: T2, chỉ `erp-web`, branch `erp-master`. Nối tiếp KINDU-5837 (chưa commit, cùng cây làm việc). Không đụng API, DB.
Structure: /erp-ui-structure + /standardize-table. Plane: Story mới trong module `garage-kgara-sync`, `relates_to` KINDU-5837.
RequestFeedback: true

## Context

Anh muốn chỉnh 3 điểm sau KINDU-5837:
1. View Hiệu quả kinh doanh (HQKD) bỏ cột Tổng phải thu.
2. Ở Đối soát, nền các cột trong nhóm thu nhạt hơn nền của Tổng phải thu một chút. Nhóm trả làm tương tự so với Tổng phải trả.
3. Tooltip trên toolbar bảng (ô Chế độ xem / Bộ lọc) chỉ hiện khi chữ bị cắt (ellipsis).

Anh đã chốt hai điểm:
- Nút chỉ có icon (Toàn màn hình, Làm mới, X xóa lọc, X bỏ chọn, chip "(n)" chỉ có icon và số) giữ tooltip, vì đó là nhãn duy nhất của nút.
- Thu dư và Chi dư lấy nền nhạt theo nhóm.

## 💡 Giải thích dễ hiểu

```
HQKD trước: … | Phân loại | Tổng phải thu | Doanh thu | Chi phí | Lợi nhuận | Biên LN | Hãng xe | Cảnh báo
HQKD sau:   … | Phân loại | Doanh thu | Chi phí | Lợi nhuận | Biên LN | Hãng xe | Cảnh báo

Đối soát (nền):  Phải thu KH ░ | Phải thu BH ░ | Tổng phải thu ▓ | Còn phải thu ░ | Thu dư ░
                 PT kho ░ | Mua ngoài ░ | Hoa hồng ░ | Chi phí khác ░ | Tổng phải trả ▓ | Còn phải trả ░ | Chi dư ░
                 ▓ = nền hiện tại (xanh thu / vàng trả), ░ = cùng màu, nhạt hơn khoảng một nửa
```

Tooltip: hiện nay rê chuột vào nút "Đối soát" luôn bật tooltip "Đối soát", dù chữ hiện đủ (ảnh `e2e/.artifacts/garage-cases-oj-tab/07-doi-soat.png`). Sau khi sửa, tooltip chỉ bật khi tên view hoặc bộ lọc dài quá 224px (`max-w-56`) và bị cắt "…". Các dòng trong menu chọn view và bộ lọc cũng đang bị cắt mà không có tooltip; em gắn cùng cơ chế cho chúng.

## Thiết kế

- **Tooltip:** dùng lại `useEllipsisTooltip` (`src/v2/shared/components/atoms/v2-tooltip/useEllipsisTooltip.ts`), theo đúng mẫu `V2Combobox.tsx`: `AppTooltip open={ellipsis.open} onOpenChange={ellipsis.onOpenChange}`, ref gắn vào phần tử chứa `.truncate`. Hook chỉ mở tooltip khi `scrollWidth > clientWidth`.
- **Màu:** thêm `garageCaseTint.ts`.
  - `RECEIVABLE_TINT = "bg-success-bg"` và `PAYABLE_TINT = "bg-warning-bg"` giữ như cũ.
  - `RECEIVABLE_SOFT_TINT = "bg-[color:color-mix(in_srgb,var(--approve-bg)_55%,transparent)]"`, `PAYABLE_SOFT_TINT` làm tương tự với `--warn-bg`. Cách viết `color-mix` này đã có trong `core/spreadsheet-core/utils/spreadsheetTone.ts`.
  - Chạy được cả light và dark: `--approve-bg` là `#ecfdf5` (light) hoặc `rgba(…,0.12)` (dark).

## Task Breakdown

### Phase 3: UI (`erp-web`)

- [ ] **3.1.1 HQKD bỏ Tổng phải thu** (P0)
  - Files: `garageCaseViews.config.ts`, `garageCaseViews.test.tsx`.
  - DoD: `VISIBLE[BUSINESS]` không còn `Key.RECEIVABLE_PROGRESS`; Tổng quan và Đối soát giữ nguyên. Test thứ tự cột HQKD được cập nhật.
  - Verify: `bunx vitest run src/v2/core/cases-garage/components/garage-cases-table/garageCaseViews.test.tsx`.
- [ ] **3.2.1 Nền nhạt cho nhóm thu/chi** (P0)
  - Files: [NEW] `garageCaseTint.ts`; [MODIFY] `GarageCasesTable.progress-columns.tsx`, `GarageCasesTable.payable-columns.tsx`, `GarageCasesTable.warning-columns.tsx`.
  - DoD:
    - Tổng phải thu và Tổng phải trả giữ tint đậm.
    - Phải thu KH/BH, Còn phải thu, Thu dư dùng soft thu.
    - 4 cột tách, Còn phải trả, Chi dư dùng soft trả.
  - Test (`GarageCasesTable.money.test.tsx`): `className` của từng cột đúng tint.
  - Verify: `bunx vitest run src/v2/core/cases-garage/components/garage-cases-table`.
- [ ] **3.3.1 Ô Chế độ xem / Bộ lọc: tooltip chỉ khi bị cắt** (P0)
  - Files: `V2ViewModeCombobox.tsx`, `V2ViewModeCombobox.test.tsx`.
  - DoD: trigger dùng `useEllipsisTooltip`. Chữ đủ thì không mở tooltip; chữ bị cắt thì tooltip hiện đủ tên. `aria-label` giữ nguyên.
  - Test: mock `scrollWidth`/`clientWidth`, hover → có hoặc không có tooltip.
  - Verify: `bunx vitest run src/v2/shared/components/molecules/v2-view-mode-combobox`.
- [ ] **3.3.2 Dòng trong menu view / bộ lọc: tooltip khi bị cắt** (P1)
  - Files: `V2ViewModeCombobox.option.tsx` (dùng chung cho `.list.tsx` và `.filter.tsx`), cộng test.
  - DoD: tên view hoặc bộ lọc dài bị cắt thì hiện tooltip đủ tên; tên ngắn thì không.
  - Verify: như 3.3.1.

### Phase 4: QC

- [ ] **4.1.1 E2E** `e2e/garage-cases-oj-tab.e2e.mjs`:
  - `BUSINESS_HEADERS` bỏ "Tổng phải thu", và kiểm HQKD không còn cột này.
  - Rê chuột vào nút "Đối soát" thì không có `role=tooltip`.
  - Ô Tổng phải thu và ô Còn phải thu có `background-color` khác nhau (đọc bằng `getComputedStyle`).
  - Chụp ảnh. Chạy với web 5172 / API 10002, nạp `E2E_PASSWORD` từ `../erp-api/.env`.
- [ ] **4.1.2 Knowledge-sync**:
  - Skill `garage-cases` (web): HQKD bỏ Tổng phải thu, quy ước tint đậm/nhạt.
  - `standardize-table/references/v2-table.md`: tooltip của toolbar chỉ khi bị cắt, nút icon giữ tooltip.
  - `erp-e2e-playwright`.
  - Một mục vào note AFFiNE `f9Lz1ALMQm`.
- [ ] **4.1.3 Cổng cuối**:
  - eslint, prettier, type:check, vitest `src/v2`, kích thước file.
  - Lưu plan vào `erp-web/.agents/plans/garage-cases-tint-tooltip/implementation_plan.md`.
  - Commit và push chờ anh.

## AC → Task → Verify

| AC | Nội dung | Task | Verify |
|---|---|---|---|
| AC-1 | HQKD không còn Tổng phải thu | 3.1.1 | vitest, E2E |
| AC-2 | Nhóm thu/chi nền nhạt hơn cột tổng, kể cả Thu dư / Chi dư | 3.2.1 | vitest, E2E (màu khác nhau), ảnh |
| AC-3 | Ô Chế độ xem / Bộ lọc chỉ hiện tooltip khi chữ bị cắt; nút icon giữ tooltip | 3.3.1, 3.3.2 | vitest, E2E |

Consistency Check: đạt. Mọi AC có task, task nào cũng truy về AC; file mới nằm dưới 180 dòng; không có text mới cần i18n.

## Rủi ro

- `V2ViewModeCombobox` dùng chung cho mọi bảng V2, nên mọi bảng đều đổi sang chỉ hiện tooltip khi bị cắt. Đúng ý anh, nhưng sẽ chạy lại toàn bộ test `src/v2`.
- Người đang đứng ở HQKD với cấu hình cột đã lưu theo bố cục hiện tại sẽ vẫn thấy Tổng phải thu cho tới khi chọn lại view HQKD. Không đổi schema key, vì không có cột mới.
- Rollback: revert commit erp-web.

## Kết quả (2026-12-22)

- Plane: Story KINDU-5857, task KINDU-5858..5864, tất cả Done. Liên quan KINDU-5837.
- Verify: E2E `garage-cases-oj-tab` ALL PASS (HQKD không có Tổng phải thu; nút Chế độ xem tên đủ không có tooltip; nền tổng khác nền cột còn lại: alpha 0.12 với 0.067 ở nhóm thu, 0.14 với 0.078 ở nhóm trả, theme tối). vitest `src/v2` 6355 pass, eslint, prettier, type:check sạch.
