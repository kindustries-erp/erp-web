# Bảng phiếu garage: tình trạng thu/chi chọn nhiều, tách cột Tổng phải trả

Track: T2, `erp-api` + `erp-web`, branch `erp-master`. Nối tiếp KINDU-5811 (chưa commit, cùng cây làm việc). Plane: Story mới trong module `garage-kgara-sync`, `relates_to` KINDU-5811.
RequestFeedback: true

## Context

Sau KINDU-5811, anh muốn:
1. Ô "Tình trạng thu" / "Tình trạng chi" chọn được nhiều mức một lúc (ví dụ Chưa thu + Thu 1 phần).
2. Ô Tổng phải trả chỉ hiện số tổng như Tổng phải thu. Ngay trước cột này có các cột cho thấy phải trả gồm những gì.

Anh đã chốt:
- Tách 4 cột: PT kho, Mua ngoài, Hoa hồng, Khác. Chênh lệch so với sổ gộp vào Khác.
- 4 cột này chỉ hiện ở view Đối soát.
- 4 cột có lọc, sắp xếp và dòng tổng như các cột tiền khác.
- Tình trạng: tick là lọc ngay, menu vẫn mở.

Số liệu: Tổng phải trả = chi phí − HH chung (`PAYABLE_SQL`, `helpers/case-query.money.ts`). Chi phí tách theo bút toán KGara (`kgara_gross_profit.raw_data->'journal_items'`, cùng quy tắc `summarizeJournal` / `resolveCostBreakdown` ở `rules/case-money.rules.ts`):
- PT kho = TK 1541.
- Mua ngoài = TK 1542.
- Hoa hồng = TK 1543.
- Khác = Tổng phải trả − 3 khoản trên.

Bốn cột cộng lại luôn bằng Tổng phải trả. Phiếu chưa ghi nhận chi phí hoặc không có bút toán (phiếu tạo trên ERP) thì cả 4 ô để "—".

## 💡 Giải thích dễ hiểu

```
Đối soát:
… | Tổng phải thu | Còn phải thu | … | PT kho | Mua ngoài | Hoa hồng | Khác | Tổng phải trả | Còn phải trả | … | Hãng xe | Cảnh báo
                                        └──────── cộng lại = Tổng phải trả ───────┘   (chỉ một số)

Popover Tổng phải thu → Tình trạng thu:  [x] Chưa thu  [x] Thu 1 phần  [ ] Đã thu hết  [ ] Thu dư   (Bỏ chọn tất cả)
```

## Task Breakdown

### Phase 2: API (`erp-api`)

- [ ] **2.1.1 SQL tách phải trả** (P0)
  - File mới `legacy-source/legacy-case-payable-breakdown.sql.ts`. Bảng `kgara_*` chỉ được đọc trong `legacy-source/`, theo `legacy-boundary.spec.ts`.
  - Subquery lấy `journal_items` của dòng lãi gộp mới nhất. Cách nối giống `CASE_JOURNAL_SQL` ở `legacy-case.reader.ts`: `hd_phieu_dich_vu_id` hoặc `vu_viec_code` + `branch_external_id`.
  - Cộng `GREATEST(ChiPhi ?? GiaTriTien, 0)` theo `TaiKhoanNoCode` 1541 / 1542 / 1543.
  - Xuất ra `PAYABLE_PARTS_SQL`, `PAYABLE_OUTSOURCE_SQL`, `PAYABLE_COMMISSION_SQL` và `PAYABLE_OTHER_SQL` (= `PAYABLE_SQL` − ba khoản). Trả null khi `cost IS NULL` hoặc không có bút toán.
  - Thêm 4 khóa `payablePartsAmount`, `payableOutsourceAmount`, `payableCommissionAmount`, `payableOtherAmount` vào `CASE_COLUMNS` (lọc, sắp, column-options) và `CASE_SUMMARY_KEYS` (giới hạn tự tăng lên 21), ở `helpers/case-query.columns.ts`.
  - Spec: SQL sinh đúng tài khoản và đúng nhánh null. Một spec đối chiếu với `resolveCostBreakdown` trên fixture: other + unreconciled = Khác.
