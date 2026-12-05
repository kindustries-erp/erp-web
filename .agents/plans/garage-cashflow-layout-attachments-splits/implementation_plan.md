# Phiếu thu chi garage V2: bố cục form, đính kèm 3 file, cấn trừ nhiều phiếu DV

Track: T1 (đã ở V2) | Branch: `erp-master` (`erp-api`, `erp-web`) | Structure: `/erp-ui-structure` (+ `/standardize-drawer`) + `/erp-api-structure`
Plane: module `garage-cashflow-v2`, 2 Story mới liên kết KINDU-3095 (anh chốt tách 2 Story):
- **Story A**: bố cục form + đính kèm file (tối đa 3).
- **Story B**: cấn trừ nhiều phiếu DV kèm số tiền + mirror V1.

Làm A xong (QC) rồi mới làm B. DB (`erp_greenway_staging`, xác nhận `current_database()` trước khi ghi).

## 🔎 Tiền lệ trên Plane
- KINDU-3095 (Done): công tắc phiếu dự kiến, chia DrawerSection. Story A chỉnh tiếp giao diện của nó.
- KINDU-2706 (Done): danh mục nội dung/phương thức của form, không đụng.
- Không có task nào cho: `V2RadioCardGroup` dạng ngang, lỗi lặp nhãn của switch, đính kèm file cho phiếu thu chi, cấn trừ nhiều phiếu DV.
- Hướng: tạo mới, liên kết KINDU-3095.

## Quyết định anh đã chốt
- Tổng cấn trừ ≤ số tiền phiếu. Phần dư để chưa cấn, cấn sau được.
- Mirror V1:
  - Phiếu V1 trỏ phiếu DV đầu tiên.
  - Mỗi phiếu DV một dòng `kgara_case_settlements` đúng số tiền.
  - Tính lại công nợ V1 của mọi phiếu DV liên quan.
- Áp dụng cho cả phiếu thu (trừ phải thu KH/BH) và phiếu chi (trừ phải trả NCC). Giữ quy tắc phân bổ hiện tại trong từng phiếu DV.

## Context (đã đọc code)
1. **Lặp nhãn "Phiếu dự kiến".** `V2FormField` bọc control trong `DrawerField label`, rồi renderer SWITCH (`V2FormField.renderers.tsx:131`) lại in `label` cạnh công tắc. Lỗi này nằm ở shared, gặp ở mọi ô switch (`ReceptionInfoFields`, `CheckTemplateFormModal`).
2. **Radio Thu/Chi chiếm chỗ.** `V2RadioCardGroup` xếp mỗi lựa chọn thành thẻ dọc.
3. **Ô dài.** `V2FormGrid` mặc định 2 cột. Drawer MD rộng tới 980px nên ô Số tiền, Ngày dài khoảng 440px.
4. **Phiếu DV đứng riêng một section,** trong khi chọn phiếu DV lại tự điền biển số và đối tượng.
5. **Đính kèm.**
   - Đã có bảng `file_attachments` gắn file theo `owner_type` + `owner_id` (`erp-api/src/v2/core/file-attachments-core`).
   - Thêm owner mới gồm: một policy + một controller mỏng. Mẫu: `calendar-event-attachments.controller.ts`, `calendar-event-file-owner.policy.ts`.
   - Hiện chưa chỗ nào giới hạn số file trên mỗi chứng từ, chỉ có tối đa 10 file mỗi lần tải.
   - Web đã có `createV2OwnerFilesApi`, `V2AttachmentsPanel`, `V2FileUpload` (có `maxFiles`). Lúc tạo mới thì tải file ngay sau khi tạo phiếu, như `CalendarPendingFilesField`.
6. **Cấn trừ.**
   - Phiếu có 1 `case_id`.
   - `GarageVoucherAllocationService.applyForVoucher` chỉ lập kế hoạch phân bổ trên công nợ của 1 phiếu DV (`planVoucherAllocation`, hàm thuần).
   - `debt_allocations_garage` vốn ghi theo từng khoản nợ, và API đọc `GET :id/allocations` đã trả kèm `caseCode` từng dòng.
   - Mirror V1 (`LegacyKgaraMirrorService.mirrorSettlement`) đang `findOne` một dòng settlement với toàn bộ số tiền. Phần này phải đổi.

---

## STORY A — Bố cục form + đính kèm file

