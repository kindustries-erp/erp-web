# cases-garage V2 (đợt 1, bản 2): V2 tự tính, độc lập V1

Repo: `erp-api`, `erp-web` · Branch: `erp-master` · Track: T2 · Structure: /erp-api-structure (Phần B) + /erp-ui-structure (Phần B)
Consistency Check: đạt (bảng AC → Task ở cuối mục Spec)
Plane: tiếp tục Module `cases-garage-v2-tab-cases` (KINDU-2301…2343). Task mới tạo trong module và cycle này ngay sau khi duyệt.

## Context
Anh chốt 2 nguyên tắc: **(1) V2 tính độc lập, không liên quan V1; (2) V2 phải chuẩn hơn V1 để sau này tắt hẳn V1.**
Bản plan đầu lấy "V2 bằng V1" làm chuẩn nghiệm thu và dùng lại logic V1 qua port. Bản này đổi chuẩn: V2 có quy tắc tính riêng, đối chiếu với dữ liệu nguồn.

**Đợt này chưa tắt được V1.** Đợt này làm cho **cách tính** của V2 độc lập và gom mọi chỗ đọc dữ liệu V1 về một cửa. Đồng bộ KGara và cấn trừ vẫn do V1 ghi (xem Lộ trình).

## Hiện trạng đã kiểm (chỉ đọc)
- **Nguồn thô không thuần:** `kgara_cases.raw_data` bị gộp nông payload danh sách đè lên payload chi tiết (`sync-case.service.ts:395`). ERP còn chèn thêm `TongVon`, `CostAllocationType`, `costBreakdown`, `financialSummary` (`kgara-case-lookup.service.ts`). Quy tắc V2 phải tách khóa KGara và khóa ERP.
- **V2 đang chép số V1:** `kgara-case.field-map.ts` chép `tienCoThue`, `tienDaThanhToan`, `tienConPhaiThanhToan`; `kgara-case-money.ts` ghi rõ "cùng quy tắc dashboard V1"; mapper báo giá chép quy tắc phải thu KH/BH của V1.
- **Hai tab có thể lệch:** `cases-dashboard-garage` (tab Tổng quan) cộng `paid_amount`, `outstanding_amount` đang lưu. Tab Phiếu dịch vụ tính từ cấn trừ. Chưa đo mức lệch.
- **Module đọc `cases_garage`:** `cases-dashboard-garage` (cộng các cột tiền), `debts-garage` (đoạn em xem: `branch_id`), `debts-flow-garage` (đọc entity). Task 0.2.1 rà lại đầy đủ trước khi đổi số.
- **Đã thấy dữ liệu bất thường (staging):** `GN-PDV2611-0019` (mọi khoản bằng 0, riêng `TienCoThue` 540.000); 14 phiếu chi vượt chi phí, tổng vượt 69.477.760.

## 🔎 Tiền lệ trên Plane
Tìm "KGara V2 độc lập" không có kết quả. Tìm "đồng bộ KGara v2" chỉ ra KINDU-2318 của chính module này. Đề xuất: tiếp tục module hiện tại, tạo thêm task. Không có cycle `current`.

## 📝 Spec
**Trong phạm vi:** như bản đầu (tab Phiếu dịch vụ, drawer, sửa phân loại/cờ/ghi chú/thuộc tính, đồng bộ, xuất Excel, mobile), cộng thêm: quy tắc tính riêng của V2, cảnh báo dữ liệu, "chi dư"/"thu dư", một cửa đọc dữ liệu V1.
**Ngoài phạm vi:** thêm/sửa/xóa cấn trừ, gắn hóa đơn, thanh toán theo dòng, sửa liên kết sơ đồ, đổi URL chính (đợt 2); V2 tự đồng bộ KGara và bảng cấn trừ V2 (Lộ trình). Không chạy gì trên production.

**Tiêu chí chấp nhận** (AC-1, 2, 4, 6, 7, 9 giữ nguyên)
- **AC-1:** `/garage-cases-v2?tab=cases` mở bảng V2; `tab=overview` giữ dashboard; `/garage-cases` không đổi; chỉ admin thấy.
- **AC-2:** đủ chức năng theo bảng parity (parity chỉ để không sót chức năng).
- **AC-3 (đổi):** số của V2 đúng theo `money-rules.md` đã duyệt: script bất biến báo `MISMATCH 0`. Mỗi chỗ lệch V1 được phân loại; số chỗ không giải thích được = 0.
- **AC-4:** lọc, sắp xếp, tổng khớp số đang hiển thị; tổng "toàn bộ" = tổng các dòng đúng bộ lọc (phương án A, đã xong).
- **AC-5 (đổi):** drawer đủ khối như parity, số theo quy tắc V2.
- **AC-6:** sửa ở V2 thì V2, V1 và sổ nợ khớp; không sinh override; có audit log.
- **AC-7:** tab cases và drawer V2 không gọi `/api/v1/*`.
- **AC-8 (đổi):** đồng bộ và xuất Excel chạy qua API V2 có RBAC; Excel viết trong V2, số bằng số trên bảng.
- **AC-9:** file mới trong `src/v2` không import V1, đúng giới hạn dòng, i18n VI/EN, không `blue-*`, dùng được trên mobile.
- **AC-10 (mới):** mỗi khoản tiền có định nghĩa, nguồn, công thức, mã cảnh báo được anh duyệt và có test. Quy tắc không đọc cột V1 đã tính sẵn, trừ ngoại lệ anh duyệt ghi trong `money-rules.md`.
- **AC-11 (mới):** trong `cases-garage`, code chạm `kgara_*` chỉ nằm ở `legacy-source/` và danh sách phần nạp dữ liệu (projector, mapper `kgara-*`); có test chặn.
- **AC-12 (mới):** phiếu mâu thuẫn dữ liệu, chi dư, thu dư nhìn thấy và lọc được.
- **AC-13 (mới):** cùng bộ lọc, tổng ở tab Tổng quan bằng tổng ở tab Phiếu dịch vụ cho các khoản có ở cả hai.

| AC | Task | Kiểm bằng |
| :--- | :--- | :--- |
| AC-1 | 3.2.3, 4.1.3 | vitest, E2E |
| AC-2 | 0.1.1✅, 3.2.1, 3.2.2, 3.2.4 | vitest, rà parity |
| AC-3 | 0.2.1, 2.0.3–2.0.7, 4.1.2 | script bất biến |
| AC-4 | 2.1.2✅, 2.0.8 | jest, kiểm staging chỉ đọc |
| AC-5 | 2.2.1–2.2.6, 3.3.1–3.3.5 | jest, vitest, E2E |
| AC-6 | 2.3.1–2.3.3, 3.4.1 | jest, smoke |
| AC-7 | 2.2.3, 3.1.1, 4.1.3 | grep, network trong E2E |
| AC-8 | 2.4.1–2.4.3, 3.2.4, 3.4.2 | jest, smoke |
| AC-9 | 3.1.2, 4.1.1 | audit, tsc, eslint |
| AC-10 | 0.2.1, 0.2.2, 2.0.3, 2.0.4 | anh duyệt, jest |
| AC-11 | 2.0.1, 2.0.2 | jest boundary spec |
| AC-12 | 1.2.1, 2.0.4, 2.0.8, 3.2.5 | jest, vitest, E2E |
| AC-13 | 2.0.9, 4.1.2 | jest, script bất biến |

## ❓ Giả định (anh sửa nếu sai)
- [ ] Phiếu nhập tay và phiếu đồng bộ dùng **chung một định nghĩa** cho doanh thu, chi phí, lãi. Hiện phiếu nhập tay tính theo dòng (`computeCaseTotals`), phiếu đồng bộ lấy theo bảng lãi gộp.
- [ ] Cảnh báo chỉ để xem và lọc, không chặn thao tác, không tự sửa dữ liệu nguồn.
- [ ] Chi dư, thu dư không có dòng tổng (util giới hạn 10 khóa, đã dùng đủ).
- [ ] Field anh đã sửa đè ở V2 vẫn được giữ, quy tắc mới không ghi đè.

## 🏛️ Thiết kế
```mermaid
graph TD
  KG[(KGara)] -->|đồng bộ, còn là code V1| K[(kgara_*)]
  K --> LS[cases-garage/legacy-source: một cửa đọc]
  LS --> R[rules/: hàm thuần của V2]
  R --> P[projector + backfill]
  P --> C[(cases_garage: số + data_warnings)]
  C --> L[tab Phiếu dịch vụ + drawer]
  C --> D[tab Tổng quan]
  L -->|ghi field ERP| C
  L -->|mirror một chiều, tạm| K
```
- **Quy tắc:** hàm thuần trong `cases-garage/rules/`, đầu vào là khóa KGara trong payload, dòng hạng mục và cấn trừ; đầu ra là số và mã cảnh báo. Không nhận cột V1 đã tính sẵn.
- **Một cửa:** SQL và repository chạm `kgara_*` chuyển vào `legacy-source/`. Sau này đổi nguồn chỉ thay ở đây. Boundary spec quét file; ngoại lệ liệt kê tường minh.
- **DB:** thêm `cases_garage.data_warnings jsonb NOT NULL DEFAULT '[]'` (có `down()`). Chi dư và thu dư là số dẫn xuất, không thêm cột. Nếu quy tắc duyệt cần cột khác thì em quay lại xin duyệt.
- **Mirror V2 → V1:** giữ cho phân loại, 2 cờ, ghi chú, vì V1 và các module còn đọc `kgara_cases`. Đi một chiều, nằm trong `legacy-source/`, gỡ sau.
- **Còn phụ thuộc sau đợt này:** đồng bộ KGara (code V1); `common/services/document-traceability.service.ts` (service chung, 1.532 dòng, không viết lại); luật công nợ OJ (bọc qua `legacy-source/`).
- **Bảo mật, đồng thời:** `@RequirePermissions` cho route mới; ghi config có `pessimistic_write` và `erp_audit_logs`; SQL tham số hóa, tên cột theo whitelist.
- **Rollback:** URL chính giữ V1. Backfill đổi số tiền: trước `--apply` có `pg_dump -Fc` và file JSON giá trị cũ của các cột bị đổi để khôi phục. Revert code thì chạy lại backfill cũ.