- [ ] **2.1.2 Trường item của list** (P0)
  - Thêm một truy vấn gộp cho cả trang (`$1` = mảng id) vào `CaseListEnrichmentService`, giống `lineAmountSplit`.
  - Map ra 4 trường item trong `case-list-item.mapper.ts` và DTO response. Chi tiết phiếu (`:id`) trả null, giống các cột của KINDU-5774.
  - Spec mapper và enrichment.
  - Verify: `bunx jest cases-garage table-query`, `bun run type:check`.

### Phase 3: UI (`erp-web`)

- [ ] **3.1.1 Chọn nhiều cho `linkedSelect`** (P0)
  - `V2LinkedSelectFilter` thêm `multiple?: boolean`. Thêm `V2HeaderMultiChoiceDropdown`: danh sách có ô tick, tick hoặc bỏ tick gọi `onLinkedChange(values)` ngay, menu không đóng, có "Bỏ chọn tất cả". Tách ra file riêng nếu `V2ColumnHeaderFilter.quick.tsx` vượt 180 dòng.
  - `linkedFilterLabel` ghép nhãn các mức đã chọn cho chip, ví dụ "Chưa thu, Thu 1 phần". Khóa `columnFilters[filterKey]` vẫn là mảng nên API không đổi.
  - Test: tick 2 mức thì nhận đủ mảng, bỏ chọn tất cả thì trả `[]`, chip ghép nhãn.
- [ ] **3.2.1 Ô Tổng phải trả chỉ hiện tổng, 4 cột tách** (P0)
  - Thêm `totalOnly` cho ô PAYABLE_PROGRESS. Bấm vẫn mở popup phiếu chi.
  - Đặt `multiple: true` cho cả hai bộ lọc tình trạng (`garageCasePaymentStatus.options.ts`).
  - 4 cột mới `Key.PAYABLE_PARTS` / `PAYABLE_OUTSOURCE` / `PAYABLE_COMMISSION` / `PAYABLE_OTHER`, dùng `headerFilter.amount` có ô trống, tint phải trả, dòng tổng. Viết trong file mới `GarageCasesTable.payable-columns.tsx`, vì `progress-columns` đã 152 dòng. Thêm trường vào `GarageCaseListItem`.
  - Locale VI/EN: "PT kho" / "Mua ngoài" / "Hoa hồng" / "Chi phí khác". Tooltip ghi tài khoản (1541/1542/1543), dùng lại nhãn `costStructure.*` sẵn có.
  - Test cột: thứ tự build khớp enum, ô "—" khi null, dòng tổng.
- [ ] **3.3.1 View** (P0)
  - Đối soát: 4 cột đứng ngay trước Tổng phải trả. Tổng quan và HQKD ẩn 4 cột. Tất cả cột hiện đủ.
  - `GARAGE_CASE_COLUMNS_SCHEMA_KEY` chuyển sang `payablePartsAmount`, để cấu hình cột đã lưu reset một lần (giữ độ rộng).
  - Test `garageCaseViews.test.tsx`.
  - Verify: `bunx vitest run src/v2/core/cases-garage src/v2/modules/cases-garage src/v2/shared/components/molecules/v2-column-header-filter src/v2/shared/components/organisms/v2-standard-table`, `bun run type:check`.

### Phase 4: QC

- [ ] **4.1.1 Smoke API** `test/smoke/garage-case-amount-columns.smoke.mjs`, chỉ đọc, xác nhận DB trước. Kiểm các điểm sau:
  - Trên trang 50 phiếu, 4 khoản cộng lại bằng `payableAmount`.
  - Với 10 phiếu, số khớp `costBreakdown` của `GET :id/gross-profit`: parts, outsource, commission, và other + unreconciled.
  - Nhận đủ 21 summary.
  - Sắp `-payablePartsAmount` đúng thứ tự giảm dần.
  - `receivableStatus=[UNPAID,PARTIAL]` cho số phiếu bằng tổng hai nhóm riêng.
  - In thời gian truy vấn khi sắp hoặc lọc theo cột mới. Chậm quá ~1s thì báo anh trước khi tối ưu.
