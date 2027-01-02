---
name: debts-garage
description: Module tri thức Công nợ Garage V2 trong erp-web gồm lõi src/v2/core/debts (kiểu, rule tuổi nợ/mốc/gộp/phạm vi, KPI, mốc thời gian, top list, cột bảng nhóm và phiếu, bộ lọc Còn nợ/Tất cả) và module src/v2/modules/debts-garage (route /garage-debts-v2 chỉ admin, API /api/v2/cashflow-garage/debts, tab Tổng quan/Phải thu/Phải trả gộp theo xe, drawer nhóm hai chiều, drawer phiếu theo mốc, tạo phiếu thu, xuất Excel nền). Đọc trước khi sửa công nợ garage V2 hoặc dùng lại lõi debts.
---

# Công nợ Garage V2 - Frontend (`erp-web`)

## 1. Phạm vi
- Cập nhật 2026-12-30 (KINDU-6725): khối công nợ ở Tổng quan dựng lại, mỗi phần có `V2OverviewSectionHeader`. `DebtKpiGrid` có thanh tỷ lệ; `DebtAgingChart` (cột Phải trả chỉ để xem) bọc `DebtHorizonGrid` gọn, đơn vị triệu; `DebtAttentionList` gom nợ thu trên 90 ngày (`debt-attention-overdue90`) với chi vượt NCC, chi dư, thu dư (giữ testid `debt-excess-<kind>`); `DebtMonthTable` theo tháng phát sinh nợ, đọc `sections.months` của `debts/overview`, cột Phải thu, Còn thu KH, Còn thu BH, Phải trả, Còn trả phụ tùng, Còn trả gia công ngoài, Còn trả BH/MG (`remainingBy`), các cột Còn ở dòng tổng cộng lại bằng thẻ, chú thích khi có `unclassified`, tiền làm tròn đồng bằng `formatDebtMonthAmount`, bấm tháng mở drawer nhóm `groupBy=month` (chỉ phải thu), mobile dạng thẻ, API cũ thiếu `months` thì ẩn. `DebtExcessGrid` không còn nơi dùng.
- Cập nhật 2026-12-29 (KINDU-6679): trang chứa đổi tên "Thu chi & công nợ" (EN "Cash & debts"), URL và quyền giữ nguyên; các ghi chú "Kế toán Garage" bên dưới là tên cũ. Có cột và bộ lọc Hóa đơn, xem mục "Tình trạng hóa đơn". Công nợ sổ cái 131/331 là tab `ledger`, xem mục "Tab Đối chiếu sổ cái".
- Cập nhật 2026-12-27 (KINDU-4960): Tổng quan có hàng thẻ `DebtExcessGrid` (Thu dư, Chi dư, Chi vượt phần NCC) giữa ba thẻ tổng và Tuổi nợ. Số lấy từ `summary.overCollected/overPaid/supplierExcess` và `…Count`; API chưa trả thì ẩn cả hàng, bằng 0 thì thẻ hiện nhưng không bấm được. Bấm thẻ mở `DebtExcessDrawer`, gọi `overview/excess/:kind/cases`. Drawer chỉ để xem, không chuyển phần chi vượt sang hoa hồng.
- Cập nhật 2026-12-23 (KINDU-6044): trang chứa đổi tên "Kế toán Garage"; chip hai tab hiện "Công nợ phải thu", "Công nợ phải trả" (ghi đè ở composition `GarageCashflowDebtsPage`, khóa `receivable`/`payable` và nhãn trong module không đổi). Test và E2E tìm chip theo tên mới.
- Cập nhật 2026-12-13 (KINDU-4329, KINDU-4336, KINDU-4355, KINDU-4360, KINDU-4365, KINDU-4372): bảng Phải thu/Phải trả (`buildDebtGroupColumns`, `DebtCustomerCell`, `DebtVehicleCell`, `DebtVehicleInfoCell`) hiển thị Tên + Mã khách hàng (`customerCodes`, kèm badge `accountKey` nếu khác `MAIN`), cột Xe có icon `Car` trước biển số + Số khung (`chassisNumbers`) và thêm cột `Hãng / Dòng xe` (`vehicleInfo`: `vehicleBrandNames` + `vehicleModelNames`); filter cột Xe qua `g.vehicle_filter` (`Biển số (Số khung)`), cột `Hãng / Dòng xe` qua `g.vehicle_info_filter` (`Hãng (Dòng)`), cột Khách hàng qua `g.customer_filter` (`Tên (Mã)`); độ rộng cột mặc định: Xe `150` (`groupBy=vehicle`) / `130` (`licensePlates`), `Hãng / Dòng xe` `150`, Khách hàng `210`, Đối tượng `210`.
- Cập nhật 2026-12-07 (KINDU-3621): tooltip chip Phải thu/Phải trả có 5 mốc tuổi nợ từ `timeHorizons` (`buildGarageDebtsChipStats`); ô tìm kiếm ghi rõ trường (biển số, khách hàng, đối tượng) theo `searchColumns` của API, đổi cột tìm ở API thì sửa placeholder.
- Cập nhật 2026-12-07: trang đổi tên "Tài chính Garage"; bỏ tab `debts-overview`. Công nợ còn hai tab `receivable`, `payable`, còn tổng quan là khối `DebtsOverviewSection` (`useGarageDebtsTabs().overviewSection`, "Xem theo" và nút `debts-garage-overview-export`) nằm trong tab `overview` của trang, ghép qua `GarageCashflowExtension.overview`. `GarageDebtsTab.OVERVIEW` chỉ còn là trạng thái nội bộ (xuất Excel loại tất cả). Số liệu và tooltip chip: `app/composition/garageDebtsChipStats.ts`.
- Cập nhật 2026-12-14: URL trang là `/cashflow-garage` (`PageKey`: `cashflow-garage`), API overview đổi sang `/api/v2/cashflow-garage/debts/overview` và `/api/v2/cashflow-garage/debts/overview/time-horizons/:horizon/cases` (bỏ `analytics`). Trước đó (2026-12-06): route và PageKey `garage-debts-v2` đã gỡ, công nợ là tab (`debts-overview`, `receivable`, `payable`) của trang Thu chi và Công nợ (`GarageCashflowDebtsPage` trong `app/composition`). Chip tab có số dư còn phải thu/trả từ `useDebtsStatsQuery`. Bản mô tả dưới đây là lịch sử.
- Route cũ `/garage-debts-v2`, PageKey `garage-debts-v2`, nhãn "Công nợ Garage (v2)", nhóm menu `garage`. `App.tsx` bọc `adminOnly(..., GARAGE_V2_TEST_EMAILS)`: chỉ `admin@liouni.com`, và `ai-test-admin` khi chạy dev. Nav: `v2ShellNavigation.config.ts` (`adminOnly: true`, quyền `GARAGE_DEBTS` READ) và `useV2AdaptedNavSections.ts` (`canReadGarageDebts && isAdminEmail`); nhãn tab ở `useV2AdaptedTabs.ts`; breadcrumb `breadcrumb.garage` → `breadcrumb.garageDebts`.
- Quyền: trang bọc `V2PermissionGate` (`GARAGE_DEBTS` READ): thiếu quyền thì hiện 403 (`v2-forbidden-state`), không mount trang, không gọi API; nút "Tạo phiếu thu" cần `GARAGE_CASHFLOW` CREATE.
- Backend: skill `debts-garage` của erp-api (mọi số đọc sổ nợ `debts_garage`). V1 `/garage-debts-legacy` chỉ xem.