### Thiết kế
- **Shared `V2FormField`:** ô switch ở chế độ nhập không in nhãn phía trên, chỉ để nhãn cạnh công tắc. Giữ helper và error.
- **Shared `V2RadioCardGroup`:** thêm `layout?: "stack" | "inline"`, mặc định `stack` để giữ nguyên các chỗ đang dùng.
  - `inline` xếp các lựa chọn thành viên gọn nằm ngang.
  - `V2FormField` và `V2FormFieldConfig` có thêm `optionsLayout`.
- **Core `GarageCaseVoucherForm`:** prop `columns?: 2 | 4` (mặc định 2, modal phiếu DV và modal công nợ giữ nguyên). Drawer thu chi truyền 4: lưới `grid-cols-1 sm:grid-cols-2 xl:grid-cols-4`, độ rộng ô khai báo trong `GarageCaseVoucherForm.layout.ts`.
  - **Thông tin phiếu:**
    - Hàng 1: Loại phiếu (ngang) | Phiếu dự kiến.
    - Hàng 2: Số tiền | Ngày | Nội dung (×2).
  - **Đối tượng và xe:** Phiếu dịch vụ (slot, đầu section) → Đối tượng → Bên trả (ngang) | Biển số. Bỏ section "Phiếu dịch vụ" riêng.
  - **Thanh toán:** chỉ còn ô Hình thức (nằm chung hàng với Ghi chú ở xl để không thành section 1 ô).
  - **Đính kèm (mới, slot):** tối đa 3 file.
  - **Ghi chú.**
- **Tab riêng cho Chuyển khoản & QR (anh bổ sung):** nhóm QR (`paymentSlot`) rời khỏi tab chính, sang tab mới của drawer ở mọi chế độ:
  - Tạo/Sửa: tab `Thông tin` | `Chuyển khoản & QR`. Hiện tab chỉ có ở chế độ xem, nay mở cho cả EDIT.
  - Xem: `Chi tiết` | `Chuyển khoản & QR` | `Trừ công nợ`.
  - Form giữ state chung nên đổi tab không mất dữ liệu; `dirty` và close-confirm vẫn tính cả QR.
  - Lưu bị chặn vì lỗi ở tab QR thì tự chuyển sang tab đó; nhãn tab có dấu chấm báo lỗi.
  - Core form bỏ prop `paymentSlot`; module render `GarageCashflowPaymentQr` trong body của tab QR (`GarageCashflowDrawer.body.tsx` tách theo tab nếu sắp vượt 180 dòng).
- **API đính kèm:**
  - Thêm `FileOwnerType.GARAGE_CASHFLOW_VOUCHER`.
  - Thêm `GarageCashflowVoucherFileOwnerPolicy`:
    - Phiếu phải tồn tại và chưa xóa.
    - Phiếu `CANCELLED` không cho thêm hay xóa file.
    - Nhóm tài liệu: `HOA_DON`, `KHAC`.
    - `maxFilesPerOwner() = 3`.
  - Port có thêm hàm tùy chọn `maxFilesPerOwner?()`. `FileAttachmentCommandService.upload` đếm file còn hiệu lực + file đang tải; vượt giới hạn thì trả 400. Owner cũ không khai báo thì không đổi gì.
  - Controller `api/v2/cashflow-vouchers-garage/:id/attachments`:
    - Các route: list, upload, download-url, content, delete mềm.
    - Quyền đọc theo `GARAGE_CASHFLOW` READ; tải lên và xóa theo UPDATE.
- **Web đính kèm:**
  - **Tạo mới:** tạo shared `V2PendingFilesField` (`maxFiles`), tổng quát hóa `CalendarPendingFilesField` rồi cho lịch dùng lại. Lưu phiếu xong thì tải file lên. Tải lỗi thì phiếu vẫn được lưu, báo toast "chưa tải được tệp".
  - **Sửa và xem:** `V2AttachmentsPanel` có thêm prop `maxFiles`; đủ 3 file thì ẩn ô tải lên.
- **E2E:** dùng tệp nhỏ tạo trong lúc chạy.

### Tasks A
**Phase 1 DB:** không cần. Bảng `file_attachments` đã có, `owner_type` là varchar.

