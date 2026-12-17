# Drawer công nợ theo xe: tách Khách hàng / Bảo hiểm và danh sách phiếu thu: Kế hoạch triển khai (erp-api + erp-web)

Drawer nhóm công nợ (ví dụ `/cashflow-garage?tab=receivable&group=vehicle:71A29087`) hiện chỉ có 3 cột tiền gộp và không có cách xem phiếu thu. Plan này thêm hai thứ:
- số **phải thu, đã thu, còn phải thu** tách riêng cho **khách hàng** và **bảo hiểm**, ở cả phần đầu drawer lẫn từng phiếu dịch vụ;
- tab **Phiếu thu** để admin xem các phiếu thu của xe (hoặc của một phiếu dịch vụ) và mở chi tiết từng phiếu.

Trạng thái: **Bản nháp chờ review**, chưa có `OK`
RequestFeedback: true
Track: T1
Structure: /erp-api-structure + /erp-ui-structure (+ /standardize-table, /standardize-drawer)
Consistency Check: đạt (xem mục Kiểm tra chéo)
Plane: chưa tạo (chờ OK)
Plan liên quan: `erp-api/.agents/plans/native-case-receivable-debt/implementation_plan.md` (sinh nợ cho phiếu V2). Plan đó làm trước thì màn hình này mới có dữ liệu của phiếu V2.

## 🔎 Tiền lệ trên Plane

- Không thấy task nào về tách cột KH/BH hay danh sách phiếu thu trong drawer công nợ (đã tìm "công nợ phiếu dịch vụ", "dự thu").
- KINDU-3495 (`[garage-tabs-regroup] 3`): Dự thu/dự chi hiện trên tab Phiếu thu chi. Đây là mẫu về badge trạng thái.
- **Quyết định đề xuất:** tạo mới.

## 🧭 Hiện trạng (đã kiểm bằng code)

**Web:** `src/v2/modules/debts-garage/drawers/debt-group-drawer/`
- `DebtGroupDrawer.tabs.tsx`: các tab Phải thu, Phải trả, Liên quan; menu dòng chỉ có "Tạo phiếu thu/chi".
- `DebtGroupCasesTable.tsx` dùng `buildDebtCaseColumns`, gồm `debtCaseTable.columns.tsx` và `debtMoneyColumns` (`src/v2/core/debts/components/organisms/debt-table/debtTable.amounts.tsx`). Cột tiền chỉ có Phát sinh, Đã thanh toán, Còn nợ.
- `DebtPartyAmounts` (core/debts) chỉ hiện số còn nợ KH và BH.
- `V2StandardTable` **không hỗ trợ nhóm header** (header nhiều tầng) và **không có dòng mở rộng** (đã grep `headerGroup|columnGroup|subRows|expandable`: không có), nên phải dùng các cột phẳng.

**API:** `src/v2/modules/cashflow-garage/`
- `GET api/v2/cashflow-garage/debts/customers/cases` → `DebtGroupDetailService.findGroupCases`. SQL ở `helpers/debt-group-ledger.helper.ts` (`amountColumns`) và `helpers/debt-group.sql.ts` (`PARTY_BALANCE_COLUMNS`). Theo bên mới chỉ có `customer_balance` và `insurer_balance`.
- Chưa có endpoint nào liệt kê phiếu thu theo nhóm hoặc theo phiếu dịch vụ.
- `GET cases-garage/:id/settlements` đọc `kgara_case_settlements` (dữ liệu KGara, `legacy.settlementDetails`), nên sẽ không có dữ liệu với phiếu V2.

**Nguồn sự thật cho phần đã thu:** `debts_garage.settled_amount` = tổng `debt_allocations_garage` chưa đảo (`AbstractDebtSettlementService`). Phiếu thu nối với nợ qua `debt_allocations_garage.voucher_id`.

## 📝 Spec

**Mục tiêu:** nhìn drawer của xe là biết khách và bảo hiểm mỗi bên phải thu bao nhiêu, đã thu bao nhiêu, còn bao nhiêu (cho từng phiếu dịch vụ và cho cả xe), và mở được từng phiếu thu.

**Phạm vi:** tab Phải thu của drawer nhóm (mọi cách gộp: xe, khách, đối tượng); tab mới Phiếu thu; API bổ sung số theo bên và danh sách phiếu thu.

**Ngoài phạm vi:** tab Phải trả (làm sau theo cùng mẫu, xem Q4); bảng danh sách ngoài trang; sinh nợ cho phiếu V2 (plan liên quan).