## 2. Cấu trúc

```text
src/v2/core/debts/                         # lõi họ công nợ, không chứa tên module
├── debts.locale.ts                        # v2.debts.* (fields, aging, horizons, groupBy, scope, parties, kpi)
├── api/                                   # DebtGroupApi (interface), DebtListFilter {groupBy, scope}, createDebtGroupKeys
├── domain/types/                          # DebtGroupRow, DebtGroupCaseRow, DebtAmounts, DebtAnalytics, DebtHorizon*
├── domain/rules/                          # debtAging (tuổi nợ, tone), debtGroupBy (nhãn nhóm, phần theo bên), debtListScope, debtExcess (số theo loại, đọc loại từ URL)
├── hooks/useDebtGroupByParam.ts           # "Xem theo" trên URL `?groupBy=` (mặc định xe thì bỏ tham số)
└── components/
    ├── debtTone.styles.ts                 # tone → token up/warn/down/muted; debtNetToneText
    ├── molecules/                         # DebtAgingBadge, DebtAgingBuckets, DebtPartyAmounts, DebtTopList, DebtBreakdownList, DebtGroupBySelect
    └── organisms/                         # DebtKpiGrid, DebtAgingChart, DebtHorizonGrid, DebtAttentionList, DebtMonthTable, debt-table (cột nhóm, cột phiếu, buildDebtScopeFilterGroup)

src/v2/modules/debts-garage/               # module mỏng
├── debtsGarage.locale.ts                  # v2.debtsGarage.* (import "@/v2/core/debts" để chắc locale lõi đã nạp)
├── api/                                   # debtsGarageApi, debtsGarageExportApi, queries
├── types/debtsGarage.types.ts             # SelectedDebtGroup
├── drawers/debt-group-drawer/             # drawer nhóm: 3 thẻ tổng, tab Phải thu / Phải trả / Liên quan
│                                          # + debtGroupVoucherDrawer.helper.ts: state drawer phiếu thu chi từ menu
├── drawers/debt-horizon-drawer/           # phiếu theo mốc thời gian
├── drawers/debt-excess-drawer/            # phiếu thu dư, chi dư, chi vượt phần NCC
├── drawers/debt-export-drawer/            # xuất Excel nền: Phải thu / Phải trả / Cả hai
├── pages/garage-debts-list/               # V2ModulePage, 3 tab, overview/
└── test/                                  # fixtures, debtsGarage.story.tsx (nạp cache cho stories)
```