## 📋 Task
Runner: Main Agent. `J` = `bunx jest <spec>`, `V` = `bunx vitest run <test>`, `TSC` = `bunx tsc --noEmit`. Mỗi task 1–2 file nguồn kèm spec; task chuyển chỗ code ghi rõ phạm vi. Đường dẫn API tính từ `erp-api/src/v2/modules/cases-garage/`. Mã KINDU của task cũ giữ nguyên.

### Đã xong
0.1.1 parity · 1.1.1, 1.1.2, 1.1.4, 1.1.3 (migration và backfill đã chạy trên staging) · 2.1.1, 2.1.2 (jest 69 suite / 335 test). Quy tắc tiền trong phần này sẽ được thay ở 2.0.x.

### Phase 0.2: Quy tắc tính (chỉ đọc)
- [x] **0.2.1** `KINDU-2355` (P0) `erp-api/scripts/analyze-cases-garage-money.ts` `[NEW]`. Kết nối ép chỉ đọc, in `current_database()`. Với 768 phiếu và các dòng: so cột đang lưu, khóa KGara ở đầu phiếu, tổng dòng, cấn trừ, bảng lãi gộp. Rà thêm: mọi nơi ghi cấn trừ có gọi projector không; module nào đọc cột tiền của `cases_garage`; mức lệch hai tab. DoD: bảng số phiếu theo từng kiểu mâu thuẫn, kèm mã mẫu. Kiểm: chạy script, TSC.
- [x] **0.2.2** `KINDU-2356` (P0) `.agents/plans/cases-garage-v2-tab-cases/money-rules.md` `[NEW]`. Cho từng khoản: tổng phải thu, VAT, cờ hóa đơn thuế, phải thu KH, phải thu BH, đã thu, còn thu, thu dư, chi phí, đã chi, còn trả, chi dư, doanh thu, lãi, biên lãi, tuổi nợ, tiền và giá vốn dòng. Mỗi khoản: định nghĩa, nguồn, công thức, mã cảnh báo, khác biệt phiếu nhập tay, số phiếu đổi so với V2 hiện tại và so với V1. Gồm đề xuất cho AC-13. **⛔ Dừng: anh duyệt quy tắc rồi mới code.**

### Phase 1.2: Database
- [x] **1.2.1** `KINDU-2357` (P0) Migration `data_warnings` `[NEW]` và `entities/case-garage.entity.ts` `[MODIFY]`. Kiểm: J migration, TSC. **⛔ Dừng xin duyệt chạy trên staging**, chạy ngay sau khi viết để API dev không lỗi thiếu cột.

### Phase 2.0: Lõi độc lập (API)
- [x] **2.0.1** `KINDU-2358` (P0) `legacy-source/legacy-case.sql.ts` `[NEW]` + `legacy-source/legacy-boundary.spec.ts` `[NEW]`: chuyển SQL thô `kgara_*` khỏi `case-query.money.ts`, `case-query.special.ts`. DoD: spec chặn file mới ngoài danh sách cho phép. Kiểm: J.
- [x] **2.0.2** `KINDU-2359` (P0) `legacy-source/legacy-case.reader.ts` `[NEW]`: chuyển phần đọc cấn trừ, hóa đơn liên kết, lãi gộp, chi nhánh KGara, luật OJ từ `case-list-enrichment`, `gross-profit-report`, `case-services-query`. Chỉ đổi chỗ, hành vi giữ nguyên; thu hẹp danh sách cho phép. Kiểm: J.
- [x] **2.0.3** `KINDU-2360` (P0) `rules/case-money.rules.ts` `[NEW]` + spec theo quy tắc đã duyệt; test gồm ca 540.000, chi dư, thu dư, bảo hiểm, thiếu payload. Kiểm: J.
- [x] **2.0.4** `KINDU-2361` (P0) `rules/case-warnings.rules.ts` `[NEW]` + spec: mã cảnh báo (và quy tắc dòng nếu 0.2.2 yêu cầu). Kiểm: J.
- [x] **2.0.5** `KINDU-2362` (P0) `services/case-projector.service.ts`, `helpers/kgara-case.field-map.ts` `[MODIFY]`: ghi số từ `rules/`, bỏ chép cột tiền V1 (chuyển sang danh sách bỏ qua kèm lý do), thay `kgara-case-money.ts`. Kiểm: J projector, field map.
- [x] **2.0.6** `KINDU-2363` (P0) `helpers/kgara-case-quote.mapper.ts` `[MODIFY]`: VAT và phải thu KH/BH lấy từ `rules/`. Kiểm: J.
- [x] **2.0.7** `KINDU-2364` (P0) `scripts/backfill-cases-garage-quote-fields.ts`, `helpers/case-quote-backfill.plan.ts` `[MODIFY]`: tính lại tiền và cảnh báo, giữ override; dry-run in số phiếu đổi và tổng trước/sau từng cột; ghi file giá trị cũ trước khi ghi. Gồm cả `hasVatInvoice` còn nợ. Kiểm: J, dry-run. **⛔ Dừng xin duyệt `--apply` kèm báo cáo dry-run.**
- [x] **2.0.10** `KINDU-2368` (P0, mới) `helpers/kgara-field-map.engine.ts` + spec: `vnLocalDateTimeToInstant` cho kết quả đúng dù tiến trình chạy TZ nào, khi `main.ts` đọc `timestamp` theo UTC. Sau sửa: chiếu lại 3 phiếu đã bị lệch +7 giờ (ghi staging, xin duyệt). Kiểm: J với TZ=UTC và TZ=Asia/Ho_Chi_Minh.
- [x] **2.0.11** `KINDU-2369` (P0, mới) Đồng bộ lại chi tiết phiếu còn hiệu lực có đầu phiếu lệch hoặc chưa có chi tiết trên staging. Đã chạy 11 phiếu; bỏ qua 15 phiếu KGara đã xóa.
- [x] **2.0.12** `KINDU-2370` (P0, mới) `helpers/legacy-opening-receipt.plan.ts` + spec, `scripts/create-legacy-kgara-opening-receipts.ts`: cấn trừ một lần cho phiếu cũ. Đã ghi staging: 77 phiếu, 83 dòng, 513.700.433.
- [x] **2.0.8** `KINDU-2365` (P1) DTO, mapper list, `case-query.*`: `overCollectedAmount`, `overPaidAmount`, `dataWarnings`; lọc và sắp theo chúng. Kiểm: J.
- [x] **2.0.9** `KINDU-2366` (P0) `cases-dashboard-garage` query KPI `[MODIFY]`: dùng cùng định nghĩa đã thu và còn thu với danh sách, theo đề xuất được duyệt ở 0.2.2. Kiểm: J module dashboard.
- [x] **2.0.13** `KINDU-2377` (P1, mới) `helpers/case-totals.helper.ts` + spec: phiếu nhập tay chỉ ghi nhận doanh thu, chi phí, lãi khi hoàn thành (`recognizeResult`, mục 2.7 của `money-rules.md`); làm cùng 2.3.x. Gồm cả còn thu theo phương án A. Kiểm: J.

### Phase 2: API còn lại
- [x] **2.1.3** `KINDU-2416` (P1, phát sinh ở 3.2.1, anh duyệt) Lọc `(Trống)` ở cột khách không khớp dòng nào: biểu thức `customer` trong `case-query.columns.ts` luôn có ít nhất một dấu cách, còn điều kiện trống so với `''`. Sửa bằng TRIM, thêm test. Kiểm: J. PASS: jest cases-garage 84 suite / 541 test, TSC, eslint. DB `erp_greenway_staging` (chỉ đọc, 768 phiếu): hiện 0 phiếu trống khách; SELECT giá trị NULL: cũ không khớp trống, mới khớp.
- [x] **2.2.1** `KINDU-2312` (P1) Tóm tắt tài chính và cấn trừ: **V2 tự tính** bằng `rules/`, đọc qua `legacy-source/`, không gọi controller/service V1. Kiểm: J.
- [x] **2.2.2** `KINDU-2313` Hóa đơn liên kết (đọc qua `legacy-source/`) và sơ đồ chứng từ (service chung); controller `cases-garage-financials`. Kiểm: J.
- [x] **2.2.3** `KINDU-2314` `config-options` riêng của garage (anh chốt: mỗi module tách riêng, không gộp config chung); detail trả `customAttributes`. Kiểm: J.
- [x] **2.2.4** `KINDU-2341` Lãi gộp và cơ cấu chi phí theo phiếu, công thức V2. Kiểm: J.
- [x] **2.2.5** `KINDU-2342` Tuổi nợ theo định nghĩa ở 0.2.2. Kiểm: J.
- [x] **2.0.14** `KINDU-2392` Còn thu chỉ tính cho phiếu hoàn thành (anh chọn phương án A, 2026-11-29). Kiểm: J, API local.
- [x] **2.2.7** `KINDU-2391` (phát sinh từ 2.2.5) API phiếu cùng khách và thẻ tổng cho tab Khách hàng. Phạm vi "còn thu": phương án A. Kiểm: J.
- [x] **2.2.8** `KINDU-2412` (phát sinh từ 2.2.7) Công nợ V2: khách = (tài khoản KGara, mã khách); money-rules 2.10. Kiểm: J.
- [x] **2.2.9** `KINDU-2413` (phát sinh từ 2.2.8) Phải trả công nợ V2 dùng chi phí V2: code, script chạy thử. Kiểm: J, dry-run.
- [x] **2.2.10** (phát sinh từ 2.2.9) Ghi sổ nợ phải trả trên staging. Đóng 2026-12-01 ở đợt 2 (KINDU-2616): đã ghi qua bước `ledger` của hoa hồng (4.2.3); dry-run lại cho 0 vụ đổi.
- [x] **2.2.6** `KINDU-2343` Detail trả `quoteDetail`, 3 cột tiền, field dòng, cảnh báo. Kiểm: J.
- [x] **2.3.1** `KINDU-2315` (P0) Helper thuần cho field ERP: bỏ override, cập nhật snapshot. Kiểm: J.
- [x] **2.3.2** `KINDU-2316` (P0) Service ghi config: transaction, mirror một chiều trong `legacy-source/`, luật OJ, thuộc tính, audit, sổ nợ sau commit. Kiểm: J gồm rollback.
- [x] **2.3.3** `KINDU-2317` (P0) `PATCH :id/config`, nối `PATCH :id`. Kiểm: J controller, RBAC.
- [x] **2.3.4** `KINDU-2405` (mới, P0) Phiếu đồng bộ: V2 đổi trạng thái hoặc khôi phục thì tính lại tiền và cảnh báo trong cùng transaction, cùng hàm với projector. Kiểm: J, chạy service thật trên staging trong transaction luôn rollback.
- [x] **2.3.5** `KINDU-2415` (mới) `PATCH :id` ghi audit có `entityType` `GARAGE_CASE`. Kiểm: J.
- [x] **2.4.1** `KINDU-2318` 3 route sync. **Tạm gọi bộ đồng bộ V1** qua port đặt sau `legacy-source/`. Kiểm: J.
- [x] **2.4.2** `KINDU-2319` Xuất Excel **viết trong V2**, dùng truy vấn danh sách V2; chỉ dùng lại tiện ích Excel chung. Kiểm: J.
- [x] **2.4.3** `KINDU-2320` Controller xuất (tạo job, lịch sử, tải). Kiểm: J.