**Tiêu chí chấp nhận:**
- `AC-1`: phần đầu tab Phải thu có bảng nhỏ 2 dòng **Khách hàng / Bảo hiểm** × 3 cột **Phải thu / Đã thu / Còn phải thu**. KH + BH = các thẻ tổng.
- `AC-2`: mỗi dòng phiếu dịch vụ có các cột: Tổng phải thu · Đã thu · Còn phải thu · KH phải thu · KH đã thu · KH còn · BH phải thu · BH đã thu · BH còn. Dòng tổng cộng đúng; mỗi cột lọc và sắp xếp được phía server.
- `AC-3`: tab **Phiếu thu** liệt kê phiếu thu của nhóm. Cột: Mã phiếu, Ngày, Phiếu DV, Bên trả (KH/BH), Trạng thái, Số tiền, Đã trừ vào nợ, Chưa trừ, Sao kê. Có dòng tổng.
- `AC-4`: menu dòng phiếu dịch vụ có **Xem phiếu thu** → chuyển sang tab Phiếu thu, lọc theo phiếu đó (chip bỏ lọc). Bộ lọc đồng bộ lên URL (`receiptCase=<caseId>`).
- `AC-5`: bấm mã phiếu thu thì mở `GarageCashflowDrawer` ở chế độ `VIEW`.
- `AC-6`: phiếu thu không gắn phiếu DV nhưng cùng biển số vẫn hiện, ghi "Chưa gắn phiếu DV". Phiếu Dự thu và phiếu Hủy hiện kèm badge, không tính vào Đã thu (theo Q2, Q3).
- `AC-7`: đúng với phiếu KGara lẫn phiếu V2. Tổng "Đã trừ vào nợ" của tab Phiếu thu = tổng "Đã thu" của tab Phải thu.

| AC | Task | Verification |
|---|---|---|
| AC-1, AC-2, AC-7 | 2.1.1–2.1.3, 3.1.1–3.1.3 | jest SQL/mapper, vitest columns |
| AC-3, AC-6, AC-7 | 2.2.1–2.2.3, 3.2.1–3.2.3 | jest service, vitest table |
| AC-4, AC-5 | 3.3.1, 3.3.2 | vitest drawer |
| AC-1…AC-7 | 4.1.1 | E2E Playwright |

## ⚠️ User Review Required

- API chỉ **cộng thêm** trường mới (`customerTotal`, `customerPaid`, `insurerTotal`, `insurerPaid`) và một endpoint mới, không có breaking change.
- Thêm 6 cột làm bảng rộng ra; bảng đã cuộn ngang. Đề xuất mặc định hiện cả 6 trong drawer.

## ❓ Open Questions

- [ ] **Q1** Tab Phiếu thu là tab riêng ngang hàng Phải thu/Phải trả (**đề xuất**)? Hay là một khu bên dưới bảng phiếu trong tab Phải thu?
- [ ] **Q2** Phiếu Dự thu (`EXPECTED`) và phiếu Hủy (`CANCELLED`): hiện kèm badge, không tính tiền (**đề xuất**)? Hay ẩn hẳn?
- [ ] **Q3** Phiếu thu chưa gắn phiếu DV nhưng cùng biển số: hiện để admin biết còn tiền chưa trừ (**đề xuất**)?
- [ ] **Q4** Tab Phải trả có làm luôn cột NCC/Hoa hồng và tab Phiếu chi theo cùng mẫu không, hay để đợt sau?
- [ ] **Q5** Thứ tự làm so với plan sinh nợ cho phiếu V2. Đề xuất: làm sinh nợ trước.

## 🏛️ Thiết kế kỹ thuật

### Sơ đồ component và luồng dữ liệu

```mermaid
graph TD
  D[DebtGroupDrawer] --> H["Header: 3 thẻ tổng + DebtPartyAmounts (biến thể chi tiết KH/BH)"]
  D --> T1["Tab Phải thu: DebtGroupCasesTable (+6 cột KH/BH)"]
  D --> T2[Tab Phải trả: giữ nguyên]
  D --> T3["Tab Phiếu thu (MỚI): DebtGroupReceiptsTable"]
  D --> T4[Tab Liên quan: giữ nguyên]
  T1 -- "Xem phiếu thu (caseId)" --> T3
  T3 -- "click mã phiếu" --> V["GarageCashflowDrawer (VIEW)"]
  T1 & H -->|"GET debts/customers/cases"| A1[(debts_garage)]
  T3 -->|"GET debts/customers/receipts (MỚI)"| A2[("cashflow_vouchers_garage<br/>+ debt_allocations_garage<br/>+ cashflow_voucher_case_splits_garage")]
```