**Phase 2 API**
- [ ] **A2.1.1** Port `maxFilesPerOwner?` + kiểm trong `FileAttachmentCommandService.upload` (+ spec: vượt 3 thì 400, owner cũ không đổi).
  - Verify: `bunx jest src/v2/modules/file-attachments-management`
- [ ] **A2.1.2** `FileOwnerType` mới + `GarageCashflowVoucherFileOwnerPolicy` (+ spec) + đăng ký policy vào registry ở module.
- [ ] **A2.1.3** Controller attachments phiếu thu chi garage (+ spec quyền và route), đăng ký trong module.
  - Verify: `bunx jest src/v2/modules/cashflow-vouchers-garage src/v2/core/file-attachments-core`

**Phase 3 Web**
- [ ] **A3.1.1** Shared `V2FormField`: switch không lặp nhãn (+ test).
- [ ] **A3.1.2** Shared `V2RadioCardGroup` `layout="inline"` + `optionsLayout` qua `V2FormField`/`V2FormGrid` (+ test, story Inline).
- [ ] **A3.1.3** Shared `V2PendingFilesField` (plop molecule, `maxFiles`, i18n VI/EN, story, test); lịch dùng lại.
- [ ] **A3.1.4** Shared `V2AttachmentsPanel` prop `maxFiles` (+ test). Nếu panel vượt 180 dòng thì tách phần tải lên ra file riêng.
- [ ] **A3.2.1** Core form: `columns`, `GarageCaseVoucherForm.layout.ts`, gom Phiếu DV vào partner, bỏ `paymentSlot`, slot `attachmentSlot`, `optionsLayout: "inline"` (+ cập nhật sections test, story 4 cột).
- [ ] **A3.3.0** Drawer: tab `Chuyển khoản & QR` cho tạo/sửa/xem, tự chuyển tab khi lỗi nằm ở QR, dấu báo lỗi trên tab (+ test: đổi tab giữ dữ liệu, lưu gửi đủ field `qr*`, close-confirm khi chỉ sửa QR).
- [ ] **A3.3.1** Module:
  - API files `garageCashflowFilesApi(id)`.
  - Drawer: `columns={4}`; tạo mới thì `V2PendingFilesField` rồi tải sau khi lưu; sửa thì `V2AttachmentsPanel maxFiles={3}`; tab xem có nhóm Đính kèm.
  - Test drawer.
  - Verify: `bunx vitest run src/v2/modules/cashflow-vouchers-garage src/v2/core/cases-garage/components/garage-case-vouchers src/v2/shared/components/molecules/{v2-form-field,v2-radio-card-group,v2-pending-files-field} src/v2/shared/components/organisms/v2-attachments-panel`

**Phase 4 QC A**
- [ ] **A4.1.1**
  - API: type:check + jest phần liên quan.
  - Web: type:check, eslint `--max-warnings=0`, `bun run test`, kiểm kích thước file.
- [ ] **A4.1.2** E2E staging:
  - G1: đếm 4–5 section, Phiếu DV nằm trong "Đối tượng và xe".
  - H5: công tắc chỉ có 1 nhãn; Số tiền, Ngày, Nội dung cùng hàng ở 1600px.
  - H5b: tab chính không còn nhóm QR; mở tab `Chuyển khoản & QR`, sửa số TK, quay lại tab chính rồi lưu → API nhận số TK mới. Cập nhật các bước QR cũ (H1–H4) để mở tab trước.
  - H6: tạo phiếu kèm 2 file → API list có 2; sửa phiếu thêm 1 → ô tải lên ẩn; gọi API tải file thứ 4 → 400; hủy phiếu ở `finally`.
- [ ] **A4.2.1** Knowledge sync:
  - SKILL module (web + api `cashflow-vouchers-garage`).
  - `standardize-drawer` (switch, radio inline, file chờ tải).
  - `erp-e2e-playwright`, `/sync-agents`.

---

## STORY B — Cấn trừ nhiều phiếu DV kèm số tiền

### Thiết kế
**DB.** Migration bảng `cashflow_voucher_case_splits_garage`:
- Cột: `id` uuid PK, `voucher_id` uuid → `cashflow_vouchers_garage(id)`, `case_id` uuid, `amount` numeric(18,2) > 0, `sort_order` int, `created_at`, `updated_at`, `is_deleted`.
- Unique (`voucher_id`, `case_id`) khi chưa xóa; index `case_id`.
- Không backfill. Phiếu cũ không có dòng tách thì chạy như cũ: toàn bộ số tiền cấn vào `case_id`.
- Rollback: `down()` xóa bảng.

