# cases-garage V2: tab Phiếu dịch vụ và drawer chi tiết (đợt 1)

Repo: `erp-api`, `erp-web` · Branch: `erp-master`
Track: T2 (anh đã yêu cầu migrate) · Structure: /erp-ui-structure (Phần B) + /erp-api-structure · Theo /erp-v2-feature
Consistency Check: đạt (mỗi AC có task, mỗi task phase 1–4 truy về AC trong bảng)
Plane: Module `cases-garage-v2-tab-cases` · Cycle 2027-07-26→08-06 · Story KINDU-2301…2305 (Phase 0…4) · Task KINDU-2306…2343 (mã ghi tại từng task; 2340…2343 thêm sau parity)

## Context
`/garage-cases?tab=cases` và drawer chi tiết đang chạy V1. Mục tiêu là bản V2 để sau này bỏ API V1.

Anh đã chốt:
- Mọi đọc và ghi đi qua **API V2**.
- Chia **2 đợt**.
- Trang V2 ở **`/garage-cases-v2?tab=cases`**. URL chính giữ V1.

Vì URL chính giữ V1, đợt 1 **không cần mượn modal V1**. Cấn trừ và gắn hóa đơn ở V2 chỉ xem; muốn thao tác thì dùng URL chính. Điểm này thay cho phương án "cầu nối" em nêu lúc hỏi.

## ⚠️ Anh cần lưu ý
1. **DB đã an toàn:** anh đã chuyển `erp-api/.env` sang staging (trước đó trỏ `erp_greenway_production`). Em đã kiểm bằng truy vấn chỉ đọc: `current_database()` = **`erp_greenway_staging`**. Trước mỗi lần ghi em vẫn kiểm lại tên DB và báo anh. **Plan này không chạy gì trên production.**
   - Số liệu staging lúc này: 768 phiếu ở `kgara_cases`, 768 phiếu `KGARA_SYNC` ở `cases_garage`, không có override nào trên field ERP.
   - So 768 cặp phiếu: phân loại (`category_id`), 2 cờ loại trừ và ghi chú lệch 0. Em chưa so các field khác.
2. **Lỗi lệch dữ liệu trong API V2 hiện tại:** `PATCH :id` chỉ ghi `cases_garage` và đánh dấu override cho phân loại, 2 cờ loại trừ, ghi chú. Nó không cập nhật `kgara_cases` hay sổ nợ (V1 thì có: `kgara-case-config.service.ts` gọi 2 projector).
3. **Đổi luật "V2 không ghi ngược `kgara_*`":** riêng field do ERP quản lý (`categoryId`, `classification`, `classificationManuallyCleared`, `excludeFromReports`, `excludeFromDebt`, `internalNotes`) sẽ ghi cả sang V1 trong cùng transaction, theo mẫu `LegacyKgaraMirrorService`. V1 còn đọc `kgara_*` nên cần như vậy. Field nguồn KGara vẫn không ghi ngược. Cầu nối nằm ở API, gỡ khi bỏ V1.
4. **Có migration** thêm 3 cột. Em dừng chờ anh duyệt riêng trước khi chạy.
5. **Khối lượng lớn:** riêng phần xem trước báo giá V1 khoảng 5.600 dòng (gồm cả phần phụ), tab khách hàng khoảng 730 dòng.

## 🔎 Tiền lệ trên Plane
| Item | State | Cycle | Đề xuất |
| :--- | :--- | :--- | :--- |
| KINDU-1482 (trong module "Garage Cases V2 CRUD") | Done | không có | Tạo mới, liên kết |
| KINDU-2095…2100 (`sourceValues`, module `cases-garage-core`) | 2095 Done; còn lại chưa kiểm state | 2095 không có | Tạo mới, liên kết |
| Tìm "garage-cases v2" | không có kết quả | — | — |

Hiện không có cycle `current`, nên sẽ tạo cycle mới nối sau cycle cuối.

## 📝 Spec
**Trong phạm vi (đợt 1):**
- Tab cases: bảng, cột, chế độ xem, nhóm lọc trạng thái, lọc, sắp xếp, dòng tổng, thanh công cụ (đồng bộ, đồng bộ lãi gộp, xuất Excel, hướng dẫn quy trình), thao tác trên dòng.
- Drawer: tab Chi tiết (báo giá, tài chính, chứng từ liên kết), tab Khách hàng, tab Lịch sử, cột phải.
- Sửa được: phân loại, 2 cờ loại trừ, ghi chú, thuộc tính tùy chỉnh. Có nút đồng bộ chi tiết từ KGara.
- Mobile.