### Contract API 1: số theo bên (sửa `amountColumns`)

Thêm vào cả 3 truy vấn của `debt-group-ledger.helper.ts` (danh sách nhóm, phiếu của nhóm, bảng phụ) để tổng luôn khớp nhau:

| Trường (camelCase) | Cột SQL | Biểu thức |
|---|---|---|
| `customerTotal` | `customer_total` | `SUM(CASE WHEN d.party_type='CUSTOMER' THEN d.original_amount ELSE 0 END)` |
| `customerPaid` | `customer_paid` | `SUM(CASE WHEN d.party_type='CUSTOMER' THEN d.settled_amount ELSE 0 END)` |
| `insurerTotal` | `insurer_total` | tương tự với `INSURER` |
| `insurerPaid` | `insurer_paid` | tương tự với `INSURER` |
| `customerBalance` / `insurerBalance` | đã có | |

Thêm vào `COLUMNS` và `summaryColumns` của `DebtGroupDetailService` và `DebtGroupQueryService`. DTO `DebtAmounts` (`dto/debt-group-row.dto.ts`) và mapper `toAmounts` thêm 4 trường.

Lưu ý: `paidAmount` của nhóm hiện dùng `LEDGER_COUNTED_PAID_SQL`; với phải thu biểu thức này bằng `settled_amount`, nên KH đã thu + BH đã thu = Đã thu.

### Contract API 2: `GET api/v2/cashflow-garage/debts/customers/receipts`

**Query:** `groupBy` (vehicle|customer|party), `groupKey`, `caseId?`, `page`, `pageSize`, `search`, `sort`, `column_filters`, `summary_keys`. Quyền `GARAGE_DEBTS.READ`, chi nhánh qua `@ErpBranchId()`.

**Phiếu thu được lấy** (`voucher_type='RECEIPT'`, chưa xóa) nếu thỏa một trong ba điều kiện:
- (a) `v.case_id` thuộc các case của nhóm. Tập case lấy từ `ledgerSource` với cùng `groupKey`, cùng điều kiện với bảng phiếu.
- (b) có dòng trong `cashflow_voucher_case_splits_garage` trỏ tới các case đó.
- (c) chỉ khi `groupBy=vehicle`: `v.case_id IS NULL` và `UPPER(TRIM(v.license_plate)) = groupKey`.

Có `caseId` thì chỉ lấy phiếu thỏa (a) hoặc (b) với đúng case đó.

**Dòng trả về:**
```ts
interface DebtGroupReceiptRow {
  voucherId: string;
  voucherCode: string;
  transDate: string | null;
  status: string;            // EXPECTED | APPROVED | PAID | CANCELLED ...
  payerType: 'KH' | 'BH';
  amount: number;
  caseIds: string[];
  caseCodes: string[];
  allocatedAmount: number;   // phân bổ chưa đảo vào các khoản nợ của NHÓM
  unallocatedAmount: number; // amount − tổng phân bổ chưa đảo của PHIẾU (mọi khoản nợ)
  bankLinked: boolean;       // cashflow_management_id hoặc erp_bank_transaction_id không null
  paymentContent: string | null;
}
```

**Dòng tổng:** `amount`, `allocatedAmount`, `unallocatedAmount` (phiếu Hủy và Dự thu không cộng vào `amount`, theo Q2).

**Cách tách file:** service `debt-group-receipts.service.ts` kế thừa `AbstractDebtQueryService`; SQL trong `helpers/debt-group-receipts.sql.ts`.

### Web: state và data fetching

- Query key: `debtsGarageKeys.receipts(direction, groupBy, groupKey, caseId, query)`.
- Hook `useDebtGroupReceipts` (react-query); chỉ bật khi tab Phiếu thu đang mở.
- `receiptCase` nằm trong `DebtGroupDrawer.hook.ts`, đọc và ghi qua `useGarageDebtsDrawerParams` (URL `receiptCase`).
- Mở phiếu thu: dùng lại `GarageCashflowDrawer` (`mode: GarageCashflowDrawerMode.VIEW`, `voucherId`), mở chồng như luồng "Tạo phiếu thu" hiện có.

### Web: quy tắc UI

- Cột tiền tạo bằng `debtAmountColumn` sẵn có; nhãn ngắn (KH phải thu, KH đã thu, KH còn…) kèm tooltip đầy đủ.
- Trạng thái phiếu thu hiển thị bằng `V2Badge`; Sao kê hiển thị icon có hoặc không.
- i18n VI và EN, key `v2.debtsGarage.groupDrawer.*` và `v2.debts.fields.*`. Không dùng màu `blue-*`. File `.tsx` dưới 180 dòng.