### Phase 3: Web
- [x] **3.1.1** `KINDU-2321` Type và API client (gồm cảnh báo, chi dư, thu dư). TSC, V.
- [x] **3.1.2** `KINDU-2322` Đưa type dòng và badge trạng thái vào `core/cases-garage`. grep.
- [x] **3.2.1** `KINDU-2323` Cấu hình cột chung, xe, ngày. V. PASS: cột trong `core/cases-garage/components/garage-cases-table` (thông tin, xe, chi nhánh, ngày tạo/cập nhật), khóa cột = khóa API; vitest 685 file / 3404 test, TSC, eslint core, build-storybook.
  - Chuyển sang 3.2.2: ẩn/hiện mặc định theo view (`V2Column` không có cờ ẩn mặc định); mở tab Tài chính từ ô tiền; thứ tự ghép cột tài chính.
  - Chưa xem trên trình duyệt (chờ 3.2.3 có trang, kiểm ở 4.1.3).
- [x] **3.2.2** `KINDU-2324` Cột tài chính, dòng tổng, view mặc định và tùy chỉnh. V. PASS: 11 cột tiền, dòng tổng 9 khóa, 3 chế độ xem (`buildGarageCaseColumns`, `useGarageCaseTableViews`); vitest 688 file / 3438 test, TSC, eslint, build-storybook; jest cases-garage 84 suite / 542 test.
  - API: thêm bí danh `costProgress` (lọc, sắp, tổng); khóa tổng `paidOutAmount` bỏ khỏi danh sách (giới hạn 10 khóa, không nơi nào dùng), cột vẫn lọc và sắp được.
  - Shared: `V2ViewModeItem.columns`, bảng tự áp cột khi chọn view hệ thống (đã sửa `references/v2-table.md`; sync-agents và AFFiNE ở 4.2.2).
  - Khác V1: ô tiền chưa có số hiện "—"; phần trăm tiến độ làm tròn xuống. Mở tab Tài chính từ nút liên kết ở ô thuế (số chứng từ mở drawer; "đối soát" ở thao tác dòng 3.2.4).
  - Còn lại: nút "Khôi phục cột" của bảng đưa về hiện tất cả cột (hành vi chung), không về cột của view; chọn lại view để về.
- [x] **3.2.3** `KINDU-2325` Trang list, tab `overview|cases`, query trên URL, `?open=`. V. PASS: vitest 692 file / 3448 test, TSC, eslint phần sửa.
  - `GarageCasesPage` (module) thay trang dashboard ở route `garage-cases-v2`; tab `overview` (dashboard, bỏ tiêu đề riêng) và `cases`. `shared/utils/pageUrl.ts`: tab mặc định `overview`, `dashboard` cũ về `overview`.
  - Query bảng trên URL tiền tố `cases.`; `?open=<id>` (+`openTab=financials`) qua `useGarageCaseOpenParam`. Chưa có drawer (3.3.1) nên bấm số chứng từ mới chỉ đổi URL.
  - Đã nối sửa phân loại và 2 cờ ngay trên dòng (`useCaseConfigMutation`, quyền `garage:update`).
  - Cỡ trang theo chuẩn bảng V2: 20, màn cao thì 50 (V1 luôn 20). Đặt cứng 20 thì chọn 50 sẽ mất khi tải lại vì URL bỏ giá trị bằng mặc định của khung.
  - Chưa có chọn chi nhánh: trang hiện mọi chi nhánh (cột Chi nhánh lọc được). Cột `exclusionRules` vẫn có menu sắp xếp nhưng API bỏ qua (khung không tắt sắp xếp từng cột).
  - Chưa xem trên trình duyệt (4.1.3).
- [x] **3.2.4** `KINDU-2326` Nhóm trạng thái, thanh công cụ, thao tác dòng, hướng dẫn quy trình. V. PASS: vitest 695 file / 3459 test, TSC, eslint phần sửa, build-storybook.
  - Nhóm trạng thái dùng `filterGroup` của toolbar, lưu `?cases.status=`, đổi nhóm về trang 1; đang lọc cột Trạng thái thì bỏ qua nhóm (như V1).
  - Thao tác dòng (core, `buildGarageCaseRowActions`): đủ 5 mục; Chỉnh sửa và Phân loại thêm `openMode=edit`, khóa khi thiếu quyền `garage:update`; Đối soát mở `openTab=financials` (chỉ xem, đợt 1).
  - Nút "Sơ đồ quy trình" trên tiêu đề trang; drawer của `garage-workflow` ghép ở `App.tsx` vì module không import module. Chữ trong drawer theo ngôn ngữ V1 (i18next) như hiện có.
  - Nút Đồng bộ và Xuất Excel gắn cùng drawer ở **3.4.2** (chưa có nút).
- [x] **3.2.6** `KINDU-2417` (phát sinh) Bảng V2: chọn view tự tạo có bộ lọc khác làm trang dựng lại bảng thì mất view đang chọn và cột. Sửa: `filterGroup.onChange` từ view được gọi trong effect sau khi đã lưu (`useV2DeferredFilterChange`). Test tái hiện `V2StandardTable.views.remount.test.tsx`.
- [x] **3.2.5** `KINDU-2367` (mới) Badge cảnh báo kèm giải thích, hiển thị chi dư/thu dư, bộ lọc "có cảnh báo". i18n VI/EN. V. PASS: vitest 696 file / 3466 test, TSC, eslint phần sửa, build-storybook.
  - Cột "Cảnh báo" (sau Trạng thái, hiện ở cả ba chế độ xem): nút số cảnh báo mở popover nhãn và giải thích 8 mã (`GarageCaseWarningList`, dùng lại ở drawer 3.3.5), dưới là thu dư, chi dư. Lọc: Có / Không có cảnh báo dữ liệu / từng mã.
  - Cột "Thu dư", "Chi dư" (lọc số, sắp xếp; ẩn ở Tổng quan, hiện ở Đối soát và Tất cả cột; không có dòng tổng).
  - "Có cảnh báo dữ liệu" không gồm thu dư, chi dư (API). Cột Cảnh báo có menu sắp xếp nhưng API bỏ qua (như cột Quy tắc loại trừ).
  - Chưa xem trên trình duyệt (4.1.3).
- [x] **3.3.1** `KINDU-2327` Vỏ drawer và hook dữ liệu. V.
  - Vỏ ở core (`components/garage-case-drawer`, nhận nội dung qua slot); container `modules/cases-garage/drawers/GarageCaseDetailDrawer`, gắn ở `GarageCasesPage` theo `?open=`. Hook nạp dữ liệu: `api/queries/useCaseDetailQueries.ts`, khóa nằm dưới `casesKeys.all`.
  - Nội dung 5 khối và cột phải còn là chỗ trống, thay ở 3.3.2–3.3.5. Badge Lịch sử gắn ở 3.3.4. `openMode=edit` chưa có tác dụng (3.4.1). Chân drawer đồng bộ ở 3.4.2.
  - Kiểm (2026-11-30): vitest core và module cases-garage 67 file / 317 test (sau đó bỏ 2 khai báo thừa trong spec drawer, chạy lại spec đó 3/3), TSC, eslint, prettier, build-storybook đạt. Chưa xem trên trình duyệt (4.1.3).
