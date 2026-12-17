# Thu chi garage V2: nhãn nhóm menu, tạo phiếu dự thu/dự chi, sửa ô Đối tượng bị cắt, xác nhận khi đóng drawer

Track: T1 (module đã ở V2) | Branch: `erp-master` (chỉ `erp-web`)
Plane: Story KINDU-3095, Task KINDU-3096..3104 (module `garage-cashflow-v2`, liên kết KINDU-3057)
Structure: `/erp-ui-structure` (+ `/standardize-drawer`). `/erp-api-structure`: N/A, API không đổi (đã kiểm: create DTO nhận `status: EXPECTED`, luật trạng thái `EXPECTED → PENDING/APPROVED/PAID/CANCELLED`, phiếu EXPECTED không trừ công nợ, đã có integration spec `garage-debts-flow.integration.spec.ts:339`).

## 🔎 Tiền lệ trên Plane
- KINDU-3057 (Done, nút chia đôi, danh bạ, QR) · KINDU-3043 (Done, gộp tab). Việc này là chỉnh tiếp trên đó → **tạo Story mới, liên kết 3057**.

## Context: trả lời 4 câu anh hỏi
1. **Menu không có nhãn nhóm**: `GarageCashflowListPage.actions.header.tsx` truyền `V2DropdownGroup` không có `groupLabel`; menu Hóa đơn có. Sửa: thêm nhãn.
2. **Tạo phiếu dự thu/dự chi**: API đã hỗ trợ, nhưng web chưa có lối vào. Form chưa gửi `status`, nên phiếu tạo ra luôn là PAID (thu) hoặc PENDING (chi). Trước đây phiếu dự chỉ sinh tự động, ví dụ "Dự thu hoàn tất phiếu dịch vụ".
3. **Gợi ý Đối tượng lấy theo logic nào**:
   - Nguồn: bảng `cashflow_partners_garage`. Lúc migrate đã nạp 201 đối tượng từ phiếu V2 cũ, và mỗi lần lưu phiếu thì bảng được ghi thêm.
   - Ô trống: hiện 8 đối tượng dùng nhiều nhất (`use_count`, sau đó `last_used_at`).
   - Khi gõ: tìm theo tên bỏ dấu (`LIKE %từ%`) hoặc theo số TK bắt đầu bằng chữ gõ. Kết quả khớp đầu số TK xếp trước.
   - "Anh Tú - GĐKD Greenway" và "Greenway Auto - Nam Sài Gòn" là tên đối tượng có sẵn trên các phiếu cũ.
   - **Lỗi bị cắt**: thân `DrawerSection` có `overflow-hidden` để làm hiệu ứng thu gọn, mà danh sách gợi ý nằm `absolute` bên trong nên bị xén. Thêm nữa, mỗi section có `backdrop-blur` nên tự tạo stacking context; dù bỏ cắt thì section phía sau vẫn đè lên danh sách.
4. **Xác nhận khi đóng**: `V2StandardDrawer` đã có `confirmOnClose`, và RoleDrawer đã có mẫu dùng (`dirty` + `requestClose` + `V2ConfirmModal`, key `v2.drawer.closeConfirm*`). Drawer thu chi chưa dùng.

## Quyết định thiết kế
- **Menu nút chia đôi**: nhóm "Tạo phiếu" gồm Tạo phiếu thu, Tạo phiếu chi, Tạo phiếu dự thu, Tạo phiếu dự chi. Nhóm "Tra cứu" gồm Xuất Excel (dùng lại key `groupLookup` sẵn có).
- **Phiếu dự**:
  - Draft có thêm `expected?: boolean`. `toGarageVoucherPayload` gửi `status: "EXPECTED"` khi bật.
  - Form có công tắc "Phiếu dự kiến (chưa phát sinh tiền)" ở nhóm Thông tin phiếu. Công tắc chỉ hiện khi tạo phiếu ở drawer thu chi (prop `allowExpected`), không hiện ở modal phiếu DV hay công nợ. Khi bật, ô Ngày có dòng gợi ý "ngày dự kiến thu/chi".
  - Sửa phiếu thì không đổi được trạng thái; chuyển sang phiếu thật bằng lệnh "Xác nhận đã thu/chi" sẵn có.
- **Sửa lỗi cắt** (shared `DrawerSection`, có lợi cho mọi ô thả xuống `absolute`):
  - Thân section chỉ `overflow-hidden` khi đang thu gọn hoặc đang chạy hiệu ứng. Mở xong (`onTransitionEnd`) thì `overflow-visible`.
  - Thẻ section có thêm `relative focus-within:z-10` để danh sách nổi trên section kế tiếp.
  - Section `fitViewportHeight` giữ nguyên `overflow-y-auto`.
