# Tab "Phiếu dịch vụ OJ" và cột mặc định của chế độ Tổng quan (bảng phiếu garage)

Track: T1, sửa module V2 `cases-garage` đang có. Structure: dùng `/standardize-table` cho web; API chỉ thêm cột vào list, không tách service.
Repo: `erp-api`, rồi `erp-web`, branch `erp-master`. Thứ tự: API → UI → QC, không có migration.
Tiền lệ Plane: KINDU-5733 (tab KGara CN2, Done). Story mới đặt trong module `garage-kgara-sync`, liên kết `relates_to` KINDU-5733.
RequestFeedback: true

## Context

- Anh đã đặt `KGARA_SYNC_ACCOUNTS=OJ` cho demo. Tab "KGara CN2" cần đổi tên thành **"Phiếu dịch vụ OJ"** và đổi khóa URL sang `?tab=oj`.
- Chế độ **Tổng quan** hiện hiện Doanh thu, Chi phí, Lợi nhuận, Tỷ suất. Kế toán quen bộ cột tiền của KGara (ảnh anh gửi): Tiền phụ tùng, Tiền dịch vụ, Chiết khấu, Tiền chưa thuế, Tiền thuế, Tổng tiền thanh toán. Ngày tiếp nhận và ngày kết thúc đang hiện ngày một dòng, giờ một dòng; KGara hiện `07/12/2026 15:04` trên cùng một dòng.
- Đã đối chiếu số trên `erp_demo` (chỉ đọc). Ví dụ GR-PDV2610-0044: Σ dòng PT 2.250.000 + Σ dòng công 3.200.000 = `quote_detail.preTaxAmount` 5.450.000; chiết khấu 545.000; tổng 5.297.400 − thuế 392.400 = 4.905.000 = tiền chưa thuế sau chiết khấu. Phiếu nhập tay cũng theo đúng quan hệ này. "Tiền chưa thuế" của KGara là số sau chiết khấu (26.573.000 − 2.657.300 = 23.915.700).
- Anh đã chốt:
  - Tổng quan giữ thêm Khách hàng và Phân loại.
  - Reset cấu hình cột đã lưu một lần, view tùy chỉnh giữ nguyên.
  - Đổi khóa tab sang `oj`.
  - Ngày giờ một dòng chỉ áp cho hai cột ngày của bảng phiếu.

## 💡 Giải thích dễ hiểu

Tổng quan sau khi sửa (trái sang phải):

```
Trạng thái | Số chứng từ | Ngày tiếp nhận   | Biển số xe | Loại xe          | Ngày kết thúc    | Khách hàng | Phân loại |
           |             | 07/12/2026 15:04 | 51M-483.52 | J5 BEV (J5 BEV)  | 07/12/2026 15:04 |            |           |
Tiền phụ tùng | Tiền dịch vụ | Chiết khấu | Tiền chưa thuế | Thuế GTGT | Tổng phải thu | Cảnh báo
            0 |   26.573.000 |  2.657.300 |     23.915.700 | 1.913.256 | 25.828.956    |
```

Tab: `[Tổng quan] [Tiếp nhận xe] [Phiếu dịch vụ] [Phiếu dịch vụ OJ] [Tiến độ xưởng]`. Link `?tab=kgara-cn2` cũ sẽ về tab mặc định.

## Contract

- `GET api/v2/cases-garage`: mỗi item có thêm
  - `partsAmount`: Σ `amount_before_tax` của dòng còn hiệu lực có `product_type_code = 'PT'`.
  - `serviceAmount`: Σ của các dòng còn lại (cùng quy tắc với `splitRevenue` trong `rules/case-export.rules.ts`).
  - `discountAmount`: `quote_detail.discountAmount`.
  - `preTaxAmount`: `total_amount_with_tax − vat_amount`, nên luôn có tổng = chưa thuế + thuế.
  - `vatAmount`: đã có sẵn.
  - Thiếu dữ liệu thì trả `null`.
- `CASE_COLUMNS` thêm 5 khóa trên (lọc, sắp xếp, column-options). `CASE_SUMMARY_KEYS` thêm 5 khóa. Giới hạn summary của list này nâng từ 10 lên 16 (`parseSummaryKeys(raw, limit?)`, mặc định vẫn 10 cho list khác), để view "Tất cả cột" không bị mất dòng tổng.
- Không đổi DB, không đổi response chi tiết.