**Ngoài phạm vi (đợt 2):** thêm, sửa, xóa cấn trừ; gắn, gỡ hóa đơn và gợi ý hóa đơn; thanh toán theo dòng hạng mục; thêm, gỡ liên kết trên sơ đồ; đổi URL chính.
**Ngoài phạm vi khác:** tab Tổng quan và Dịch vụ (V1), công nợ, thu chi, opex.

**Tiêu chí chấp nhận:**
- **AC-1:** `/garage-cases-v2?tab=cases` mở bảng V2; `tab=overview` giữ dashboard V2 hiện có (mặc định); `/garage-cases` không đổi; vẫn chỉ admin thấy.
- **AC-2:** cột, chế độ xem, lọc, sắp xếp, thao tác dòng đạt đủ bảng parity.
- **AC-3:** trên staging, cùng bộ lọc thì số dòng và các tổng của V2 bằng V1 (lệch 0; chỗ lệch phải được anh chấp nhận).
- **AC-4:** lọc, sắp xếp, tổng theo đã thu, còn phải thu, còn phải trả khớp với số đang hiển thị.
- **AC-5:** các tab drawer hiện cùng dữ liệu với V1 trên bộ phiếu mẫu (KH thường, bảo hiểm, OJ, đã cấn trừ, có hóa đơn).
- **AC-6:** sửa ở V2 thì V1, V2 và sổ nợ khớp nhau; không sinh override; V1 sửa tiếp vẫn chiếu sang V2; có audit log.
- **AC-7:** tab cases và drawer V2 không gọi `/api/v1/*` (không tính shell, đăng nhập).
- **AC-8:** đồng bộ danh sách, lãi gộp, chi tiết phiếu và xuất Excel chạy qua API V2, có RBAC.
- **AC-9:** file mới trong `src/v2` không import code V1, không quá 250 dòng, i18n VI/EN, không `blue-*`, dùng được trên mobile.

| AC | Task | Verification |
| :--- | :--- | :--- |
| AC-1 | 3.2.3, 4.1.3 | vitest route/tab, E2E |
| AC-2 | 0.1.1, 3.2.1, 3.2.2, 3.2.4 | vitest, rà bảng parity |
| AC-3 | 1.1.1, 1.1.2, 2.1.1, 2.1.2, 4.1.2 | script đối chiếu chỉ đọc |
| AC-4 | 2.1.2 | jest spec query |
| AC-5 | 2.2.1, 2.2.2, 3.3.1–3.3.5 | jest, vitest, E2E phiếu mẫu |
| AC-6 | 2.3.1–2.3.3, 3.4.1 | jest, smoke staging |
| AC-7 | 2.2.3, 3.1.1, 4.1.3 | grep, kiểm network trong E2E |
| AC-8 | 2.4.1–2.4.3, 3.2.4, 3.4.2 | jest, smoke staging |
| AC-9 | 3.1.2, 4.1.1 | audit Phần A và B, tsc, eslint |

## 🔁 Điều chỉnh sau parity (anh duyệt "OK A")
- Dữ liệu báo giá V1 đọc từ `raw_data` được **chiếu sang cột của V2**. V2 không đọc `raw_data` của V1.
  - `cases_garage.quote_detail` (jsonb, kiểu rõ ràng, khóa camelCase): customerAddress, customerPhone, taxCode, driverName, engineNumber, odometerKm, previousOdometerKm, isInsuranceVehicle, goodsTotalAmount, preTaxAmount, totalPayableAmount, discountRate, discountAmount, deductibleAmount, penaltyAmount, afterPenaltyAmount, generalCommissionAmount, insurerCommissionAmount, assessorName, brokerCommissionAmount, brokerName, externalPartsCost, outsourceLaborCost.
  - `case_lines_garage`: print_group_name, is_insurance, insurance_approved_amount, total_cost, cost_allocation_type. Nguồn: `kgara_cases.raw_data.ListPhieuDichVuChiTiet`, nối bằng `HdPhieuDichVuChiTietID`.
  - Không lấy `HTThanhToanThueNgoaiCode`: 2 field tiền đi kèm không có trên staging nên V1 luôn tính ra 0.
  - Đo trên staging: 5346/5372 dòng khớp; 26 dòng chỉ có ở `raw_data`, 27 dòng chỉ có ở V2 (rà ở AC-5, Task 4.1.2). Giá vốn đơn vị, thành tiền, số lượng của dòng khớp lệch 0.
  - Phiếu nhập tay ở V2 để trống các field này.