- **Xác nhận khi đóng**:
  - Form hook tính `dirty` khi nháp, phiếu DV đã chọn hoặc QR khác bản ban đầu.
  - Hook QR (core) tự điền tài khoản công ty hoặc tự xóa ngân hàng lệch. Các lần này gọi `onChange(value, { auto: true })` để không tính là người dùng đã sửa.
  - Drawer hook có `requestClose`; nút Đóng ở footer, nút X và Esc (`confirmOnClose`) đều đi qua đó. Hộp xác nhận là `V2ConfirmModal` với key dùng chung `v2.drawer.closeConfirmTitle/Desc`, `closeWithoutSaving`, `continueEdit`.

## Acceptance Criteria
- AC-1: Menu nút chia đôi có nhãn nhóm "Tạo phiếu" và "Tra cứu" (VI/EN).
- AC-2: Tạo được phiếu dự thu và dự chi từ menu hoặc bằng công tắc: POST `status=EXPECTED`, bảng hiện Loại "Dự thu"/"Dự chi", không trừ công nợ.
- AC-3: Danh sách gợi ý Đối tượng hiện đủ, không bị section cắt hay section sau đè; thu gọn và mở section vẫn mượt.
- AC-4: Drawer tạo/sửa đã thay đổi mà bấm Đóng, X hoặc Esc thì hỏi xác nhận. Chưa đổi gì, hoặc đang xem, thì đóng ngay. Riêng việc tự điền tài khoản công ty không tính là thay đổi.
- AC-5: Đạt chuẩn `/erp-ui-structure`: `.tsx` và `.hook.ts` dưới 180 dòng, `modules → core → shared`, i18n VI+EN, không màu xanh dương, có test đi kèm.

## Tasks (erp-web)

### Phase 3 — Web
- [ ] **3.1.1 Nhãn nhóm menu header** — P1
  - Files: [MODIFY] `modules/cashflow-vouchers-garage/pages/garage-cashflow-list/GarageCashflowListPage.actions.header.tsx` (+ `.test.tsx`), `locales/garageCashflow.vi.ts|en.ts` (`actions.groupCreate`, `createExpectedReceipt`, `createExpectedPayment`)
  - DoD: 2 nhóm có `groupLabel`, đủ 4 mục tạo phiếu; test kiểm nhãn nhóm và lệnh gọi `openCreate(type, expected)`. (AC-1, AC-2)
  - Verify: `bunx vitest run src/v2/modules/cashflow-vouchers-garage/pages`
- [ ] **3.2.1 Core: nháp có `expected`, payload `status`, công tắc trong form** — P0
  - Files: [MODIFY] `core/cases-garage/components/garage-case-vouchers/garageCaseVoucherDraft.helper.ts`, `garage-case-voucher-form/GarageCaseVoucherForm.fields.ts` + `.tsx` (prop `allowExpected`), `garageCaseVouchers.locale.ts` (VI/EN)
  - DoD: `toGarageVoucherPayload({expected:true})` có `status:"EXPECTED"`; công tắc chỉ hiện khi `allowExpected`; test helper và form. (AC-2)
  - Verify: `bunx vitest run src/v2/core/cases-garage/components/garage-case-vouchers`
- [ ] **3.2.2 Module: drawer mở sẵn chế độ dự, gửi status** — P0
  - Files: [MODIFY] `drawers/garage-cashflow-drawer/GarageCashflowDrawer.type.ts` (`expected?`), `.hook.ts`, `.form.hook.ts`, `.body.tsx` (`allowExpected` khi CREATE), `GarageCashflowListPage.hook.ts` (`openCreate(type, expected)`), `api/dtos/garageCashflow.dto.ts`
  - DoD: mở từ "Tạo phiếu dự chi" thì nháp là PAYMENT + expected; payload tạo có `status:"EXPECTED"`; test drawer. (AC-2)
  - Verify: `bunx vitest run src/v2/modules/cashflow-vouchers-garage/drawers`
- [ ] **3.3.1 DrawerSection không cắt ô thả xuống** — P0
  - Files: [MODIFY] `shared/components/molecules/v2-drawer-section/DrawerSection.tsx` (+ `.test.tsx`)
  - DoD: đang mở thì thân section `overflow-visible`; thu gọn hoặc đang chạy hiệu ứng thì `overflow-hidden`; thẻ section có `relative focus-within:z-10`; các test cũ vẫn PASS. (AC-3)
  - Verify: `bunx vitest run src/v2/shared/components/molecules/v2-drawer-section`