- [x] **3.3.2** `KINDU-2328` Tab Chi tiết: báo giá, hạng mục, xem trước chứng từ (tách task con theo parity). V.
  - Anh chốt (2026-11-30): đầu phiếu lấy từ Hồ sơ công ty; bỏ dòng "Lãi gộp PT" và biên lãi của bảng phụ tùng; bỏ khối "Giá vốn & gia công ngoài", chi phí chỉ xem ở khối cơ cấu theo sổ.
  - Đo (`erp_greenway_staging`, chỉ đọc): 5400 dòng thô không có dữ liệu kỹ thuật viên và GCN, không dòng nào bật `CoBaoHiemChiTiet`; bỏ 2 cột đầu, cột "BH duyệt" chỉ hiện khi có dòng bảo hiểm. `TienChuaThue = TongTienHang + TienChietKhau` ở 63/63 phiếu có chiết khấu, bằng nhau ở 704 phiếu không chiết khấu (1 phiếu lệch): hiện thẳng 3 số, không suy đoán như V1. 138/344 phiếu hoàn thành có phụ tùng thiếu giá vốn dòng.
  - [x] **3.3.2.1** `KINDU-2420` Đầu phiếu từ Hồ sơ công ty, khối khách và xe, chữ ký. V.
    - Core `components/garage-case-quote`; đầu công ty ghép ở tầng app (`v2/app/composition/GarageQuoteCompanyLetterhead.tsx`). Logo dùng đúng URL lưu trong Hồ sơ công ty (`/api/v1/files/:id` nếu tải lên qua màn đó): ngoại lệ của AC-7, cần nhớ khi kiểm network ở 4.1.3.
    - Khác V1: ô trống hiện "—" (V1 ghi "0 km", và lấy km lần trước thay km hiện tại); km lần trước thành dòng riêng; thêm mã khách kèm tài khoản KGara. Kiểm: vitest 68 file / 320 test, TSC, eslint, build-storybook.
  - [x] **3.3.2.2** `KINDU-2421` Bảng phụ tùng và dịch vụ. V.
    - `garage-quote-lines-table`, ghép trong `GarageQuoteDocument`. Dùng `V2DrawerLinesTable` (mobile cuộn ngang). Chia nhóm theo `productTypeCode` (staging 5401 dòng còn hiệu lực: không dòng nào thiếu mã, không dòng `PT` nào nằm trong nhóm nhân công/dịch vụ; không dòng nào có giá vốn đơn vị mà thiếu tổng vốn).
    - Khác V1: không có cột GCN và kỹ thuật viên; không có dòng lãi gộp, biên lãi; "BH duyệt" không lấy thành tiền thay khi chưa có số duyệt; thành tiền và tổng vốn không tự tính lại khi thiếu.
  - [x] **3.3.2.3** `KINDU-2422` Cơ cấu chi phí và tổng kết. V.
    - `garage-quote-cost-structure` (số từ `GET :id/gross-profit`) và `garage-quote-summary` (3 khối). Không có khối giá vốn, lãi dự kiến, lãi có thuế.
    - Kiểm cuối 3.3.2 (2026-11-30): full vitest web 703 file / 3496 test, TSC, eslint (cases-garage), prettier, build-storybook đạt. Chưa xem trên trình duyệt (4.1.3); xem trước là chỉ xem, V1 cũng không có nút in.
- [x] **3.3.3** `KINDU-2329` Tài chính và Chứng từ liên kết, chỉ xem. V.
  - Anh chốt 2026-11-30: xem chứng từ bằng **bảng tóm tắt từ API v2** (không mở drawer V1, không gọi `/api/v1`). Chứng từ gốc và PDF để đợt 2.
  - [x] **3.3.3.1** KINDU-2423 Bảng Phải thu và Phải trả cấn trừ, chỉ xem (core). V. `components/garage-case-financials/`; số lấy nguyên từ `financial-summary`; hóa đơn là dòng "Tham chiếu", không cộng vào đã thu, đã chi; nhãn "BH trả" theo `payerType` đã ghi.
  - [x] **3.3.3.2** KINDU-2424 Hộp xem tóm tắt chứng từ (core). V. Nút sơ đồ chỉ lấy bản ghi của phiếu khi khớp đúng một dòng, còn lại hiện số của nút; nút không có quyền thì không mở.
  - [x] **3.3.3.3** KINDU-2425 Ghép tab Tài chính và Chứng từ liên kết vào drawer (module). V. Chỉ tải tóm tắt tài chính và sơ đồ khi mở tab. Vitest toàn bộ 708 file / 3516 test, TSC, eslint, prettier, build-storybook đạt. Chưa xem trên trình duyệt (4.1.3). Cột phải của tab Tài chính để 3.3.5.
- [x] **3.3.4** `KINDU-2330` Tab Khách hàng, Lịch sử. V.
  - [x] **3.3.4.1** KINDU-2426 Thẻ công nợ khách và cột bảng phiếu cùng khách (core). V. Mã khách kèm nhãn tài khoản; nhóm tuổi nợ chỉ ghi khoảng ngày; cột Tuổi nợ không lọc, sắp xếp (API chưa có khóa); phiếu bị loại gắn nhãn, không có nút bật tắt.
  - [x] **3.3.4.2** KINDU-2427 Dòng thời gian lịch sử phiếu (core). V. `updatedAt` ghi "Cập nhật gần nhất trên ERP" (V1 gọi sai là "Đồng bộ KGara"); không hiện tên người tiếp nhận.
  - [x] **3.3.4.3** KINDU-2428 Ghép tab Khách hàng và Lịch sử vào drawer (module). V. Gợi ý lọc cột chỉ lấy trong phiếu của khách. Sửa lỗi shared: bảng trong `overlays` của `V2ModulePage` bị đẩy thanh công cụ lên header trang (có test). Thêm `applyV2ColumnSummaries`, `getV2SummaryKeys`. Vitest toàn bộ 714 file / 3537 test, TSC, eslint, prettier, build-storybook đạt. Chưa xem trên trình duyệt (4.1.3).
- [x] **3.3.5** `KINDU-2331` Cột phải, gồm danh sách cảnh báo của phiếu. V.
  - [x] **3.3.5.1** KINDU-2438 Cảnh báo, thông tin chung, ghi chú ERP (core). V.
  - [x] **3.3.5.2** KINDU-2439 Phân loại, cờ loại trừ, thuộc tính tùy chỉnh, chỉ xem (core). V.
  - [x] **3.3.5.3** KINDU-2440 Hiệu quả kinh doanh (core). V.
  - [x] **3.3.5.4** KINDU-2441 Ghép cột phải vào drawer (module). V. Chế độ Tài chính bỏ khối thuộc tính; chế độ Chứng từ liên kết không có cột phải. Vitest toàn bộ 718 file / 3550 test, TSC, eslint, prettier, build-storybook đạt. Chưa xem trên trình duyệt (4.1.3).
- [x] **3.4.1** `KINDU-2332` Chế độ sửa, xác nhận khi đóng còn thay đổi. V.
  - [x] **3.4.1.1** KINDU-2442 Bản nháp cấu hình: chỉ gửi trường đã đổi, khóa OJ, lựa chọn theo cha (core). V.
  - [x] **3.4.1.2** KINDU-2443 Form sửa cấu hình ở cột phải (core). V.
  - [x] **3.4.1.3** KINDU-2444 Vỏ drawer ở chế độ sửa: nút sửa, Lưu và Hủy, xác nhận khi đóng (core). V.
  - [x] **3.4.1.4** KINDU-2445 Ghép: lưu, `openMode=edit`, xác nhận khi chuyển phiếu (module). V.
  - Chỉ sửa cấu hình ERP (phân loại, 2 cờ loại trừ, ghi chú, thuộc tính tùy chỉnh); cấn trừ, hóa đơn thuộc đợt 2.
  - Body `PATCH :id/config` chỉ gồm trường đã đổi so với lúc bắt đầu sửa (V1 gửi cả bộ). Chỉ hỏi xác nhận khi còn thay đổi (V1 hỏi cả khi chưa đổi gì). Nút Hủy bỏ bản nháp ngay.
  - Còn hở: nút Back của trình duyệt, tải lại trang hoặc chuyển màn khác không hỏi xác nhận, bản nháp mất.
  - Kiểm (2026-11-30): vitest toàn bộ đạt (722 file / 3576 test, sau đó thêm 1 file 2 test chạy riêng đạt), TSC, eslint, prettier, build-storybook đạt. Test chỉ dùng API giả, chưa lưu dữ liệu thật; chưa xem trên trình duyệt (4.1.3).
- [x] **3.4.2** `KINDU-2333` Đồng bộ và drawer xuất Excel. V.
  - [x] **3.4.2.1** KINDU-2446 API: trạng thái đồng bộ trả tên chi nhánh KGara (V2 chưa có nguồn tên). J. `GET sync/status` và `POST sync` thêm `branches[]` (khớp mã chi nhánh và tài khoản); lỗi đọc tên không làm hỏng lệnh đồng bộ.
  - [x] **3.4.2.2** KINDU-2447 Đồng bộ một phiếu ở chân drawer. V. Nút thẳng (V1 là dropdown một mục); quyền `create` như API; phiếu nhập tay khóa kèm lý do.
  - [x] **3.4.2.3** KINDU-2448 Nút Đồng bộ và drawer đồng bộ sổ báo giá. V. `scope=cases`, mặc định 6 tháng gần nhất, bắt buộc đủ hai ngày (V1 cho một ngày); hỏi trạng thái mỗi 2 giây.
  - [x] **3.4.2.4** KINDU-2449 Drawer xuất Excel bảng kê phiếu dịch vụ. V. 46 khóa cột khớp API (37 mặc định); theo kỳ hoặc theo bộ lọc bảng; lịch sử hỏi lại mỗi 5 giây (không dùng SSE), file vừa tạo tự tải một lần; không có ô chi nhánh vì trang không chọn chi nhánh. **Chỉ có bảng kê**: báo cáo kỳ của tab Tổng quan trong drawer V1 chưa có ở V2.
- [x] **3.4.3** `KINDU-2450` Sửa lỗi audit trước khi commit 3.3.x và 3.4.x. V.
  - [x] **3.4.3.1** KINDU-2451 Bỏ opacity trên token `warn-fg`.
  - [x] **3.4.3.2** KINDU-2452 Stories cho 5 component core.
  - [x] **3.4.3.3** KINDU-2453 Stories cho 3 component trình bày của module. Kết quả: vitest 728 file / 3601 test đạt, TSC, eslint, prettier, build-storybook đạt; stories chưa xem bằng mắt. Còn 2 chỗ opacity trên token ở file ngoài diff (`GarageVehicleOverrideNotice.tsx`, `GarageCasesTable.progress-columns.tsx`), chưa sửa.