## Task Breakdown

### Phase 2: API (`erp-api`)

- [ ] **2.1.1 Cột tiền cho list** (P0)
  - Files:
    - [MODIFY] `src/v2/modules/cases-garage/helpers/case-query.columns.ts` (5 khóa SQL; SQL tách PT dùng điều kiện dòng còn hiệu lực có sẵn, kiểm lại khi làm)
    - [MODIFY] `helpers/case-list-item.mapper.ts`, `dto/case-list.types.ts`
    - [MODIFY] `services/case-list-enrichment.service.ts` (`lineAmountSplit(ids)`, một truy vấn GROUP BY cho cả trang)
    - spec đi kèm
  - DoD: item có 5 số đúng quan hệ ở Context; lọc và sắp xếp theo 5 cột chạy được; không có N+1.
  - Verify: `bunx jest case-list-query case-list-enrichment case-list-item.mapper`.
- [ ] **2.1.2 Summary 5 cột và giới hạn khóa** (P1)
  - Files:
    - [MODIFY] `src/common/utils/table-query/table-query.summary.ts` (tham số `limit`, mặc định 10) và spec
    - [MODIFY] `case-query.columns.ts` (`CASE_SUMMARY_KEYS`)
    - [MODIFY] `services/case-list-query.service.ts`
  - DoD: gửi 16 khóa thì nhận đủ 16; các list khác vẫn cắt ở 10.
  - Verify: `bunx jest table-query.summary case-list-query`.

### Phase 3: UI (`erp-web`)

- [ ] **3.1.1 Đổi tab thành "Phiếu dịch vụ OJ" (`?tab=oj`)** (P0)
  - Files:
    - [MODIFY] `modules/cases-garage/hooks/useGarageCaseStatusGroup.ts` (`GARAGE_OJ_TAB_KEY = "oj"`)
    - [MODIFY] `pages/garageCasesListTab.config.ts` (tableId `v2-garage-cases-oj-table`, key `v2.garageCasesPage.tabs.oj`)
    - [MODIFY] `garageCasesPage.locale.ts` (VI "Phiếu dịch vụ OJ", EN "OJ service orders")
    - [MODIFY] `garageCaseSync.locale.ts` (nút và tiêu đề drawer: "Đồng bộ phiếu OJ từ KGara")
    - test của page và status group
  - Verify: `bunx vitest run src/v2/modules/cases-garage/pages src/v2/modules/cases-garage/hooks`.
- [ ] **3.2.1 Cột tiền mới** (P0)
  - Files:
    - [NEW] `core/cases-garage/components/garage-cases-table/GarageCasesTable.amount-columns.tsx` (5 cột, tái dùng `GarageCaseAmountText`, có summary)
    - [MODIFY] `GarageCaseColumns.type.ts` (5 khóa), `GarageCasesTable.columns.ts`, `cases/garageCaseRecord.type.ts` (field list item), `garageCases.locale.ts` (VI/EN)
    - test cột
  - Verify: `bunx vitest run src/v2/core/cases-garage`.
- [ ] **3.2.2 Thứ tự và cột ẩn của Tổng quan, đổi nhãn** (P0)
  - Files: [MODIFY] `garageCaseViews.config.ts`, `GarageCasesTable.info-columns.tsx`, `garageCases.locale.ts`, `garageCaseViews.test.tsx`
  - Tổng quan hiện theo thứ tự: Trạng thái, Số chứng từ, Ngày tiếp nhận, Biển số xe, Loại xe, Ngày kết thúc, Khách hàng, Phân loại, Tiền phụ tùng, Tiền dịch vụ, Chiết khấu, Tiền chưa thuế, Thuế GTGT, Tổng phải thu, Cảnh báo.
  - Mọi cột khác bị ẩn: Doanh thu, Chi phí, Lợi nhuận, Tỷ suất, Số hóa đơn, VAT, Tổng phải trả, các cột thu/chi chi tiết.
  - Nhãn mới: "Xe" thành "Biển số xe", "Hãng / Dòng xe" thành "Loại xe".
  - "Đối soát" giữ như cũ và ẩn 5 cột mới. "Tất cả cột" chèn 5 cột mới trước Doanh thu.
  - Verify: `bunx vitest run garageCaseViews GarageCasesTable`.