- [ ] **3.4.1 Core QR: đánh dấu thay đổi tự động** — P1
  - Files: [MODIFY] `core/cashflow-vouchers/components/organisms/cashflow-payment-qr/CashflowPaymentQrSection.type.ts`, `.hook.ts` (+ test)
  - DoD: lúc tự điền hoặc tự xóa, `onChange` nhận `{ auto: true }`; thao tác của người dùng thì không có cờ này. (AC-4)
  - Verify: `bunx vitest run src/v2/core/cashflow-vouchers/components/organisms/cashflow-payment-qr`
- [ ] **3.4.2 Drawer: dirty + xác nhận khi đóng** — P0
  - Files: [MODIFY] `GarageCashflowDrawer.form.hook.ts` (`dirty`, `changeQr(next, meta)`), `GarageCashflowDrawer.hook.ts` (`requestClose`, `showDiscardConfirm`), `GarageCashflowDrawer.tsx` (`confirmOnClose`, footer Đóng → `requestClose`, `V2ConfirmModal`), `components/garage-cashflow-payment-qr/GarageCashflowPaymentQr.tsx` (chuyển tiếp meta), `GarageCashflowDrawer.test.tsx`
  - DoD: test 3 trường hợp: (a) chưa sửa thì đóng ngay, kể cả phiếu thu đã tự điền tài khoản công ty; (b) đã sửa thì hộp xác nhận hiện, bấm "Tiếp tục chỉnh sửa" vẫn giữ drawer; (c) bấm "Đóng không lưu" thì đóng. (AC-4)
  - Verify: `bunx vitest run src/v2/modules/cashflow-vouchers-garage/drawers/garage-cashflow-drawer`

### Phase 4 — QC
- [ ] **4.1.1 type:check, lint, vitest V2 toàn bộ** (`bun run type:check`, eslint `--max-warnings=0` trên file đã sửa, `bun run test`); kiểm kích thước file theo `code-quality-audit`. (AC-5)
- [ ] **4.1.2 E2E `garage-cashflow-v2.e2e.mjs` trên staging** (xác nhận `current_database()` trước). Thêm:
  - H1: menu có nhãn "Tạo phiếu" và "Tra cứu".
  - H2: "Tạo phiếu dự chi" → lưu → `status=EXPECTED`, bảng hiện "Dự chi" → hủy phiếu.
  - H3: danh sách gợi ý không bị che (`elementFromPoint` tại gợi ý cuối trả về đúng gợi ý đó).
  - H4: sửa số tiền rồi bấm Đóng → hộp xác nhận → "Tiếp tục chỉnh sửa" → "Đóng không lưu"; mở drawer không sửa gì rồi Đóng → không hỏi.

  (AC-1..4)
- [ ] **4.2.1 Knowledge sync**: SKILL `cashflow-vouchers-garage` (web), `standardize-drawer` (`v2-drawer.md`: `DrawerSection` không cắt ô thả xuống), `erp-e2e-playwright`; chạy `/sync-agents` và `--check`.

## Truy vết AC → Task
AC-1 → 3.1.1, 4.1.2 | AC-2 → 3.1.1, 3.2.1, 3.2.2, 4.1.2 | AC-3 → 3.3.1, 4.1.2 | AC-4 → 3.4.1, 3.4.2, 4.1.2 | AC-5 → 4.1.1

Ngoài phạm vi: modal tạo phiếu ở phiếu DV và công nợ (không có phiếu dự, không thêm xác nhận đóng); đổi trạng thái phiếu dự sang thật (đã có lệnh); API.
Rủi ro: `DrawerSection` dùng ở khoảng 128 file. Thay đổi chỉ khác lúc section đang mở; nội dung vốn vừa khung nên không lộ thêm gì, chỉ ô thả xuống `absolute` là được hiện đủ. Sẽ chạy toàn bộ vitest V2 và E2E.
Consistency Check: đạt.

## ⏸️ Session Checkpoint
- 2026-12-04: Phase 3 (Web) và Phase 4 QC xong (KINDU-3095, task 3096–3104). type:check sạch; eslint `--max-warnings=0` sạch trên file đã sửa; vitest V2 937 file / 4422 test, 1 fail không liên quan (`App.imotorbike`, chạy riêng 5/5 PASS); E2E `garage-cashflow-v2` 22/22 PASS trên `erp_greenway_staging` (phiếu thử đã hủy). Knowledge sync xong. Chưa commit/push (chờ anh yêu cầu).