## 3. Quy tắc UI
- Nút "Xem theo" (`DebtGroupBySelect`, testid `debt-group-by-select`, `data-value`) ở đầu trang cạnh Xuất Excel: Xe / Khách hàng / Đối tượng, áp cho cả Tổng quan, hai bảng, drawer mốc, drawer nhóm và xuất Excel. Lưu trên URL `?groupBy=` (tải lại, gửi link vẫn giữ). Đổi cách xem thì đóng drawer nhóm và drawer mốc; bảng về trang 1 qua `resetKey`. Drawer đang mở che nút nên người dùng đóng drawer trước.
- Bảng Phải thu / Phải trả mặc định gộp theo xe (`groupBy=vehicle`) và "Còn nợ" (`scope=outstanding`). Nút "Hiển thị" (`toolbar.filterGroup`) chọn Còn nợ / Tất cả; đổi thì về trang 1 (`resetKey = groupBy:scope`). Trên mobile nút tìm kiếm hiện nhãn nhóm lọc đang chọn ("Còn nợ") thay cho chữ "Tìm kiếm".
- Bấm nhãn nhóm mở drawer nhóm: tải cả hai chiều cùng `groupKey`; chiều trả 404 coi là rỗng. Mở từ Phải trả thì vào tab Phải trả. Bấm icon con mắt hoặc double-click dòng cũng mở drawer nhóm; bấm icon copy sao chép đúng text hiển thị.
- Menu chuột phải dòng Phải thu / Phải trả (`buildDebtGroupRowActions`, `core/debts/components/organisms/debt-table/debtGroupTable.rowActions.tsx`): nhóm "Tra cứu" > "Xem chi tiết" (mở drawer nhóm đúng tab của bảng); nhóm "Phiếu thu / chi" > "Tạo phiếu thu" và "Tạo phiếu chi" chỉ hiện khi có quyền `GARAGE_CASHFLOW` CREATE. Hai mục này mở drawer phiếu thu chi `GarageCashflowDrawer` (module `cashflow-vouchers-garage`) với loại phiếu tương ứng và biển số điền sẵn khi gộp theo xe (`debtGroupVoucherDrawer.helper.ts`); trang đóng drawer nhóm khi mở. Menu trong drawer nhóm có group label "Phiếu thu / chi" (`DebtGroupDrawer.tabs.tsx`).
- Menu phiếu DV trong drawer nhóm: tab Phải thu có "Tạo phiếu thu", tab Phải trả có "Tạo phiếu chi". Phiếu cần `caseId` và còn nợ. Drawer phiếu thu chi mở với phiếu DV đã chọn sẵn; số tiền là phần khách còn nợ (thu, không có thì cả phiếu) hoặc còn phải trả (chi). Modal tạo phiếu thu cũ (`DebtVoucherCreateModal`) đã bỏ.
- Lưu phiếu trong drawer phiếu thu chi làm mới `["v2","debts-garage"]` (qua `GARAGE_CASHFLOW_RELATED_ROOTS`).
- Xuất Excel: loại file chọn sẵn theo tab (Tổng quan → Cả hai). Một chiều gửi bộ lọc bảng (`toDebtFilterParams`) + `groupBy`, `scope`; "Cả hai" chỉ gửi `groupBy`, `scope`. Cột cố định khớp `debt-export.columns.ts` phía API.
- Màu dùng token theme (`up`, `warn`, `down`, `muted`); không màu raw.