- [ ] **3.2.3 Ngày giờ một dòng** (P1)
  - Files:
    - [MODIFY] `shared/components/atoms/v2-table-date-cell/V2TableDateCell.tsx`: prop `inline`, mặc định false nên bảng khác không đổi
    - [MODIFY] story của atom
    - [MODIFY] `GarageCasesTable.info-columns.tsx`: hai cột ngày bật `inline`, độ rộng khoảng 140
  - Verify: `bunx vitest run v2-table-date-cell GarageCasesTable`.
- [ ] **3.2.4 Reset cấu hình cột cũ một lần** (P1)
  - Files: [MODIFY] `useGarageCaseTableViews.ts` (`garageCaseColumnStorage.load`) + test
  - Cấu hình đã lưu mà `order` chưa có khóa `partsAmount` thì coi là cấu hình cũ. Khi đó dùng cột của view đang chọn và giữ `sizing`. View tùy chỉnh (`viewPresetStorage`) không bị đụng.
  - Verify: `bunx vitest run useGarageCaseTableViews`.

### Phase 4: QC

- [ ] **4.1.1 Smoke API**: list trên `erp_demo` có 5 số mới; trên mỗi item kiểm `preTax + vat = total` và `parts + service = quote_detail.preTaxAmount` (khi có); sắp xếp theo `partsAmount` được; summary 16 khóa. Chạy `SELECT current_database()` trước.
- [ ] **4.1.2 E2E**:
  - Đổi `garage-kgara-cn2-tab` thành `garage-cases-oj-tab` (`?tab=oj`, nhãn mới). Không gọi KGara thật, chỉ mở drawer.
  - Thêm kiểm thứ tự tiêu đề cột của Tổng quan và ngày giờ một dòng, kèm ảnh chụp.
- [ ] **4.1.3 Knowledge-sync**: skill `cases-garage` (API), `garage-cases` và `erp-e2e-playwright` (web), note AFFiNE "[ERP] Garage KGara".
- [ ] **4.1.4 Cổng cuối**: `type:check` hai repo, `/erp-local-changes-audit`. Commit và push chờ anh yêu cầu.

## AC → Task → Verify

| AC | Nội dung | Task | Verify |
|---|---|---|---|
| AC-1 | Tab tên "Phiếu dịch vụ OJ", URL `?tab=oj`, đủ VI/EN | 3.1.1 | vitest page, E2E |
| AC-2 | Tổng quan đúng thứ tự 15 cột; Doanh thu, Chi phí, Lợi nhuận bị ẩn | 3.2.2 | vitest views, E2E |
| AC-3 | Số phụ tùng, dịch vụ, chiết khấu, chưa thuế, thuế khớp quan hệ đã đối chiếu | 2.1.1, 3.2.1 | jest, smoke |
| AC-4 | Ngày tiếp nhận và ngày kết thúc hiện ngày giờ trên một dòng | 3.2.3 | vitest, ảnh E2E |
| AC-5 | Người đã lưu cấu hình cột cũ thấy bố cục mới một lần, view tùy chỉnh còn nguyên | 3.2.4 | vitest |

## Rủi ro và rollback

- Đổi khóa tab làm mất cấu hình cột và view đã lưu của tab KGara CN2. Tab mới tạo hôm nay nên ảnh hưởng nhỏ.
- `discountAmount` lấy từ `quote_detail`. Phiếu KGara sửa dòng trên V2 có thể làm số này không còn khớp với tổng mới; "Tiền chưa thuế" vẫn đúng vì tính từ tổng trừ thuế.
- Rollback: revert commit của từng repo. Không có migration.

## Sau `OK`

Tạo Story và Task trên Plane (KINDU, cycle hiện tại, module `garage-kgara-sync`, `relates_to` KINDU-5733) trước khi sửa file. Lưu bản chốt ở `erp/erp-web/.agents/plans/garage-cases-overview-columns/implementation_plan.md`.