**API** (`/erp-api-structure`: tách sub-service, không phình `GarageDebtsFlowService` 247 dòng)
- **DTO tạo/sửa:** `caseSplits?: { caseId: uuid; amount: number>0 }[]`.
  - Tối đa 20 dòng, không trùng `caseId`.
  - Tổng ≤ `amount` (kiểm ở service, sai thì 400).
  - Có `caseSplits` thì `caseId` của phiếu = phiếu DV đầu tiên, biển số mặc định theo phiếu DV đầu.
  - Gửi cả `caseId` lẫn `caseSplits` → 400.
- **`GarageVoucherCaseSplitService`** (mới):
  - `replace(manager, voucherId, splits)`: xóa mềm dòng cũ, ghi dòng mới.
  - `listForVoucher`.
  - `casesOf(voucher)`: dòng tách hoặc `[caseId]`.
- **Phân bổ:** `applyForVoucher` lập kế hoạch theo từng phiếu DV, dùng lại `planVoucherAllocation` với số tiền của dòng tách. Bên trả xác định riêng cho từng phiếu DV.
  - Gộp các thao tác phân bổ của mọi phiếu DV rồi khóa theo `debtId` tăng dần.
  - Idempotency key giữ dạng `voucher:{id}:{debtId}:{round}`.
  - Đảo phân bổ (sửa phiếu, hủy phiếu) vẫn đảo mọi dòng của phiếu như cũ.
- **Luồng ghi `GarageDebtsFlowService`:**
  - Tạo và sửa phiếu đều ghi dòng tách.
  - `resyncPayable` và sự kiện `voucherChanged` chạy cho mọi phiếu DV, gồm cả phiếu DV cũ lẫn mới khi sửa.
- **Mirror V1:**
  - Phiếu V1 `case_id` = phiếu DV đầu.
  - `mirrorSettlement` ghi mỗi phiếu DV một dòng `kgara_case_settlements`, đúng số tiền, id theo dòng tách. Phiếu không có dòng tách thì giữ một dòng như cũ.
  - Dòng thừa (phiếu DV bị bỏ khi sửa) bị xóa mềm. `recalcCaseDebt` cho mọi phiếu DV trước và sau.
  - `LegacyAllocationSyncService.coveredByNative` vẫn bỏ qua đúng các settlement đã có phân bổ NATIVE.
- **Đọc:** `GET :id` trả thêm `caseSplits: [{caseId, caseCode, licensePlate, amount}]`; danh sách giữ nguyên.
- **Spec:**
  - Unit: split service, planner nhiều phiếu DV, kiểm tổng vượt.
  - Integration (`garage-debts-flow.integration.spec.ts`):
    - Phiếu thu chia 2 phiếu DV → công nợ mỗi phiếu DV giảm đúng.
    - Phiếu chi chia 2 phiếu DV.
    - Sửa phiếu đổi dòng tách → đảo rồi áp lại.
    - Hủy phiếu → trả lại hết.
    - Tổng > số tiền → 400.
  - Mirror spec: 2 settlement, recalc 2 phiếu DV.
- **Smoke API** `test/smoke/garage-cashflow-v2.smoke.mjs`: thêm kịch bản chia 2 phiếu DV.

**Web**
- **Core `cases-garage`:**
  - Rule `garageVoucherCaseSplit.rule.ts`: tổng, phần còn lại, gợi ý số tiền dòng mới = min(còn phải thu/trả của phiếu DV, phần chưa chia), kiểm lỗi.
  - Rule chia nhanh (hàm thuần, cùng file rule):
    - `splitEvenly(total, n)`: chia đều số tiền phiếu cho n phiếu DV, làm tròn đồng, phần lẻ dồn vào dòng đầu để tổng đúng bằng số tiền phiếu.
    - `splitByRevenue(total, revenues)`: chia theo tỷ trọng doanh thu (tổng tiền có thuế `totalAmountWithTax` của từng phiếu DV), làm tròn theo phương pháp phần dư lớn nhất để tổng khớp. Tổng doanh thu = 0 thì không cho chọn (nút bị khóa, tooltip giải thích).
  - Molecule `GarageVoucherCaseSplitList`:
    - Mỗi dòng gồm: slot chọn phiếu DV, ô số tiền **sửa tay được**, doanh thu, còn nợ, nút xóa.
    - Thanh thao tác nhanh: "Chia đều" và "Theo tỷ trọng doanh thu" (hiện khi có ≥ 2 phiếu DV và đã nhập số tiền phiếu). Bấm là ghi đè số tiền các dòng; sau đó vẫn sửa tay từng dòng được.
    - Dòng có số tiền > còn nợ của phiếu DV thì cảnh báo vàng (không chặn, phần thừa xử lý như quy tắc trả dư hiện tại).
    - Nút "Thêm phiếu DV".
    - Dòng tổng "Đã chia X / Y", vượt thì báo đỏ.
    - Có i18n, story, test.