### Bảo mật và đồng thời

- Chỉ đọc. Endpoint mới lọc chi nhánh như `customers/cases`.
- `groupBy` qua `assertGroupBy`; mọi SQL là hằng trong code, tham số bind.

### Rollback

Revert commit. Không đổi schema và không ghi dữ liệu.

## 📋 Task Breakdown 3 cấp & DoD

### Phase 1: DB

- [ ] **Task 1.1.1: Kiểm index phục vụ truy vấn phiếu thu**
  - **Phân hệ**: `DB` | **Ưu tiên**: `P1`
  - **DoD**: có index cho `cashflow_vouchers_garage(case_id)`, `debt_allocations_garage(voucher_id)` và bảng chia phiếu theo `case_id`. Nếu thiếu thì ghi lại để đề xuất migration riêng. Báo `current_database()`.
  - **Verification**: `EXPLAIN` chỉ đọc trên DB local.

### Phase 2: API (erp-api, `src/v2/modules/cashflow-garage/`)

- [ ] **Task 2.1.1: Cột tổng và đã thu theo bên**
  - **Phân hệ**: `API` | **Ưu tiên**: `P0`
  - **Files**: `[MODIFY]` `helpers/debt-group.sql.ts`
  - **DoD**: có `PARTY_AMOUNT_COLUMNS` (customer/insurer total, paid).
  - **Verification**: `bunx jest debt-group`

- [ ] **Task 2.1.2: Gắn vào truy vấn, DTO và mapper**
  - **Files**: `[MODIFY]` `helpers/debt-group-ledger.helper.ts`, `helpers/debt-group-row.mapper.ts`, `dto/debt-group-row.dto.ts`
  - **DoD**: 3 truy vấn trả 4 trường mới; mapper chuyển sang số.
  - **Verification**: `bunx jest debt-group-row`

- [ ] **Task 2.1.3: Lọc, sắp xếp và dòng tổng cho cột mới**
  - **Files**: `[MODIFY]` `services/debt-group-detail.service.ts`, `services/debt-group-query.service.ts`
  - **DoD**: `COLUMNS` và `summaryColumns` có 4 khóa mới.
  - **Verification**: `bunx jest debt-group-detail`

- [ ] **Task 2.2.1: SQL phiếu thu của nhóm**
  - **Files**: `[NEW]` `helpers/debt-group-receipts.sql.ts` (+ spec)
  - **DoD**: phạm vi (a)(b)(c), lọc theo `caseId`, `allocatedAmount` và `unallocatedAmount` đúng; phiếu chia cho nhiều xe chỉ tính phần trừ vào nhóm đang xem.
  - **Verification**: `bunx jest debt-group-receipts.sql`

- [ ] **Task 2.2.2: Service và DTO danh sách phiếu thu**
  - **Files**: `[NEW]` `services/debt-group-receipts.service.ts` (+ spec), `[NEW]` `dto/debt-group-receipt-row.dto.ts`
  - **DoD**: phân trang, sắp xếp, tìm kiếm và dòng tổng theo `AbstractDebtQueryService`.
  - **Verification**: `bunx jest debt-group-receipts`

- [ ] **Task 2.2.3: Endpoint `GET debts/customers/receipts`**
  - **Files**: `[MODIFY]` `controllers/debts-garage.controller.ts`, `cashflow-garage.module.ts`
  - **DoD**: quyền `GARAGE_DEBTS.READ`, lọc chi nhánh, có mô tả Swagger.
  - **Verification**: `bunx jest debts-garage.controller`

### Phase 3: Web (erp-web)

- [ ] **Task 3.1.1: Type 4 trường mới**
  - **Files**: `[MODIFY]` `src/v2/core/debts/domain/…` (type `DebtAmounts` / `DebtGroupCaseRow`), `src/v2/modules/debts-garage/api/dtos/debtsGarage.dto.ts`
  - **Verification**: `bunx tsc --noEmit`

- [ ] **Task 3.1.2: Cột KH/BH cho bảng phiếu tab Phải thu**
  - **Files**: `[MODIFY]` `src/v2/core/debts/components/organisms/debt-table/debtTable.amounts.tsx`, `debtCaseTable.columns.tsx`
  - **DoD**: `RECEIVABLE` hiện 3 cột tổng (đổi nhãn Tổng phải thu, Đã thu, Còn phải thu) và 6 cột KH/BH; `PAYABLE` giữ nguyên. Có test cho cột.
  - **Verification**: `bunx vitest related src/v2/core/debts/components/organisms/debt-table/debtCaseTable.columns.tsx --run`