## 4. Kiểm thử
- Vitest: `bunx vitest run src/v2/core/debts src/v2/modules/debts-garage`.
- Nav: `src/core/components/layout/adapters/__tests__/useV2AdaptedNavSections.test.ts`. Cổng quyền: `GarageDebtsListPage.gate.test.tsx`. Xem theo: `GarageDebtsListPage.groupBy.test.tsx`, `useDebtGroupByParam.test.ts`, `DebtGroupBySelect.test.tsx`.
- E2E: `bun run e2e:garage-debts-v2` (13 kiểm tra, desktop + 390×844, tạo phiếu thu rồi hủy) và `bun run e2e:garage-debts-v2-groupby` (9 kiểm tra, chỉ đọc: 3 cách xem, tổng không đổi, drawer, xuất Excel, mobile); chi tiết ở skill `erp-e2e-playwright`.
- E2E `bun run e2e:garage-debt-excess` (12 kiểm tra, chỉ đọc, ra trang lưu đồ).
- Stories: drawer và tab dùng `withSeededQueries` (khóa cache phải khớp `debtGroupInitialQuery`, `debtHorizonInitialQuery`).

## 5. Việc để sau
- Phải trả theo NCC (2026-12-04, KINDU-2908): xem theo Đối tượng ra dòng "Vật tư kho", "NCC chưa xác định" và từng đối tác TK 331 của KGara (tên như KGara, phần lớn là loại chi phí). Nhãn mã giữ chỗ do `debtGroupLabel` / `debtPlaceholderPartyCode` (`domain/rules/debtGroupBy.rule.ts`) dịch theo `v2.debts.placeholderParty.*`; `debtGroupDisplayLabel` và `DebtBreakdownList` dùng chung rule này. Cùng tên có thể hiện hai dòng nếu khác loại đối tượng (NCC và hoa hồng). E2E G7 trong `garage-debts-v2-groupby.e2e.mjs`.
- Khi V2 thay V1: đổi URL chính sang `/garage-debts`, giữ slug cũ làm `LEGACY_SLUGS`, bỏ `adminOnly`.

## Chọn dòng và tổng dòng đã chọn (web, 2026-12-06, KINDU-3411)

- Bảng Phải thu và Phải trả bật `enableRowSelection`. Lựa chọn lưu theo chiều trong `useGarageDebtsSelection` (`pages/garage-debts-list/`), đổi `groupBy` hoặc `scope` thì lựa chọn cũ hết hiệu lực.
- Chip và popover dùng chung từ `V2StandardTable` (xem `standardize-table` mục 15). Desktop: chip nằm ở footer của app, không nằm trong bảng. Chỉ số chính trên chip: `balanceAmount` (`selectionSummary.primaryKey`).
- Popover gồm: phát sinh, đã thanh toán, còn nợ, số dư đối tượng theo chiều, và các khoảng tuổi nợ. Không có "Số phiếu" và "Tuổi nợ tối đa" vì API không trả tổng cho hai cột này.
- E2E chỉ đọc: `e2e/garage-debts-v2-selection.e2e.mjs`.

## Drawer theo URL
- `useGarageDebtsDrawerParams`: `?group=[<chiều viết thường>:]<cách gộp>:<khóa>` (bỏ chiều khi trùng `tab`) (kèm `groupLabel` khi tiêu đề khác khóa) `?horizon=<mốc>` và `?excess=over-collected|over-paid|supplier-excess`. `closeDrawers` đóng cả ba; ô drawer do `useGarageDebtsDrawers` giữ. Giá trị sai bị bỏ qua.
- Ba tab công nợ khai báo `sharedParams` (`groupBy`, `debts.scope`), sang tab thu chi thì hai param này được cất đi.

## Số liệu tab chip (`/stats`)

- Chip đọc `GET debts-garage/stats` theo khung chung `V2StatsResponse` (`total`, `groups`, `metrics`; `@/v2/shared/types`). Trang tổng quan giữ endpoint riêng (`analytics`).
- Thêm số mới cho chip: bổ sung vào `stats` ở API, không gọi endpoint danh sách hay tổng quan chỉ để lấy số.
- Nút Làm mới phải tải lại cả `stats`: truyền `onRefresh` cho `V2ModulePage` kèm `useV2InvalidateQueries(<khóa stats>)`.

