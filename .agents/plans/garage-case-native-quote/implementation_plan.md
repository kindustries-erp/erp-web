# Nhập thông tin báo giá (quoteDetail) cho phiếu dịch vụ nhập tay: Kế Hoạch Triển Khai (erp-api + erp-web)

Phiếu dịch vụ nhập tay (NATIVE) nhập được đầu phiếu báo giá: thông tin xe và khách, bảo hiểm, hoa hồng, chiết khấu cả phiếu, chi phí ngoài phiếu. Server tính các số suy ra. Phiếu, tờ báo giá và lãi gộp đúng như phiếu KGara.

Track: N/A (module đã ở V2)
Structure: /erp-api-structure + /erp-ui-structure
Consistency Check: đạt
Plane: Story KINDU-3750 · Module garage-case-native-quote · Cycle 2026-W50 · Task: 1.1.1=3751, 1.1.2=3752, 1.1.3=3753, 1.2.1=3754, 1.2.2=3755, 2.1.1=3756, 2.1.2=3757, 2.1.3=3764, 2.2.1=3758, 2.2.2=3759, 2.2.3=3760, 3.1.1=3761, 3.1.2=3762, 3.2.1=3763
RequestFeedback: false (anh đã OK 2026-12-08)

## 🔎 Tiền lệ trên Plane
- KINDU-3749 · Cancelled (2026-12-08) · Quyết định: tạo mới có liên kết. Không làm sổ nợ cho phiếu NATIVE.

## 📝 Spec

**Phạm vi:** chỉ phiếu NATIVE, khi tạo và khi sửa.

| Nhóm | Người dùng nhập | Server tính |
|---|---|---|
| Xe & khách | customerAddress, taxCode, driverName, engineNumber, odometerKm, previousOdometerKm | customerPhone (từ SĐT đầu phiếu) |
| Bảo hiểm | isInsuranceVehicle, insurerReceivableAmount (BH trả, sau thuế), deductibleAmount, penaltyAmount | afterPenaltyAmount, customerReceivableAmount |
| Hoa hồng | insurerCommissionAmount + assessorName, brokerCommissionAmount + brokerName, generalCommissionAmount | kgaraCommissionAmount = HH chung |
| Chiết khấu & chi phí ngoài | discountRate hoặc discountAmount, externalPartsCost, outsourceLaborCost | preTaxAmount, goodsTotalAmount, totalPayableAmount, vatAmount, hasVatInvoice |

**Ngoài phạm vi:** sổ nợ cho phiếu NATIVE (`debts_garage` vẫn chỉ dựng từ `kgara_cases`); sửa quoteDetail của phiếu KGARA_SYNC (chỉ đọc, gửi thì 400).

**Quy tắc tính (đã chốt):**
- Trước thuế = Σ amountBeforeTax các dòng còn hiệu lực. Chiết khấu: có % thì số tiền = trước thuế × %; chiết khấu ≤ trước thuế (400).
- Sau chiết khấu = trước thuế − chiết khấu = doanh thu.
- Tổng có thuế = Σ amountWithTax × (sau chiết khấu ÷ trước thuế), chia chiết khấu theo tỷ lệ dòng. VAT = tổng có thuế − sau chiết khấu.
- BH trả nhập thẳng, ≤ tổng có thuế. Khách trả = tổng − BH trả. Sau chế tài = max(0, sau chiết khấu − khấu trừ − chế tài).
- Chi phí = Σ partsCost + phụ tùng ngoài phiếu + gia công thuê ngoài + HH môi giới + HH giám định + HH chung; chỉ ghi nhận khi Hoàn thành (`recognizeResult`).
- Khấu trừ, chế tài, HH giám định, BH trả chỉ hợp lệ khi isInsuranceVehicle. Tiền và số km ≥ 0.

**Tiêu chí chấp nhận**
- AC-1: tạo/sửa phiếu NATIVE có `quote` thì lưu vào `quote_detail`; không gửi field = giữ, `null` = xóa.
- AC-2: luật kiểm tra như trên, sai thì 400.
- AC-3: sửa dòng hoặc đổi trạng thái thì tính lại số tự tính, insurer/customer receivable, VAT, cost, kgaraCommissionAmount.
- AC-4: phiếu KGARA_SYNC gửi `quote` thì 400.
- AC-5: web có section "Thông tin báo giá" ở chế độ Nhập liệu, nhập được khi tạo và sửa; phiếu KGara chỉ xem.
- AC-6: chế độ Xem phiếu hiện đúng số của phiếu NATIVE.
- AC-7: chiết khấu cả phiếu giảm tổng phải thu và doanh thu đúng công thức.
- AC-8: chi phí phiếu NATIVE gồm đủ các khoản trên.