- **Module:**
  - Lookup phiếu DV trả thêm doanh thu (`totalAmountWithTax`), phải thu KH/BH, phải trả (API cases-garage đã có các field này, chỉ chưa map). Màn sửa phiếu cũ: `GET :id` trả `caseSplits` kèm doanh thu và còn nợ để nút chia nhanh dùng được.
  - Form hook dùng `caseSplits` thay `picked`, payload `caseSplits`.
  - Drawer đặt danh sách vào đầu "Đối tượng và xe".
  - Màn xem phiếu hiện danh sách phiếu DV kèm số tiền.
  - Modal phiếu DV và modal công nợ giữ 1 phiếu DV, không đổi.

### Tasks B
**Phase 1 DB**
- [ ] **B1.1.1** Migration `cashflow_voucher_case_splits_garage` (+ spec up/down); chạy trên `erp_greenway_staging` sau khi báo tên DB.
  - Verify: `bunx jest src/migrations/<ts>-create-cashflow-voucher-case-splits-garage.spec.ts`

**Phase 2 API**
- [ ] **B2.1.1** Entity + DTO `caseSplits` (+ dto spec) + đăng ký `data-source.ts`.
- [ ] **B2.1.2** `GarageVoucherCaseSplitService` (+ spec).
- [ ] **B2.2.1** Phân bổ nhiều phiếu DV trong `GarageVoucherAllocationService` (+ spec planner và service).
- [ ] **B2.2.2** `GarageDebtsFlowService` tạo/sửa/hủy với dòng tách, kiểm tổng, resync và notify mọi phiếu DV (+ integration spec).
- [ ] **B2.3.1** Mirror V1 nhiều settlement (+ spec mirror).
- [ ] **B2.3.2** `GET :id` trả `caseSplits` (+ mapper và query spec); smoke API.
  - Verify: `bunx jest src/v2/modules/debts-flow-garage src/v2/modules/cashflow-vouchers-garage`; `bun .agents/skills/erp-api-structure/scripts/scan-oversized-files.ts --strict`

**Phase 3 Web**
- [ ] **B3.1.1** Core rule chia phiếu DV: tổng, còn lại, kiểm lỗi, `splitEvenly`, `splitByRevenue` (+ test: tổng khớp sau làm tròn, phần lẻ, doanh thu 0, 1 dòng).
- [ ] **B3.1.2** Core molecule `GarageVoucherCaseSplitList` (+ test, story, i18n).
- [ ] **B3.2.1** Module: lookup kèm số còn nợ, DTO `caseSplits`, form hook, drawer (tạo/sửa/xem) (+ test).
  - Verify: `bunx vitest run src/v2/core/cases-garage/components/garage-case-vouchers src/v2/modules/cashflow-vouchers-garage`

**Phase 4 QC B**
- [ ] **B4.1.1**
  - API: type:check, jest liên quan, scanner.
  - Web: type:check, eslint, `bun run test`, kích thước file.
- [ ] **B4.1.2** E2E staging I1:
  - Tạo phiếu thu chia 2 phiếu DV → tổng còn phải thu từng phiếu DV giảm đúng số tiền.
  - V1 có 2 settlement.
  - Hủy → trở lại như trước.
  - Chia vượt số tiền → không lưu được (báo đỏ).
  - Bấm "Chia đều" rồi "Theo tỷ trọng doanh thu" → số tiền từng dòng đổi đúng và tổng = số tiền phiếu; sửa tay một dòng → lưu đúng số đã sửa.