### Phase 4: QC và tri thức
- [x] **4.0.1** `KINDU-2418` Dọn nợ từ audit trước commit: thay thẻ trần bằng `V2Text` và màu cố định bằng token ở 5 file Kanban, `GarageCasePayerCell`, `GarageCaseVehicleCell`. Giữ nguyên bố cục. DoD: grep thẻ trần và màu cố định trong 7 file không còn kết quả; file < 180 dòng. Kiểm: grep, vitest `src/v2/core/cases-garage`, TSC, eslint, build-storybook. PASS: vitest core 37 file / 183 test, TSC, eslint, build-storybook. Còn lại: `GarageVehicleCasesTable` vẫn tự dựng `<table>`.
- [x] **4.0.2** `KINDU-2419` Trang dashboard garage đứng riêng dùng `V2PageLayout`; khi nhúng vào tab thì không có header. DoD: không còn `h1` tự dựng. Kiểm: vitest trang dashboard và trang garage cases, TSC, eslint. PASS: vitest module 27 file / 121 test, cả web 696 file / 3468 test, TSC, eslint.
- [x] **4.1.1** `KINDU-2334` `type:check` hai repo, eslint, audit Phần A và B. PASS: `type:check` và `lint:check` toàn repo cả hai; API prettier, scanner `--strict` (cases-garage không có cảnh báo), mọi route có quyền, mọi service có spec, jest 123 suite / 709 test; web ranh giới tầng, không import V1, không `blue-`, vitest 102 file / 489 test. Còn lại (chưa sửa): màu palette thô có cặp `dark:` ở badge trạng thái, badge biên lãi, Kanban; 2 file trên 180 dòng (`garageCaseTraceability.graph.ts` 220, `useGarageWorkshopProgress.ts` 192); `audit-react-v2.sh` toàn repo FAIL do file V1 cũ và dừng trước bước ranh giới (đã kiểm tay).
  - [x] **4.1.1.1** `KINDU-2454` Bỏ opacity trên token ở bảng và Kanban, bỏ 2 thẻ trần ở badge công đoạn. PASS: TSC, eslint, vitest như trên; chưa xem trên trình duyệt.
- [x] **4.1.2** `KINDU-2335` (đổi) Script bất biến chỉ đọc: cột lưu = kết quả `rules/`; tổng = tổng dòng; hai tab bằng nhau. Báo cáo lệch V1 phân loại theo nguyên nhân. Chạy `reconcile-garage-debts-ledger.ts` **trước** backfill (mốc) và **sau**. DoD: `MISMATCH 0`, chỗ không giải thích được 0, chênh lệch sổ nợ so mốc được giải thích. PASS (2026-11-30, `erp_greenway_staging`, chỉ đọc): `erp-api/scripts/check-cases-garage-invariants.ts` ra `MISMATCH 0`, `UNEXPLAINED 0` (768 phiếu, 5.574 dòng; 5 bộ lọc; 13 tháng hai tab khớp). Khác màn hình V1 (735 phiếu): doanh thu và chi phí 61 phiếu do TK521, 3 phiếu (`GR-PDV2607-0001`, `GR-PDV2609-0011`, `GR-PDV2609-0073`) V1 lưu cột bằng 0 trong khi sổ lãi gộp có số (kéo theo lãi 3 phiếu); còn thu 145 phiếu chưa hoàn thành. Backfill chạy thử: 0 phiếu, 0 dòng, nên không ghi. Sổ nợ: phải thu khớp; 59 chỗ lệch phải trả nằm đúng trong 33 phiếu mà dry-run `resync-garage-payable-costs.ts` sẽ sửa (804.606.625 → 773.067.725, bằng số V2), tức là do 2.2.10 chưa ghi; hash sổ nợ không đổi.
- [x] **4.1.3** `KINDU-2336` Smoke API và E2E bằng `ai-test-*`, sửa rồi hoàn nguyên, desktop và mobile. Đồng bộ KGara thử một phiếu, báo trước.
  - Đã làm phần API và dữ liệu (2026-11-30, anh duyệt mức C; DB `erp_greenway_staging`, phiếu thử `GR-PDV2611-0029`, tài khoản `ai-test-admin`):
    - Đọc: 20/20 route V2 trả 200, không token trả 401.
    - Xuất Excel kỳ 2026-10 (job `4315559b`): hoàn tất, 7 sheet, 45 dòng, 6 tổng tiền khớp danh sách. Chưa mở bằng Microsoft Excel. BH + KH lệch tổng phải thu 9.446.000, chưa kiểm nguyên nhân.
    - Sửa ghi chú + bật `excludeFromReports` rồi hoàn nguyên: V2, V1 (`erp_notes`) và sổ nợ cùng đổi (2 dòng `VOID`, hoàn nguyên về `OPEN`), không sinh override. So backup chỉ còn khác `updated_at`, `version` 2 dòng nợ, mốc audit log.
    - Đồng bộ KGara 1 lần (201): số tiền, dòng hạng mục, sổ nợ không đổi; chỉ đổi `updated_at`, `data_as_of`, mốc audit log. Hash phiếu và dòng nợ khác không đổi.
    - Script bất biến chạy lại: `MISMATCH 0`, `UNEXPLAINED 0`.
    - Backup trước smoke: `erp-api/backups/20261130T015832-before-smoke-GR-PDV2611-0029-erp_greenway_staging.json`.
  - [x] **4.1.3.1** `KINDU-2455` Mở `/garage-cases-v2` cho `ai-test-admin@example.com` (anh yêu cầu 2026-11-30; đổi AC-1: ngoài admin có thêm tài khoản thử này). Chỉ route này, 5 route admin khác giữ nguyên; menu sidebar vẫn chỉ hiện cho admin. `src/App.tsx`. TSC, eslint, prettier đạt; trình duyệt mở được trang bằng tài khoản thử. Chưa commit.
  - Kết luận (2026-11-30): đạt sau khi sửa ở 4.1.3.2, 4.1.3.3, 4.1.3.6. Mục "Chưa làm"/"Chưa PASS" bên dưới là trạng thái lúc kiểm lần đầu. Còn lại: logo (thiếu object ở bucket local), chưa bấm Lưu/Xuất qua giao diện, chưa tải lại Excel sau khi sửa nhãn trạng thái, chưa mở Excel bằng Microsoft Excel.
  - Kiểm giao diện (2026-11-30, desktop 1680px và mobile 390px, chặn mọi lệnh ghi): danh sách, Tổng quan, 5 tab drawer, chế độ sửa (chỉ xem), drawer xuất Excel (chỉ xem) tải được, không API nào trả >=400, không tràn ngang. **Chưa PASS**, lỗi thấy được:
    1. Mobile, tab Tổng quan: thẻ KPI, phễu và bảng phân loại đè lên nhau, không đọc được.
    2. 7 phiếu `COMPLETED` có `status_name` rỗng: bảng hiện "Chưa xác định" (bị cắt), cột phải drawer hiện `—`, Excel đã tải hiện mã thô `COMPLETED` (thấy 1 ô).
    3. Logo đầu báo giá vỡ: API local trả 500 "Không thể tải file" (đọc R2 lỗi ở `files.service.ts`), chưa rõ do cấu hình local hay file mất; chưa kiểm trên bản deploy.
    4. Breadcrumb hiện slug thô `garage-cases-v2`.
    5. Mobile, nhìn trên ảnh, chưa xác minh thêm: thanh tab drawer lệch nền chọn ở tab Lịch sử; bảng cấn trừ bị cắt cột; form sửa nằm dưới báo giá (đã biết).
    - Cần anh chốt định nghĩa: Tổng quan "Tháng này 65 xe · 38 lệnh" (xe đếm mọi lệnh chưa hủy theo V1, lệnh chỉ đếm hoàn thành).
    - Chưa bấm Lưu và Xuất qua giao diện (đã kiểm qua API).
  - Sửa lỗi sau khi anh `OK` (2026-11-30, chưa commit):
    - [x] **4.1.3.2** `KINDU-2456` Tổng quan hết đè (`shrink-0`, mobile thêm `pb-24`). Trình duyệt 390x844 và 1366x600: không khối nào chồng; mobile cuộn đáy đọc đủ bảng.
    - [x] **4.1.3.3** `KINDU-2457` API suy tên trạng thái khi `status_name` rỗng (`helpers/case-status-label.helper.ts`) cho phản hồi, lọc, sắp xếp, dòng dịch vụ, lãi gộp, Excel; không ghi DB. Lọc "Kết thúc" = lọc `COMPLETED` = 578. TSC, eslint, jest 98 suite / 631 đạt. Chưa tải lại Excel (tránh thêm lịch sử xuất).
    - **4.1.3.4** `KINDU-2458` Hủy: breadcrumb dựng từ menu sidebar, tài khoản thử không có mục menu (chỉ admin) nên rơi về slug. Theo code admin thấy đúng tên (chưa xem bằng admin).
    - [x] **4.1.3.5** `KINDU-2459` Xác minh: bảng cấn trừ mobile cuộn ngang được (không phải lỗi). Logo: object không có trong bucket R2 của `.env` local (HeadObject 404), DB còn bản ghi `sys_files`; chưa kiểm bucket của bản deploy. Nền tab drawer mobile lệch đúng bằng `scrollLeft` (63px): `useSlidingTabIndicator.ts:34` trừ thừa; component dùng chung, **chưa sửa, chờ anh duyệt**.
    - Kiểm cuối: vitest cases-garage (core, module) 96 file / 436 test, type:check đạt; trình duyệt desktop hết "Chưa xác định" ở trang đầu bảng, drawer hiện "Kết thúc".
    - [x] **4.1.3.6** `KINDU-2460` Sửa nền tab lệch: `useSlidingTabIndicator.ts` bỏ trừ `scrollLeft` và bộ nghe `scroll` (cả 4 chỗ dùng đặt nền trong khung được đo). Test mới fail ở code cũ (149px thay vì 212px), đạt sau sửa. Mobile 390px: lệch 0px ở các tab đã đo, kể cả sau khi kéo thanh tab. Full vitest web 729 file / 3606 test, type:check đạt. Chưa đo thanh tab desktop khi cuộn trên trình duyệt.