| AC | Task | Verification |
| :--- | :--- | :--- |
| AC-1 | 1.1.1, 1.2.1, 1.2.2, 2.1.3 | jest DTO/service/controller, vitest draft helper |
| AC-2 | 1.1.2, 2.1.2 | spec helper API + web |
| AC-3 | 1.1.2, 1.1.3, 1.2.1 | spec totals + service |
| AC-4 | 1.2.1, 1.2.2, 2.1.2 | spec controller |
| AC-5 | 2.2.1–2.2.3, 3.1.1 | vitest component + E2E |
| AC-6, AC-7, AC-8 | 1.1.2, 1.1.3, 3.1.1 | spec + E2E |

## 🏛️ Thiết kế kỹ thuật

```mermaid
graph LR
  W[Web: GarageCaseEntryQuote] -->|POST/PATCH cases-garage + quote| A[CaseCommandService]
  A --> G{origin}
  G -->|KGARA_SYNC| X[400]
  G -->|NATIVE| M[gộp quote vào quote_detail]
  M --> R[CaseLineWriter.recompute]
  R --> H[computeNativeQuote + computeCaseTotals]
  H --> DB[(cases_garage)]
```

- Contract: `CreateCaseDto`/`UpdateCaseDto` thêm `quote?: CaseQuoteInputDto | null`. Response giữ nguyên (`quoteDetail` đã trả).
- Không migration (cột đã có). Rollback: revert commit.

## 📋 Task Breakdown

### Phase 1: API (erp-api)
- [x] **1.1.1 DTO `CaseQuoteInputDto`** · `[NEW] dto/case-quote-input.dto.ts`, `[MODIFY] dto/case-write.dto.ts` · Verify: `bunx jest src/v2/modules/cases-garage/dto`
- [x] **1.1.2 `computeNativeQuote` + luật kiểm tra** · `[NEW] helpers/case-native-quote.helper.ts` + spec · Verify: `bunx jest src/v2/modules/cases-garage/helpers/case-native-quote.helper.spec.ts`
- [x] **1.1.3 `computeCaseTotals` nhận phần báo giá** · `[MODIFY] helpers/case-totals.helper.ts` + spec · Verify: `bunx jest src/v2/modules/cases-garage/helpers/case-totals.helper.spec.ts`
- [x] **1.2.1 Ghi `quote` khi tạo/sửa, tính lại khi recompute** · `[MODIFY] services/case-command.service.ts`, `services/case-line-writer.service.ts` · Verify: `bunx jest src/v2/modules/cases-garage/services`
- [x] **1.2.2 Spec controller (AC-1, AC-4)** · `[MODIFY] controllers/cases-garage-commands.controller.spec.ts` · Verify: `bunx jest src/v2/modules/cases-garage/controllers/cases-garage-commands`

### Phase 2: Web (erp-web)
- [x] **2.1.1 Type `GarageCaseQuotePayload`** · `[MODIFY] src/v2/core/cases-garage/cases/garageCaseWrite.type.ts` · Verify: `bunx tsc --noEmit`
- [x] **2.1.2 Helper nháp báo giá** · `[NEW] garage-case-entry/garageCaseEntryQuote.helper.ts` + test · Verify: vitest file
- [x] **2.1.3 Gắn `quote` vào nháp và kế hoạch lưu** · `[MODIFY] garage-case-entry/garageCaseEntryDraft.helper.ts` + test · Verify: vitest file
- [x] **2.2.1 Component `GarageCaseEntryQuote`** · `[NEW] garage-case-entry/garage-case-entry-quote/` · Verify: vitest thư mục
- [x] **2.2.2 Ghép vào `GarageCaseEntryView` + locale VI/EN** · `[MODIFY] GarageCaseEntryView.tsx`, `garageCaseEntry.locale.ts` · Verify: vitest garage-case-entry-view
- [x] **2.2.3 Nối `onQuoteChange` ở tầng module** · `[MODIFY] modules/cases-garage/...` · Verify: `bunx tsc --noEmit`

### Phase 3: QC
- [x] **3.1.1 E2E `e2e/garage-cases-v2-entry.e2e.mjs`**: tạo phiếu NATIVE có bảo hiểm, chiết khấu 10%, hoa hồng → lưu → mở lại đúng số → Xem phiếu đúng BH trả / KH trả / tổng.
- [ ] **3.1.2 Final gate**: commit → pull --rebase → push từng repo → CI xanh.
- [x] **3.2.1 Skill**: `cases-garage` (erp-api), `garage-cases` (erp-web).

## ⏸️ Session Checkpoint
- **Active Task**: `3.1.2` (chờ anh cho commit/push)
- **Tiến độ chi tiết**: Code + test + skill xong. E2E garage-cases-v2-entry 23/23 PASS trên erp_greenway_staging (DB test thiếu migration customer_id).
- **Hành động tiếp theo khi Resume**: Task 3.1.2 khi anh yêu cầu commit/push