- [ ] **4.1.2 E2E** `e2e/garage-cases-oj-tab.e2e.mjs`:
  - Đối soát đúng thứ tự cột, có 4 cột trước Tổng phải trả.
  - Ô Tổng phải trả chỉ một số.
  - Tick "Chưa thu" và "Thu 1 phần" thì request mang `"receivableStatus":["UNPAID","PARTIAL"]`, menu vẫn mở, nút lọc sáng.
  - Xóa lọc cột gỡ hết.
  - Chụp ảnh. API đang chạy watch, tự nạp code mới.
- [ ] **4.1.3 Knowledge-sync**: skill `garage-cases` (web), `cases-garage` (api), `standardize-table` v2-table (`linkedSelect.multiple`), `erp-e2e-playwright`, `erp-e2e-api-smoke`. Thêm một mục vào note AFFiNE `f9Lz1ALMQm`.
- [ ] **4.1.4 Cổng cuối**: eslint, prettier, type:check ở cả hai repo, vitest `src/v2`, jest phạm vi cases-garage, kích thước file. Lưu plan vào `erp-web/.agents/plans/garage-cases-payable-breakdown/implementation_plan.md`. Commit và push chờ anh.

## AC → Task → Verify

| AC | Nội dung | Task | Verify |
|---|---|---|---|
| AC-1 | Tình trạng thu/chi chọn nhiều, tick là lọc ngay, chip ghi đủ mức | 3.1.1, 3.2.1 | vitest, E2E |
| AC-2 | Ô Tổng phải trả chỉ hiện số tổng, popup phiếu chi vẫn mở | 3.2.1 | vitest, E2E |
| AC-3 | Đối soát có PT kho, Mua ngoài, Hoa hồng, Khác ngay trước Tổng phải trả; 4 cột cộng bằng Tổng phải trả và khớp cơ cấu chi phí trong drawer | 2.1.x, 3.2.1, 3.3.1 | jest, smoke, E2E |
| AC-4 | 4 cột lọc, sắp, có dòng tổng | 2.1.1, 3.2.1 | smoke, vitest |

## Rủi ro

- Lọc hoặc sắp theo cột mới phải đọc sổ KGara (jsonb) của mọi phiếu, có thể chậm trên production. Smoke sẽ đo thời gian. Nếu chậm, phương án sau là lưu 4 số vào `cases_garage` lúc đồng bộ, việc này cần migration và sẽ làm thành plan riêng.
- Phiếu tạo trên ERP không có bút toán nên 4 ô để "—", dù vẫn có Tổng phải trả.
- Cấu hình cột đã lưu reset một lần, view tùy chỉnh giữ nguyên.
- Rollback: revert commit erp-api và erp-web. Không có migration.

## Kết quả (2026-12-22)

- Plane: Story KINDU-5837, task KINDU-5838..5846 và task phát sinh KINDU-5847 (3.2.2), tất cả Done.
- Thay đổi so với plan: AC-4 bỏ dòng tổng của 4 cột tách. Smoke đo được list chậm từ ~0,4s lên ~3s trên `erp_demo` khi tính tổng 4 cột, nên anh chốt bỏ dòng tổng; lọc, sắp vẫn giữ (sắp ~160ms, lọc ~260ms). Muốn có dòng tổng nhanh thì lưu 4 số vào `cases_garage` lúc đồng bộ (cần migration, plan riêng).
- Verify: smoke API ALL PASS (`erp_demo`), E2E `garage-cases-oj-tab` ALL PASS, vitest `src/v2` 6350 pass, jest cases-garage + table-query 1332 pass, eslint/prettier/type:check sạch ở cả hai repo.