- Thêm API lãi gộp theo phiếu và tuổi nợ.
- Bỏ cột "Dữ liệu lúc" (`dataAsOf`): ngoại lệ của AC-2, anh đã đồng ý.
- Đồng bộ lãi gộp: làm API, **không thêm nút** (giống menu V1 đang chạy).
- Bỏ chế độ "Bảng dữ liệu" của báo giá (code V1 không được gọi).

## ❓ Giả định (anh sửa nếu sai)
- [ ] Lấy danh mục phân loại và định nghĩa thuộc tính tùy chỉnh qua endpoint V2 của `cases-garage`, vì `module-config` hiện chỉ có V1.
- [ ] Không chuyển cấu hình cột đã lưu của V1, vì khóa cột đổi từ tiếng Việt sang tiếng Anh. V2 dùng `tableId` mới `cases-garage-table`.
- [ ] Thanh công cụ (đồng bộ, xuất Excel) thuộc đợt 1.
- [ ] Tab Lịch sử giữ mức như V1 (dựng từ dữ liệu phiếu).
- [ ] V2 xem theo chi nhánh giống V1: danh sách cases không lọc theo chi nhánh.

## 🏛️ Thiết kế
```mermaid
graph TD
  P["/garage-cases-v2?tab=cases"] --> T[V2StandardTable]
  T -->|?open=id| D[V2StandardDrawer]
  T --> A["api/v2/cases-garage"]
  D --> A
  A -->|đọc| R[(cases_garage)]
  A -->|đọc cấn trừ, hóa đơn qua port| K[(kgara_*)]
  A -->|ghi field ERP, 1 transaction| R
  A -->|mirror| K
  A -->|sau commit| L[sổ nợ]
```
- **DB:** `cases_garage` thêm `vat_amount`, `customer_receivable_amount`, `insurer_receivable_amount` (numeric, nullable). Projector và backfill lấy từ `raw_data` theo quy tắc V1, dùng lại `insuranceReceivable` và `customerReceivable` trong `helpers/case-list.mapper.ts`, cùng quy tắc VAT của `extractVatAmount`. Có `down()`.
- **API:** route mới dưới `api/v2/cases-garage`, quyền `GARAGE`:
  - đọc: `:id/financial-summary`, `:id/settlements`, `:id/linked-invoices`, `:id/traceability-graph`, `config-options`;
  - ghi: `PATCH :id/config`;
  - đồng bộ: `sync/cases`, `sync/gross-profit`, `:id/sync-detail`;
  - xuất: `export` (dùng `export-jobs-core`).
  - Logic đọc, đồng bộ, xuất của V1 đưa ra sau port ở `kgara-api-core/hub/`. V2 không alias controller V1.
- **`PATCH :id/config`:** khóa `pessimistic_write`; áp luật OJ (`resolveOjExcludeFromDebt`, `assertOjClassificationEdit`); thuộc tính tùy chỉnh dùng `StrictCustomFieldsHelper`; cập nhật `source_snapshot`, gỡ override của các field này; ghi `erp_audit_logs`. `PATCH :id` với xe `KGARA_SYNC` đi cùng một đường cho các field này.
- **Web:** phần dùng chung ở `src/v2/core/cases-garage/`, ghép trang ở `src/v2/modules/cases-garage/`. Query key `["cases-garage", "list" | "detail" | ...]`. Dùng lại `GARAGE_CASE_VEHICLE_COLUMNS`, `GarageVoucherNameText`, `buildGarageCaseTraceabilityGraph`, `v2-document-traceability`.
- **Rollback:** URL chính không đổi, nên chỉ cần ẩn tab. Migration có `down()`. Mirror nằm trong một commit riêng để revert được.

## 📋 Task (1–2 file mỗi task; spec đi kèm file nguồn)
Mọi task đều là P1, riêng 2.3.x và 1.1.x là P0. Runner: Main Agent. `J` = `bunx jest <spec>`, `V` = `bunx vitest run <test>`, `TSC` = `bunx tsc --noEmit`. Tên file mới có thể đổi nhẹ theo plop.