## Chat "Vì sao còn nợ?" (2026-12-24, KINDU-6191; đợt 2 ngày 2026-12-25)

- UI, hook, kiểu, locale ở lõi: `core/debts/components/organisms/debt-diagnosis-chat/`, `hooks/useDebtDiagnosisChat.ts`, `v2.debts.diagnosis.*`. Module giữ `api/debtDiagnosisApi.ts` (`/api/v2/debt-diagnosis-garage`) và gắn chat trong `GarageDebtsOverlays`, nên chat có ở mọi tab của `/cashflow-garage` khi có quyền đọc công nợ.
- Từ 2026-12-30 (KINDU-6873) chat nhận biển số, số phiếu dịch vụ (cả phần đuôi như `2612-0065`) và số tiền; tên khách vẫn trả "không tìm thấy". Hỏi bằng số phiếu hoặc số tiền chỉ trả lời đúng phiếu đó. Nhiều phiếu khớp thì `CHOICES` có `match` (phiếu, khoản khớp, mã phiếu thu chi; chữ ghép ở `debtMatchText`), chọn thì gửi `caseId`. Phiếu chưa có khoản phải thu trả `NO_DEBT` (`DebtDiagnosisNoDebt`). `DebtDiagnosisCasePanel` là phần kiểm công nợ của một phiếu, chat ở `/cases-garage` dùng lại. Nút "Vì sao còn nợ?" trong drawer nhóm chỉ hiện khi xem theo xe, nhóm có biển số (không phải `case:<id>`) và còn phải thu; `askWhyOwed` đóng drawer rồi gửi biển số vào chat.
- Giao diện cho người đối soát:
  - Dòng tóm tắt (`debt-diagnosis-summary`): số phiếu, số cần xử lý, số đã xong. Phiếu cần xử lý đứng trước (`sortDebtDiagnosisCases`); phiếu đã xong thu gọn, bấm mũi tên để mở.
  - Thẻ phiếu (`DebtDiagnosisCaseCard`) là bảng kiểm: bước 1 Hóa đơn ở cấp phiếu; mỗi bên trả (`DebtDiagnosisPartyBlock`) có ba số để so (`DebtDiagnosisAmounts`), bước 2 Phiếu thu, bước 3 Sao kê và dòng "Việc cần làm".
  - Hóa đơn sai hoặc thiếu: dừng ở bước 1, việc cần làm nằm ở cấp phiếu (`todoInvoice`). Phiếu không xuất hóa đơn: bước 3 ghi "không đối chiếu sao kê".
- Web không tự tính kết luận. Trạng thái từng bước suy từ dữ liệu API bằng hàm thuần ở `domain/rules/debtDiagnosis.rule.ts` (`debtReceiptStep`, `debtBankStep`, `debtCaseNeedsAction`, `debtPartyTodo`). Thêm mã `verdict` ở API thì thêm `todo.<mã>` VI và EN, và sắc thái ở `VERDICT_TONE`.
- Khung chat, chuỗi hỏi đáp và danh sách nút chọn dùng chung với chat dòng tiền: `V2QuestionChat`, `V2ChatChoices`, `useV2QuestionChat` (`src/v2/shared`, KINDU-6814). `useDebtDiagnosisChat` chỉ còn phần xác nhận, bỏ xác nhận và hỏi lại. Chat hỏi đáp mới thì dùng ba thành phần này, chỉ viết thẻ trả lời riêng.
- Mở chứng từ: `DebtDiagnosisDocLink` gọi `useV2GlobalDocumentDrawerStore.openGlobalDocument` (`garage_case`, `cashflow_voucher`, `cashflow_management`, `invoice`); hóa đơn chỉ có ở bảng cũ (`source: "V1"`) mở bằng `openErpDocument("INVOICE", id)`. Drawer mở phía trên chat, đóng drawer thì chat còn nguyên. `V2FloatingChat` không đóng bằng Escape khi có drawer hoặc modal mở phía trên.
- Tạo phiếu thu từ sao kê: có quyền `GARAGE_CASHFLOW` CREATE, bên trả còn nợ và dòng chưa có phiếu nào gắn (`receiptCodes` rỗng, tính cả phiếu của chính phiếu dịch vụ đang xem) thì nút là "Tạo phiếu thu" (thay nút xác nhận). Dùng chung `GarageCashflowDrawer`, không dựng form riêng: core gọi `onCreateReceipt(source, onCreated)`, module đổi sang `preset.statement` ở `pages/garage-debts-list/diagnosisReceiptDrawer.helper.ts`, lưu bằng `POST /receipts` (`createDebtDiagnosisReceipt`), xong thì chat hỏi lại. Trên điện thoại chat tạm đóng khi mở drawer và mở lại sau khi lưu.
- Xác nhận dòng sao kê không đổi công nợ. Bỏ xác nhận phải qua `V2ConfirmModal`.
- E2E: `bun run e2e:garage-debt-diagnosis` (12 kiểm tra; D7 số phiếu, D8 bốn cách viết số tiền, D9 phiếu chưa có khoản phải thu; D4 tạo phiếu thu từ sao kê bằng drawer rồi hủy, phiếu hủy còn trong DB nên không chạy trên production; D6 mở chứng từ từ chat). Ngày 2026-12-26 trên `erp_greenway_production_clone_01`: 9/9 PASS.