- [ ] **B4.2.1** Knowledge sync:
  - SKILL `cashflow-vouchers-garage` (api + web), `debts-flow-garage`.
  - `erp-e2e-playwright`, `erp-e2e-api-smoke`, `/sync-agents`.

---

## Acceptance Criteria
- **A-AC1:** Công tắc "Phiếu dự kiến" chỉ còn một nhãn. Các form khác dùng switch cũng hết lặp.
- **A-AC2:** Radio Thu/Chi và Khách hàng/Bảo hiểm nằm ngang, cao khoảng một dòng.
- **A-AC3:**
  - Drawer ở xl: Số tiền, Ngày, Nội dung cùng một hàng.
  - Mobile: 1 cột.
  - Modal phiếu DV và modal công nợ giữ 2 cột.
- **A-AC4:** Phiếu DV nằm đầu "Đối tượng và xe". Tab chính không còn nhóm QR (xem A-AC6).
- **A-AC5:**
  - Đính kèm tối đa 3 file mỗi phiếu, cả khi tạo lẫn khi sửa. Server chặn file thứ 4 (400).
  - Phiếu hủy không thêm hay xóa được file.
  - Xem và tải file được ở chế độ xem.
- **B-AC1:** Tạo/sửa phiếu thu hoặc chi chọn được nhiều phiếu DV, mỗi phiếu DV một số tiền. Tổng ≤ số tiền phiếu, vượt thì chặn cả ở web và API.
- **B-AC1b:** Số tiền từng phiếu DV sửa tay được. Có 2 nút chia nhanh: chia đều và theo tỷ trọng doanh thu (tổng tiền có thuế). Sau khi chia, tổng khớp đúng số tiền phiếu tới từng đồng.
- **A-AC6:** Nhóm Chuyển khoản & QR nằm ở tab riêng khi tạo, sửa và xem. Đổi tab không mất dữ liệu. Lỗi ở tab QR thì tự chuyển sang tab đó.
- **B-AC2:** Công nợ V2 của từng phiếu DV giảm đúng số tiền đã chia, theo quy tắc KH/BH/NCC hiện tại. Sửa phiếu thì đảo rồi áp lại; hủy phiếu thì trả lại hết.
- **B-AC3:** Phía V1: phiếu V1 trỏ phiếu DV đầu; mỗi phiếu DV có một settlement đúng số tiền; công nợ V1 của mọi phiếu DV liên quan được tính lại.
- **B-AC4:** Phiếu cũ (1 phiếu DV, không có dòng tách) hoạt động như trước.
- **AC chung:** đạt `/erp-ui-structure` và `/erp-api-structure`:
  - Web: `.tsx` và `.hook.ts` < 180 dòng.
  - API: service dưới ngưỡng scanner.
  - Có test, stories cho component mới, i18n VI/EN.

Ngoài phạm vi: modal tạo phiếu ở phiếu DV và ở công nợ (vẫn 1 phiếu DV); bố cục bên trong nhóm QR; tự động chia tiền theo công nợ còn lại (chỉ có chia đều và theo doanh thu).

Rủi ro:
- Mirror V1 nhiều settlement có thể ảnh hưởng `LegacyAllocationSyncService`. Giảm rủi ro bằng spec mirror và integration spec, và chạy E2E trên staging trước.
- Đổi shared `V2FormField` switch và `V2AttachmentsPanel`: chạy toàn bộ vitest V2.

Consistency Check: đạt.

## Plane
- Cycle `a6daca06-cb2f-401d-b12c-0b1c242102f6` (2027-12-20 → 2027-12-31), module `garage-cashflow-v2`.
- Story A: KINDU-3124. Task: A2.1.1 3126, A2.1.2 3127, A2.1.3 3128, A3.1.1 3129, A3.1.2 3130, A3.1.3 3131, A3.1.4 3132, A3.2.1 3133, A3.3.0 3134, A3.3.1 3135, A4.1.1 3136, A4.1.2 3137, A4.2.1 3138.
- Story B: KINDU-3125. Task: B1.1.1 3139, B2.1.1 3140, B2.1.2 3141, B2.2.1 3142, B2.2.2 3143, B2.3.1 3144, B2.3.2 3145, B3.1.1 3146, B3.1.2 3147, B3.2.1 3148, B4.1.1 3149, B4.1.2 3150, B4.2.1 3151.