### Phase 0: Chốt parity
- [x] **0.1.1** (KINDU-2306) Bảng parity V1 → V2: cột, lọc, dòng tổng, thao tác, từng khối drawer, trạng thái (đợt 1 / đợt 2). File: `.agents/plans/cases-garage-v2-tab-cases/parity.md`. DoD: mỗi dòng có file V1 nguồn. **Dừng nếu phát hiện việc lớn ngoài plan.**

### Phase 1: Database (`erp-api`)
- [x] **1.1.1** (KINDU-2307) Migration (3 cột tiền, `quote_detail`, 5 cột dòng) và 2 entity. DoD: có `up`/`down`. Kiểm: TSC. Chạy trên staging chỉ sau khi anh duyệt.
- [x] **1.1.2** (KINDU-2308) Field map, mapper, projector ghi 3 cột và `quoteDetail`. Kiểm: J.
- [x] **1.1.4** (KINDU-2340) Projector ghi 5 field báo giá của dòng. Làm trước 1.1.3. Kiểm: J.
- [x] **1.1.3** (KINDU-2309) Script backfill phiếu và dòng (mặc định dry-run, env tường minh). DoD: báo số dòng; `--apply` trên staging.

### Phase 2: API
- [x] **2.1.1** (KINDU-2310) DTO và mapper list: 3 field mới, `remainingPayable`, tên chi nhánh. Kiểm: J.
- [x] **2.1.2** (KINDU-2311) `case-query.columns` và dòng tổng: đã thu, còn thu, đã chi, còn trả tính theo cấn trừ như mapper; thêm tổng KH, BH, phải trả; bổ sung khóa lọc còn thiếu theo parity. Kiểm: J.
- [ ] **2.2.1** (KINDU-2312) Port và service đọc financial summary, settlements. Kiểm: J.
- [ ] **2.2.2** (KINDU-2313) Port và service đọc linked invoices, traceability graph; controller `cases-garage-financials`. Kiểm: J.
- [ ] **2.2.3** (KINDU-2314) `config-options` (phân loại, định nghĩa và giá trị thuộc tính); detail trả `customAttributes`. Kiểm: J.
- [ ] **2.2.4** (KINDU-2341) API lãi gộp theo phiếu (`:id/gross-profit`, gồm cơ cấu chi phí) qua port. Kiểm: J.
- [ ] **2.2.5** (KINDU-2342) Tuổi nợ cho tab Khách hàng, cùng quy tắc V1. Kiểm: J.
- [ ] **2.2.6** (KINDU-2343) Detail trả `quoteDetail`, 3 cột tiền và field báo giá của dòng. Kiểm: J.
- [ ] **2.3.1** (KINDU-2315) Helper thuần cho field ERP: bỏ khỏi override, cập nhật snapshot. Kiểm: J.
- [ ] **2.3.2** (KINDU-2316) Service ghi config: transaction, mirror V1, luật OJ, thuộc tính, audit, gọi sổ nợ sau commit. Kiểm: J (gồm rollback).
- [ ] **2.3.3** (KINDU-2317) DTO, route `PATCH :id/config`, nối `PATCH :id`. Staging hiện không có override cũ trên các field này nên không cần dọn dữ liệu; trước khi triển khai lên DB khác phải đếm lại. Kiểm: J controller và RBAC.
- [ ] **2.4.1** (KINDU-2318) Port đồng bộ và 3 route sync. Kiểm: J.
- [ ] **2.4.2** (KINDU-2319) Service xuất Excel V2 theo bộ lọc V2. Kiểm: J.
- [ ] **2.4.3** (KINDU-2320) Controller xuất (tạo job, lịch sử, tải). Kiểm: J.