## Xem theo Tháng (2026-12-28, KINDU-6567)

- Chỉ tab Phải thu có `month` (`DEBT_RECEIVABLE_GROUP_BY`, `debtGroupByOptions`). Phải trả, Tổng quan và drawer mốc dùng `debtGroupByOf("PAYABLE", groupBy)`, tức vẫn theo xe khi URL là `?groupBy=month`.
- Cột riêng ở `core/debts/.../debtMonthTable.columns.tsx`, `tableId` riêng (`garageDebtsTableId`). Khóa nhóm `YYYY-MM`, hiện `Tháng MM/YYYY` qua `debtGroupLabel`.
- `setGroupBy` xóa bộ lọc `receivable.*` trên URL khi vào hoặc rời Tháng (`resetV2TableUrl`): cột hai bảng khác nhau, giữ lại thì bảng rỗng.
- `DebtGroupDrawer` theo tháng: chỉ tab Phải thu, ba thẻ Tổng phải thu / Đã thu / Còn phải thu, mặc định "Chưa thanh toán" (`scope=outstanding`). Dòng tháng không có Tạo phiếu thu.
- Popup phiếu thu trong drawer tháng tải theo xe của phiếu (`allocationGroup`) vì API giới hạn 200 dòng mỗi nhóm.
- Số khác bảng tháng ở trang cũ là do nguồn: trang cũ đọc `kgara_cases` và đếm cả phiếu không tính nợ, V2 đọc sổ `debts_garage`.

## Tình trạng hóa đơn (2026-12-29, KINDU-6679)

- Cột `invoiceStatus` ("Hóa đơn") đứng ngay sau Tổng phải thu / phải trả ở mọi cách xem, bảng phiếu trong drawer nhóm và Excel. Cột ở `core/debts/.../debtTable.invoice.tsx`: `debtInvoiceColumn`, `withDebtInvoiceColumn`. Dòng tổng cộng `invoiceMissing` (`summary.apiKey` vì khóa cột khác khóa tổng).
- Số lấy từ API, web không tự tính. Cấn hóa đơn không giảm công nợ; cấn, gỡ vẫn làm ở tab Tài chính của phiếu.
- Vật tư kho ở Phải trả ghi "Theo dõi ở đơn mua".
- `useCanReadDebtInvoices`: thiếu `INVOICES:READ` thì ẩn cột. Quyền hóa đơn giới hạn theo chi nhánh cũng ẩn, vì API chỉ trả số khi lọc đúng chi nhánh đó.

## Tab Đối chiếu sổ cái (2026-12-29, KINDU-6679)

- Khóa `ledger`, cuối thanh tab của `/cashflow-garage`, chỉ hiện khi có `INVOICE_DEBTS:READ` và `INVOICES:READ`. Ghép ở `v2/app/composition/GarageLedgerDebtsTab.tsx` bằng `InvoiceDebtsPanel` của module `invoice-debts`, khóa chi nhánh của nhóm Garage (`GARAGE_BRANCH`) qua `InvoiceDebtsBranchContext`. Phần đang xem nằm ở URL `ledger.view`.
- Menu Garage ẩn mục "Công nợ" với người có `GARAGE_CASHFLOW:READ`; URL cũ `/invoice-debts-finance?branch=PQ01` vẫn mở được. Đào Trí không đổi.
- Không cộng số tab này với công nợ theo phiếu: một bên đọc bút toán 131/331, một bên đọc `debts_garage`.
- E2E: `bun run e2e:garage-debts-invoice-status` (18 kiểm tra, có ghi và tự dọn, ra trang lưu đồ).