- [ ] **Task 3.1.3: `DebtPartyAmounts` biến thể chi tiết**
  - **Files**: `[MODIFY]` component `DebtPartyAmounts` (+ story)
  - **DoD**: bảng 2 dòng (KH/BH) × 3 cột; dùng V2 atom.
  - **Verification**: `bunx vitest related <DebtPartyAmounts.tsx> --run`

- [ ] **Task 3.2.1: API client và query hook phiếu thu**
  - **Files**: `[MODIFY]` `src/v2/modules/debts-garage/api/debtsGarageApi.ts`, `api/queries/useDebtsGarageQueries.ts`, `api/queries/debtsGarageKeys.ts`
  - **Verification**: `bunx tsc --noEmit`

- [ ] **Task 3.2.2: Cột bảng phiếu thu**
  - **Files**: `[NEW]` `drawers/debt-group-drawer/debt-group-receipts/debtGroupReceipts.columns.tsx` (+ test)
  - **DoD**: badge trạng thái, cột tiền, Phiếu DV, Sao kê; mã phiếu bấm được.
  - **Verification**: `bunx vitest run src/v2/modules/debts-garage/drawers/debt-group-drawer/debt-group-receipts/debtGroupReceipts.columns.test.tsx`

- [ ] **Task 3.2.3: `DebtGroupReceiptsTable`**
  - **Files**: `[NEW]` `debt-group-receipts/DebtGroupReceiptsTable.tsx` (+ story, test), `index.ts`
  - **DoD**: `V2StandardTable` chế độ server; trạng thái loading, empty và lỗi; chip lọc theo phiếu DV.
  - **Verification**: `bunx vitest run …/DebtGroupReceiptsTable.test.tsx`

- [ ] **Task 3.3.1: State lọc theo phiếu DV và mở phiếu thu**
  - **Files**: `[MODIFY]` `DebtGroupDrawer.hook.ts`, `pages/garage-debts-list/useGarageDebtsDrawerParams.ts`
  - **DoD**: `receiptCase` đồng bộ URL; `openReceipt(voucherId)` mở `GarageCashflowDrawer` VIEW.
  - **Verification**: `bunx vitest run src/v2/modules/debts-garage/drawers/debt-group-drawer/DebtGroupDrawer.test.tsx`

- [ ] **Task 3.3.2: Tab Phiếu thu và action "Xem phiếu thu"**
  - **Files**: `[MODIFY]` `DebtGroupDrawer.tabs.tsx`, `debtsGarage.locale.ts` (VI/EN)
  - **DoD**: tab mới có đếm số phiếu; action trên dòng phiếu DV chuyển tab và đặt bộ lọc.
  - **Verification**: `bunx vitest run …/DebtGroupDrawer.test.tsx`

### Phase 4: QC

- [ ] **Task 4.1.1: E2E**
  - **Files**: `[NEW]` `e2e/debts-garage-receipts.e2e.mjs`
  - **DoD**: mở drawer xe → thấy cột KH/BH và bảng KH/BH ở đầu tab → Xem phiếu thu của một phiếu DV → mở phiếu thu ở chế độ VIEW. So số: tổng "Đã trừ vào nợ" = "Đã thu". Ghi vào skill `erp-e2e-playwright`. Port và mật khẩu theo AGENTS.md mục 8.
  - **Verification**: script E2E, kết quả PASS/FAIL của lần chạy hiện tại.

- [ ] **Task 4.2.1: Knowledge sync và Final Gate**
  - **DoD**: cập nhật `erp-web/.agents/skills/modules/debts-garage/SKILL.md` và skill `cashflow-garage` của erp-api; commit → `git pull --rebase github-industries erp-master` → push cả 2 repo → CI xanh.

## Kiểm tra chéo

- Mỗi AC đều có task và có verification (xem bảng Spec).
- Q1–Q3 chỉ đổi bố cục và cách lọc, không đổi contract; Q4 đổi phạm vi.
- Theo đúng thứ tự `DB → API → UI → QC`; tái sử dụng `V2StandardTable`, `debtAmountColumn`, `GarageCashflowDrawer`; có i18n VI/EN; không dùng `blue-*`; file dưới ngưỡng dòng.

## ⏸️ Session Checkpoint

- **Active Task**: `None`
- **Tiến độ chi tiết**: Chưa bắt đầu; plan chờ review và chờ `OK`.
- **Hành động tiếp theo khi Resume**: chốt Q1–Q5, hỏi tạo Plane, rồi bắt đầu Task 1.1.1.