- [x] **4.1.4.1** `KINDU-2461` Audit: tách `AdminOnlyRoute` sang `v2/app/router/guards/admin-only-route/` (5 test), tài khoản thử chỉ mở khi `import.meta.env.DEV` (anh chọn A, thay quy định ở 4.1.3.1). `App.tsx` 755 → 734 dòng (vẫn vượt ngưỡng: ngoại lệ legacy). Trình duyệt dev: trang garage mở được, `/customers-v2` vẫn 404. Chưa thử bằng bản build production.
- [x] **4.1.4.2** `KINDU-2462` Badge công đoạn dùng `warn-fg`/`warning-bg`. Vitest cases-garage 96 file / 436 test. Chưa xem badge trên trình duyệt.
- [x] **4.1.4.3** `KINDU-2463` Cập nhật SKILL `garage-cases` mục 11; audit lại đạt (còn ngoại lệ `App.tsx`); full vitest web 730 file / 3611 test, type:check đạt; commit cùng thay đổi này.
- [x] **4.2.1** `KINDU-2337` SKILL `cases-garage` (quy tắc tiền, một cửa, mirror) và SKILL web.
  - 2026-11-30: đối chiếu với code. API: sửa 2 chỗ lỗi thời (ghi ngược `kgara_*`; "Web chưa gọi API v2"), bổ sung route `PATCH :id/config`, file trong `legacy-source/`, danh sách phụ thuộc V1. Web: mục 11 `garage-cases` thêm quy tắc hiển thị tiền, khách theo tài khoản + mã, việc còn thiếu. Không tạo skill web `cases-garage` mới (mục 11 đủ dùng). Cập nhật `description` hai skill cho bản đồ module.
- [x] **4.2.2** `KINDU-2338` `/sync-agents`, `validate-agent-system.sh`, note AFFiNE.
  - 2026-11-30: `--sync`, `--check`, validate đạt; bản đồ module hai repo thêm `company-profile-management`. AFFiNE: thêm mục 10 vào note `[ERP] Garage KGara` (`f9Lz1ALMQm`). `erp-structure-standards` (`pNIpahgZS4`) không sửa: chỉ dẫn sang skill, không mâu thuẫn với `V2ViewModeItem.columns`. Commit local theo `/erp-git-workflow`, chưa push.
- [x] **4.2.3** `KINDU-2397` (mới) Sẵn sàng backfill production: script khôi phục từ file giá trị cũ, diễn tập restore, chốt [production-backfill-runbook.md](production-backfill-runbook.md). Phải xong trước khi chạy production.
  - 2026-11-30 xong: script `restore-cases-garage-backfill.ts`, file giá trị cũ bản 2 (bản đầu bỏ sót dòng chỉ đổi `source_snapshot`, không ghi tên DB và giá trị sau backfill). Dry-run hai script trên `erp_greenway_staging` chỉ đọc. Diễn tập trên DB tạm (anh duyệt): restore dump 153/153 bảng khớp; khôi phục sau backfill 153/153 bảng giống trước; 3 trường hợp phải chặn đều bị chặn. Runbook cập nhật mục 5–7. **Production vẫn chưa sẵn sàng**: còn đối chiếu cột ngoài dự kiến/field báo giá/ngày bằng script, diễn tập cả chuỗi trên bản sao production, phiên bản PostgreSQL production, script khôi phục sổ nợ phải trả. Commit local theo `/erp-git-workflow`, chưa push.
- [x] **4.1.4** `KINDU-2406` (từ audit) `legacy-source/legacy-gross-profit.reader.spec.ts`. Kiểm: J.
- [x] **4.3.1** `KINDU-2339` Walkthrough, parity cuối, việc đợt 2, danh sách phụ thuộc V1 còn lại.
  - 2026-11-30: [walkthrough.md](walkthrough.md) và [parity.md](parity.md) mục 9. Rà code V2 và import V1; chạy lại script bất biến trên `erp_greenway_staging` (chỉ đọc): `MISMATCH 0`, `UNEXPLAINED 0`. Không mở lại trình duyệt. Chưa commit.
- [x] **4.3.2** `KINDU-2464` Tìm nguyên nhân phải thu KH + BH khác tổng trong file Excel (chỉ đọc). Kết quả: phần thiếu bằng đúng `TienFeedback` của KGara ở cả 20 phiếu `SPLIT_MISMATCH`; Excel đúng quy tắc 2.1; chưa sửa code, chờ kế toán xác nhận ([walkthrough.md](walkthrough.md) mục 4.1). Chưa commit.
- [x] **4.3.3** `KINDU-2465` Đồng bộ lại `GR-PDV2610-0004` (staging) và đối chiếu lợi nhuận với bản in KGara. Kết quả: ERP chưa trừ `TienFeedback` (KGara in là "Chi phí hoa hồng"); sổ nợ tính khoản này vào nợ khách ([walkthrough.md](walkthrough.md) mục 4.2). Chưa commit.

**Thứ tự chạy:** 0.2.1 → 0.2.2 ⛔ → 2.0.1 → 2.0.2 → 1.2.1 ⛔ → 2.0.3 → 2.0.4 → 2.0.5 → 2.0.6 → 2.0.7 ⛔ → 2.0.8 → 2.0.9 → 2.2 → 2.3 → 2.4 → Phase 3 → Phase 4.

## Điểm dừng chờ anh
1. Duyệt `money-rules.md` (0.2.2).
2. Trước khi chạy migration trên staging (1.2.1).
3. Trước backfill `--apply` (2.0.7): **lần này đổi số tiền đang có**, kể cả số tab Tổng quan.
4. Trước smoke/E2E có ghi dữ liệu hoặc gọi đồng bộ KGara.
5. Trước khi commit hoặc push.

## ⚠️ Rủi ro
- **Staging đã deploy chạy projector cũ:** mỗi lần đồng bộ, nó ghi lại số theo cách cũ lên phiếu tương ứng. Số mới chỉ giữ ổn định sau khi code mới được deploy. Trước 4.1.2 phải chạy lại backfill; kết quả QC chỉ đúng tại thời điểm chạy.
- **Số trên màn hình sẽ đổi** ở tab V2 Tổng quan. V1 không đổi.
- **Nguồn thô đã bị gộp:** có thể có khoản không xác định được giá trị đúng từ dữ liệu đang lưu. Khi đó quy tắc gắn cảnh báo, em không đoán; có thể cần mở KGara để xác nhận.
- Đợt này nặng hơn bản đầu: thêm 13 task (2 task 0.2.x, 1.2.1, 9 task 2.0.x và 3.2.5). Trừ 3.2.5, tất cả làm trước khi tới giao diện.

## Lộ trình tắt V1 (ngoài đợt này, mỗi mục một plan)
**Đổi 2026-12-03 (anh chốt, KINDU-2809):** V1 garage giữ lại lâu dài, chỉ làm một việc là đồng bộ KGara (ghi `kgara_cases`, `kgara_case_services`, `kgara_gross_profit`) rồi chiếu sang V2 qua projector. "Tắt V1" = gỡ màn hình, route và dữ liệu nghiệp vụ do người dùng nhập ở V1; không gỡ job sync.
- ~~V2 tự đồng bộ KGara~~: bỏ, V1 lo.
- ~~Bảng cấn trừ V2~~: bỏ, thanh toán đã qua phiếu thu chi garage V2 (đợt 2, Q4).
1. Kiểm kê màn V1 garage: giữ màn phục vụ sync, ghi lại màn đã có V2 thay.
2. Hóa đơn liên kết: V2 tự ghi và tự đọc, bỏ ghi ngược sang `kgara_case_linked_invoice`.
3. Công nợ, thu chi, dư thu dư chi, P&L, opex garage: V2 tự chạy, bỏ cầu ghi ngược sang `kgara_cashflow_vouchers`, `kgara_case_settlements`, `kgara_operating_expenses` (`debts-flow-garage/legacy/`, `cases-dashboard-garage/legacy-source/`).
   - Opex garage (2026-12-03, plan `operating-expenses-garage-v2`, Story KINDU-2819): đã có bảng `operating_expenses_garage`, API `api/v2/operating-expenses-garage`, trang `/garage-opex-v2` (chỉ admin). Tạm thời V1 → V2 một chiều (projector + backfill); người dùng vẫn nhập ở V1. Còn lại: P&L V2 đọc opex V2, dòng hoa hồng tự tính chuyển sang V2, tắt projector và ẩn V1.
   - Công nợ garage (2026-12-04, plan `garage-debts-v2`, Story KINDU-2858): API `api/v2/debts-garage` đọc sổ nợ (gộp theo xe/khách/đối tượng, lọc còn nợ/tất cả, chi tiết phiếu, analytics, xuất Excel), trang `/garage-debts-v2` (chỉ admin, chặn bằng `V2PermissionGate`). Trang opex V2 cũng đã có gate. Bộ chọn "Xem theo" (xe, khách hàng, đối tượng) xong 2026-12-04 (Story KINDU-2902). Còn lại: phải trả theo NCC thật, bỏ cầu ghi ngược sang `kgara_*`, ẩn V1.
   - Thu chi garage (2026-12-04, plan `garage-cashflow-v2`, Story KINDU-2987): trang `/garage-cashflow-v2` (chỉ admin) lập, sửa, duyệt, hủy phiếu và tự trừ công nợ V2; thêm `GET :id/allocations`, xuất Excel nền, dòng tổng Thu/Chi bỏ phiếu hủy. Đã lên staging, chưa lên production. Phiếu V2 vẫn ghi sang V1. Còn lại: QR và gắn giao dịch ngân hàng, biểu đồ Tổng quan, phân bổ thủ công, bỏ cầu ghi ngược sang `kgara_cashflow_vouchers`, ẩn V1. Tóm tắt trên AFFiNE: "[ERP] Garage Cashflow" mục 9.