### Phase 3: Web (`erp-web`)
- [ ] **3.1.1** (KINDU-2321) Type và API client list, detail, tài chính, config. Kiểm: TSC, V.
- [ ] **3.1.2** (KINDU-2322) Đưa type dòng và badge trạng thái mà core đang import từ V1 vào `core/cases-garage`. Kiểm: `grep "@/modules/garage" src/v2` chỉ còn spec locale.
- [ ] **3.2.1** (KINDU-2323) Cấu hình cột trong core (chung, xe, ngày). Kiểm: V.
- [ ] **3.2.2** (KINDU-2324) Cột tài chính, dòng tổng, 3 chế độ xem mặc định và view tùy chỉnh. Kiểm: V.
- [ ] **3.2.3** (KINDU-2325) Trang list, khung tab `overview|cases`, query trên URL, `?open=`. Kiểm: V.
- [ ] **3.2.4** (KINDU-2326) Nhóm lọc trạng thái, thanh công cụ, thao tác dòng, hướng dẫn quy trình. Kiểm: V.
- [ ] **3.3.1** (KINDU-2327) Vỏ drawer (`xl`, 2 cột, tab, loading, lỗi) và hook dữ liệu. Kiểm: V.
- [ ] **3.3.2** (KINDU-2328) Tab Chi tiết, phần báo giá và hạng mục, gồm bản xem trước chứng từ (tách thêm task con theo parity). Kiểm: V.
- [ ] **3.3.3** (KINDU-2329) Phần Tài chính và Chứng từ liên kết, chỉ xem. Kiểm: V.
- [ ] **3.3.4** (KINDU-2330) Tab Khách hàng và tab Lịch sử. Kiểm: V.
- [ ] **3.3.5** (KINDU-2331) Cột phải: thông tin chung, thuộc tính, hiệu quả kinh doanh. Kiểm: V.
- [ ] **3.4.1** (KINDU-2332) Chế độ sửa: phân loại, cờ, ghi chú, thuộc tính tùy chỉnh; xác nhận khi đóng lúc còn thay đổi. Kiểm: V.
- [ ] **3.4.2** (KINDU-2333) Đồng bộ chi tiết, đồng bộ danh sách, drawer xuất Excel. Kiểm: V.

### Phase 4: QC và tri thức
- [ ] **4.1.1** (KINDU-2334) `bun run type:check` hai repo, eslint phạm vi sửa, audit Phần A và Zero-Miss Phần B.
- [ ] **4.1.2** (KINDU-2335) Script đối chiếu V1 ↔ V2 chỉ đọc trên staging (số dòng, tổng, vài bộ lọc) và `reconcile-garage-debts-ledger.ts`. DoD: báo cáo `MISMATCH n`.
- [ ] **4.1.3** (KINDU-2336) Smoke API và E2E Playwright trên staging bằng tài khoản `ai-test-*`: sửa rồi trả lại nguyên trạng, kiểm network, desktop và mobile. Đồng bộ KGara chỉ thử một phiếu, báo anh trước.
- [ ] **4.2.1** (KINDU-2337) Cập nhật SKILL `cases-garage` (API: luật mirror, route mới, sửa câu "Web chưa gọi") và SKILL web `garage-cases`.
- [ ] **4.2.2** (KINDU-2338) `/sync-agents`, `validate-agent-system.sh`, cập nhật note AFFiNE tương ứng nếu có.
- [ ] **4.3.1** (KINDU-2339) Walkthrough kèm bảng parity cuối và danh sách việc đợt 2. Commit và push chỉ khi anh yêu cầu; CI xanh mới đóng task.

## Điểm dừng chờ OK
1. Trước khi chạy migration và backfill trên staging.
2. Trước smoke hoặc E2E có ghi dữ liệu hoặc gọi đồng bộ KGara.
3. Trước khi commit hoặc push.

## ⏸️ Session Checkpoint
- **Active Task**: `None`
- **Phase 1 xong** trên `erp_greenway_staging` (2026-11-29, anh duyệt "OK"): backup `erp-api/backups/20261129T051945-erp_greenway_staging-before-quote-fields.dump`; migration applied 1, pending 0; backfill 768 vụ việc / 5522 dòng; cột cũ và `updated_at` không đổi; VAT và giá vốn lệch raw_data 0. Log: `erp-api/backups/20261129-quote-fields-staging.log`.
- **Lưu ý**: staging đã deploy còn chạy code cũ; chạy lại `backfill-cases-garage-quote-fields.ts` trước 4.1.2.
- **Hành động tiếp theo khi Resume**: Task 2.2.1
- **2.1.1, 2.1.2 xong** (TSC 0, eslint 0, jest 69 suite / 335 test). Kiểm trên staging bằng kết nối chỉ đọc: 735 dòng, 10 cột tổng khớp (toàn bộ, tạm tính trang, lũy kế); sort theo đã thu/còn thu/đã chi/còn trả đúng; lọc tiến độ thu 273/25/405 khớp theo dòng.
- **Nợ trước 4.1.2**: chạy lại backfill trên staging (thêm `quoteDetail.hasVatInvoice`; hiện lọc Thuế GTGT = YES ra 0).
- **2026-11-29:** anh chốt "V2 tính độc lập V1, chuẩn hơn V1 để tắt hẳn V1". Đang chờ anh `OK` đề xuất sửa plan trước khi làm 2.2.1.