4. Đổi URL chính sang V2, ẩn menu V1 (chỉ còn trang sync cho admin).
- Chuyển phần cấu hình (phân loại, thuộc tính tùy chỉnh: thêm, sửa, xóa, trang cấu hình) sang V2 **theo từng module**; garage nằm trong `cases-garage`. Không làm `module-config` V2 gộp.

## Kiểm chứng tổng
- Mỗi task: lệnh hẹp ghi tại task. Cuối Phase 2: `TSC`, eslint, `bunx jest src/v2/modules/cases-garage src/v2/modules/cases-dashboard-garage src/migrations`, chạy service thật trên staging bằng kết nối chỉ đọc.
- Cuối đợt: 4.1.1 → 4.1.3; CI xanh sau khi anh yêu cầu push.

## ⏸️ Session Checkpoint
- **Active Task**: `None`.
- **3.1.2 xong** (2026-11-29): `GarageCaseDetailRow` sang `core/cases-garage/kanban/`; badge mới `GarageCaseStatusBadge` (core, có test và story; dùng `title` thay tooltip); `formatGarageMoney` (core) thay `money` của V1; `cn` dùng bản V2. Hai module cases-garage trong V2 chỉ còn import V1 `authStore`; `@/modules/garage` trong `src/v2` chỉ còn spec locale. Vitest 93 file / 458 test (cases-garage, garage-workflow, modules/garage V1); TSC, eslint (file đã đổi), build-storybook đạt. Chưa xem Kanban trên trình duyệt (kiểm ở 4.1.3). Chưa commit.
- **3.1.1 xong** (2026-11-29): kiểu ở `core/cases-garage/cases/`; client `casesApi`, `caseFinancialsApi`, `caseSyncApi`, `caseExportApi`, tham số ở `modules/cases-garage/domain/caseQuery.type.ts`. `createExportJobApi` nhận thêm header tùy chọn (trước đó không gửi được chi nhánh). Vitest 98 file / 421 test (cases-garage, export-jobs và 3 module dùng export-jobs); TSC, eslint (file đã đổi) đạt; 17 cặp kiểu web ↔ API khớp tên field (chưa đối chiếu kiểu dữ liệu từng field và chưa gọi API thật). Chưa có màn nào dùng. Chưa commit.
- **2.4.3 xong** (2026-11-29): `CasesGarageExportController` + `CaseExportJobsService`, tên file cùng mẫu V1. Full jest 759 suite / 4846 pass / 10 skip; TSC, eslint (module cases-garage), scanner đạt; 4 route trên app local trả 401 khi không đăng nhập. Chưa gọi có đăng nhập (làm ở 4.1.3). 3.4.2: `basePath` = `/api/v2/cases-garage/export/excel/background` (base URL của `v2HttpClient` không kèm tiền tố), `streamPath` = `/api/v2/cases-garage/export/excel/progress`. Hết Phase 2 trừ 2.2.10 (chờ duyệt ghi staging). Chưa commit.
- **2.4.2 xong** (2026-11-29): `CaseExportService` + `export/` (2.4.3 làm route). Quy tắc cột tiền riêng: `money-rules.md` mục 2.11 (anh chốt: chi phí theo bút toán, doanh thu thêm cột chiết khấu, giữ dự thu/dự chi). Full jest 756 suite / 4819 pass / 10 skip; TSC, eslint, scanner đạt. Chạy service thật trên `erp_greenway_staging` (kết nối ép chỉ đọc): 735 phiếu, 3,3 giây; 10 dòng tổng trong file bằng tổng toàn bộ của danh sách; chi phí tách lệch 0 phiếu; doanh thu tách lệch 0 phiếu (chiết khấu 77.042.506, chênh lệch sổ chi phí -4.999.999); theo kỳ tháng 10: 45 phiếu, bằng SQL. Mở bằng LibreOffice: công thức tính lại không lỗi, 4 biểu đồ hiện; **chưa mở bằng Microsoft Excel**. 3.4.2: khóa `selectedColumns` đổi sang tiếng Anh. Chưa commit.
- **2.4.1 xong** (2026-11-29): `POST sync`, `GET sync/status`, `POST :id/sync` (`cases-garage-sync.controller.ts`, `services/case-sync.service.ts`, `legacy-source/legacy-case-sync.port.ts`). Jest cases-garage 72 suite / 457 test; full jest 748 suite / 4764 pass / 10 skip; TSC, eslint, scanner đạt. API local boot lại được, 3 route trả 401 khi chưa đăng nhập. **Chưa gọi route khi đã đăng nhập và chưa gọi KGara thật** (thử ở 4.1.3, cần anh duyệt). Chưa commit.
- **2.3.5 xong** (2026-11-29): thêm `@AuditLog` cho `PATCH :id` (sửa `entity_type` null). Kiểm bằng jest; chưa ghi thử lại trên staging.
- **2.3.3 xong** (2026-11-29): `PATCH :id/config` (GARAGE UPDATE, audit `UPDATE_CONFIG`), `PATCH :id` tách field ERP sang cùng lệnh trong một transaction; cờ loại trừ không nhận null. Full jest API 744 suite / 4741 pass / 10 skip; TSC, eslint, scanner đạt; SKILL cases-garage đã cập nhật. **Smoke ghi thật đạt** (anh duyệt; `erp_greenway_staging`, `GR-PDV2611-0029`, `ai-test-admin`, API local 10003): app boot được; thuộc tính lạ trả 400, V2/V1/sổ nợ không đổi; ghi chú sang V1, không sửa đè, sổ nợ không đổi; bật cờ loại báo cáo thì 2 dòng nợ VOID, tắt thì OPEN lại. Sau khôi phục chỉ khác `updated_at` (V2, V1, 2 dòng nợ) và `version` 2 dòng nợ; 5 dòng `audit_logs` giữ lại. Chưa thử lưu thuộc tính hợp lệ (staging 0 định nghĩa). Phát hiện: log của `PATCH :id` có `entity_type` null. 2.3.1–2.3.3 chưa commit.
- **2.3.2 xong** (2026-11-29): `CaseConfigCommandService` (`updateConfig`, `applyInTransaction`), `helpers/case-classification.helper.ts`, `legacy-source/legacy-case-config.mirror.ts`. Jest cases-garage 65 suite / 416 test, TSC, eslint, scanner đạt; test bằng mock, **chưa chạy trên DB thật**. Chưa nối route. Chưa commit. **Khác plan:** route `/api/v2` ghi audit vào `audit_logs` (interceptor chung), không phải `erp_audit_logs`; 2.3.3 gắn `before`/`after` vào `req.beforeSnapshot`/`afterSnapshot`. Khác V1: danh mục không tồn tại trả 404; chọn mã chưa có danh mục thì bỏ danh mục cũ; sổ nợ chỉ gọi khi phân loại hoặc cờ loại trừ đổi.
- **2.3.1 xong** (2026-11-29): `helpers/case-erp-field.helper.ts` (`buildErpFieldWrite`, 6 field ERP: phân loại, danh mục, cờ bỏ phân loại, 2 cờ loại trừ, ghi chú). Jest cases-garage 62 suite / 394 test, TSC, eslint, scanner đạt. Chưa nối vào route nào, nên `PATCH :id` vẫn đánh dấu override cho tới 2.3.3. Chưa commit.
- **2.2.9 xong, chưa ghi DB** (2026-11-29): chạy thử `resync-garage-payable-costs.ts` trên `erp_greenway_staging`: 33 phiếu, phải trả 804.606.625 → 773.067.725, phải thu giữ 742.698.650, hash sổ nợ không đổi. Danh sách phiếu: `erp-api/backups/garage-payable-dryrun-erp_greenway_staging-20261129.csv`. Full jest 737 suite / 4694 pass / 10 skip. API local 10003 đã tắt sau khi sửa (build của watcher thiếu `legacy-case-cost.js`), cần khởi động lại.
- **2.2.8 xong** (2026-11-29): top 5 khách gộp theo (tài khoản, mã), trả `accountKey`; jest 735 suite / 4683 pass / 10 skip, TSC, eslint, scanner đạt. Phải thu V2 khớp 3 nguồn (742.698.650). Phải trả của công nợ còn gồm chiết khấu TK521 (lệch 31.538.900, 25 phiếu): anh duyệt sửa, làm ở 2.2.9. Phase 3: mọi nơi hiện mã khách kèm nhãn tài khoản; 2.4.2: Excel thêm cột tài khoản.
- **2.2.7 xong** (2026-11-29): `GET :id/customer-cases`, quy tắc money-rules 2.9. API local trên `erp_greenway_staging` (chỉ GET): 735 phiếu, 299 khách, sai 0; còn nợ trên thẻ 1.130.951.170, phiếu bị loại khỏi công nợ 1.292.049.563 (cộng lại 2.423.000.733); chi nhánh khác 404. Full jest 735 suite / 4680 pass / 10 skip; TSC, eslint, scanner đạt.
- **2.3.4, 2.0.13, 4.1.4 xong** (2026-11-29): V2 đổi status hoặc khôi phục thì tính lại tiền, cảnh báo trong cùng transaction; phiếu nhập tay ghi nhận theo trạng thái; thêm spec reader lãi gộp. Chạy service thật trên `erp_greenway_staging` trong transaction rollback: 735 phiếu tính lại lệch 0; đổi rồi khôi phục về đúng ban đầu; phiếu nhập tay đúng; DB không đổi. Phần còn lại của 2.3.1–2.3.3 chưa làm.
- **2.2.6 xong**: detail trả `quoteDetail` và 5 field dòng; sửa lỗi đọc số km có dấu phẩy (136 phiếu); 571 test. Backfill đã `--apply` trên `erp_greenway_staging` (anh duyệt): 292/768 phiếu, không cột ngoài dự kiến bị đổi, chạy lại dry-run 0. Dump `erp-api/backups/20261129T145257-before-odometer-outstanding-erp_greenway_staging.dump`. Kinh nghiệm cho production: [production-backfill-runbook.md](production-backfill-runbook.md).
- **2.0.14 xong**: còn thu (đọc, lọc, tổng, drawer, sơ đồ, Tổng quan) chỉ có ở phiếu hoàn thành; tổng 2.423.000.733 (286 phiếu); hai tab khớp 13/13 tháng; 562 test. Cột `outstanding_amount` đang lưu còn số ở phiếu chưa hoàn thành, xóa ở lần backfill trước 4.1.2 (xin duyệt trước khi ghi). `2.0.13` gồm cả còn thu của phiếu nhập tay.
- **2.2.5 xong**: danh sách và chi tiết trả `agingDays` (quy tắc 2.5). 735 phiếu khớp tính độc lập; 286 phiếu có tuổi nợ. Jest 4 module garage 101 suite / 557 test, TSC, eslint, scanner đạt.
- **Chốt A** (anh, 2026-11-29): "còn thu" chỉ tính cho phiếu hoàn thành.
- **2.2.4 xong**: `GET :id/gross-profit` (số trùng danh sách + chiết khấu, cơ cấu chi phí); `gross-profit-report` đổi sang số V2 (trước đó lấy số sổ trước chiết khấu: doanh thu 5.187.823.914, chi phí 2.994.354.648). Kiểm 735 phiếu và 557 dòng báo cáo khớp; jest 4 module garage 101 suite / 556 test, TSC, eslint, scanner đạt. Anh chốt: bỏ "lãi gộp có thuế" và "lãi dự kiến".
- **2.2.3 xong**: `GET config-options` (`cases-garage-config.controller.ts`), chi tiết trả `customAttributes` (`{ id định nghĩa: chuỗi đang lưu }`), `services/case-config-query.service.ts` khóa cố định `GARAGE_CASE`. API local: 4 danh mục, 0 thuộc tính; 735 chi tiết trả `{}`; chưa thử được giá trị thật vì staging chưa có định nghĩa. Jest 4 module garage 101 suite / 547 test, TSC, eslint, scanner đạt.
- **2.2.2 xong**: `GET :id/linked-invoices`, `GET :id/traceability-graph` (`services/case-documents-query.service.ts`). Kiểm chi nhánh trước khi gọi service sơ đồ chung; thiếu user id thì từ chối (service chung không che dữ liệu khi thiếu). Nút gốc dùng số v2; nút vụ việc khác bỏ số tiền (`helpers/case-traceability.mapper.ts`). 117 phiếu, 159 liên kết khớp; 10 nút vụ việc khác đều cùng chi nhánh; jest 4 module garage 99 suite / 540 test, TSC, eslint, scanner đạt. Còn: service chung chưa kiểm chi nhánh cho nút liên quan; phiếu nhập tay chưa có sơ đồ (404, hiện chưa có phiếu nhập tay).
- **2.2.1 xong**: `GET :id/financial-summary`, `GET :id/settlements` (`cases-garage-financials.controller.ts`). Đã thu từng bên theo `payer_type`; `checkPayer` 10 phiếu (anh chọn: chỉ xét khi phần chia khớp tổng). Lam theo `/erp-api-structure`, `/erp-ui-structure` (anh nhắc 2026-11-29). 306 phiếu có cấn trừ khớp số tổng; 524 test.
- **2.0.7 → 2.0.9 xong** (2026-11-29): backfill đã ghi staging (giá trị cũ ở `erp-api/backups/cases-garage-backfill-old-values-2026-11-29T06-40-14-641Z.json`, dump `20261129-before-money-backfill-erp_greenway_staging.dump`). API có `overCollectedAmount`, `overPaidAmount`, `dataWarnings`; lọc `column_filters.dataWarnings` (mã, `ANY`, `NONE`), sắp theo `warningCount`; ô trống xếp cuối. Tab Tổng quan khớp tab Phiếu dịch vụ 13/13 tháng. Jest 96 suite / 545 test, TSC, eslint sạch.
- **Việc mới**: `2.0.13` (phiếu nhập tay).
- **2.0.5, 2.0.6 xong**: projector và mapper báo giá dùng `rules/` (`rules/case-amounts.rules.ts` dùng chung với backfill). 4 module garage liên quan 91 suite / 507 test.
- **Dry-run 2.0.7** (`erp_greenway_staging`, 768 phiếu): 763 phiếu đổi; doanh thu 7.371.865.480 → 5.110.781.408; chi phí 2.994.354.648 → 2.917.312.142; lãi 4.377.510.832 → 2.193.469.266; VAT 213.441.120 → 274.218.500; `quoteDetail` 754 (chỉ thêm `hasVatInvoice`); tổng phải thu, đã thu, còn thu, phải thu KH/BH không đổi; dòng hạng mục không đổi.
- **Nhớ cho 2.3.x**: sửa status ở V2 trên phiếu đồng bộ phải tính lại tiền ngay (hiện chỉ tính ở lần chiếu sau).
- **1.2.1 xong**: cột `data_warnings` đã chạy trên `erp_greenway_staging` (771 dòng rỗng; số tiền không đổi). Backup: `20261129-before-data-warnings-erp_greenway_staging.dump`.
- **2.0.3, 2.0.4 xong**: `rules/case-money.rules.ts`, `rules/case-warnings.rules.ts` (chưa nối vào projector). `cases-garage` 47 suite / 283 test.
- **2.0.1, 2.0.2 xong**: dữ liệu V1 đọc qua `legacy-source/`; boundary spec chỉ còn ngoại lệ module, projector, `kgara-case.mapper`. `cases-garage` 45 suite / 256 test; GET list, detail, services, lãi gộp trên API dev đều 200.
- **2.0.12 xong**: đã chèn 83 dòng trên `erp_greenway_staging`; `kgara_cases`, `cases_garage`, phiếu thu chi, sổ nợ không đổi. Hoàn tác: xóa đúng các id trong `erp-api/backups/legacy-opening-receipts-2026-11-29T06-25-08-269Z.json`. Backup: `20261129-before-legacy-opening-receipts-erp_greenway_staging.dump`.
- **Đã xong**: 0.2.1, 0.2.2, 2.0.10 (sửa lệch +7 giờ; 768/768 ngày đúng), 2.0.11 (đồng bộ lại 11 phiếu; 15 phiếu KGara đã xóa không đồng bộ).
- **Backup staging**: `erp-api/backups/20261129T051945-erp_greenway_staging-before-quote-fields.dump`, `20261129-before-detail-sync-3-cases-erp_greenway_staging.json`, `20261129-before-detail-resync-remaining-erp_greenway_staging.json`.
- **Hành động tiếp theo khi Resume**: (2026-11-30) 4.3.3 xong (chưa commit); chờ anh duyệt cách xử lý `TienFeedback` cho lãi và công nợ (`walkthrough.md` mục 4.2). Ghi chú trước đó: 4.3.2 xong (chưa commit; anh dặn khoan commit); chờ quyết định về `TienFeedback` (`walkthrough.md` mục 4.1). Ghi chú trước đó: 4.3.1 xong (chưa commit); Phase 4 hết việc. Còn mở: 2.2.10 (chưa duyệt), các quyết định và việc đợt 2 trong `walkthrough.md` mục 4–7. Ghi chú trước đó: 4.2.3 xong (commit local, chưa push); erp-api `10d8eb7f`, erp-web `d619f723` đã push, CI xanh (run 46346534773, 46346554119), deploy `elite` đạt, 2 container healthy đúng SHA. Tiếp theo: 4.3.1. Ghi chú trước đó: 4.2.1, 4.2.2 xong (tài liệu và bản đồ module đã commit local ở cả hai repo, **chưa push**). Tiếp theo: 4.2.3, 4.3.1. Ghi chú trước đó: 4.1.1–4.1.4 xong; đã push `erp-master` ngày 2026-11-30: erp-api `0451768e`, erp-web `30832cd9`; CI xanh (run 46342043952, 46342057503), deploy `elite` đạt, 2 container healthy đúng SHA. Chưa smoke giao diện bản deploy. Tiếp theo: 4.2.1 (SKILL; mục 11 của `garage-cases` và mục 4b của `cases-garage` đã cập nhật một phần), 4.2.2, 4.2.3, 4.3.1; 2.2.10 chưa duyệt. Ghi chú trước đó: 4.1.1, 4.1.2 xong (2026-11-30, **chưa commit**); 4.1.3.1–4.1.3.3, 4.1.3.5 xong (chưa commit, cả erp-api và erp-web); 4.1.3.6 xong (2026-11-30); 2.2.10 chưa duyệt. Đã gọi route V2 có đăng nhập, gọi KGara thật và tải file xuất thật (các ghi chú "chưa gọi" cũ hết hiệu lực). Ghi chú cũ: Phase 3 và 3.4.3 xong; làm 4.1.1 khi anh yêu cầu (3.3.1–3.4.3 đã commit local ở cả erp-api và erp-web ngày 2026-11-30, **chưa push**; các dòng "Chưa commit" cũ ở trên đã hết hiệu lực; chưa xem trên trình duyệt, chưa gọi KGara thật và chưa tải file xuất thật: làm ở 4.1.3 sau khi anh duyệt; lần push trước: đã push `erp-master` ngày 2026-11-30: erp-api `ddd64b02`, erp-web `cb1be0c7`, gồm cả 4.0.1 và 4.0.2). 2.2.7–2.2.9 commit và push `erp-master` theo yêu cầu của anh (2026-11-29). Trước 4.1.2 chạy lại backfill (staging đã deploy còn chạy code cũ). Trước production: xong mục 5 của runbook.
- **Ghi chú**: 2.0.1 đưa `legacy-opening-receipt.plan.ts` vào danh sách cho phép của boundary spec nếu cần.
- **Lưu ý commit**: `erp-api/.gitignore` dòng 26 chặn `/scripts/*`; 3 script (backfill, analyze, opening receipts) cần thêm ngoại lệ hoặc `git add -f`.
