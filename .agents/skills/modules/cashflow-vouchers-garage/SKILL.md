---
name: cashflow-vouchers-garage
description: Module tri thức Thu chi Garage V2 trong erp-web gồm lõi src/v2/core/cashflow-vouchers (kiểu phiếu, rule trạng thái và lệnh theo trạng thái, badge, KPI 5 thẻ, cột bảng, danh sách trừ công nợ, thông tin phiếu, modal cảnh báo trùng) và module src/v2/modules/cashflow-vouchers-garage (route /cashflow-garage chỉ admin, API /api/v2/cashflow-garage, 2 tab Tổng quan / Phiếu thu chi (một bảng gồm cả dự thu, dự chi; cột Loại 4 giá trị, cột Số tiền có dấu), nút chia đôi Tạo phiếu thu + menu có nhãn nhóm (Tạo phiếu: thu, chi, dự thu, dự chi | Tra cứu: Xuất Excel), drawer xem-tạo-sửa chia DrawerSection có chọn phiếu DV, công tắc phiếu dự kiến (status EXPECTED), form một trang có thanh mục lục (V2SectionNav) gồm cả nhóm QR chuyển khoản, đính kèm tối đa 3 tệp, cấn trừ nhiều phiếu DV kèm số tiền (chia đều, theo tỷ trọng doanh thu), gợi ý đối tượng từ danh bạ và xác nhận khi đóng lúc đã sửa, hủy có xác nhận, in phiếu có thẻ QR, xuất Excel nền). Đọc trước khi sửa thu chi garage V2.
---

# Thu chi Garage V2 - Frontend (`erp-web`)

## 1. Phạm vi
- Cập nhật 2026-12-30 (KINDU-6829): bảng `?tab=vouchers` mở đầu bằng Trạng thái, Loại (chuyển lên cạnh Trạng thái 2026-12-31, KINDU-6984; dựng bằng `buildCashflowKindColumn` của lõi, dùng chung với Sao kê & sổ quỹ), Mã phiếu (220px, đủ mã 21 ký tự), Ngày (160px, canh phải, ngày giờ một dòng nhờ `inline`). Thứ tự lấy từ mảng của `buildCashflowColumns` nên hai chế độ xem đổi theo. Dòng phiếu hủy mờ `opacity-50` qua `getCashflowRowClassName`; việc xếp phiếu hủy xuống cuối do API làm (`statusOrder`). Cấu hình cột đã lưu của người dùng được ưu tiên hơn thứ tự và độ rộng mặc định; chọn một chế độ xem cũng lưu lại thứ tự lúc đó, nên đổi thứ tự cột thì người từng chọn chế độ xem phải chọn lại hoặc bấm Khôi phục trong Tùy chỉnh cột.
- Cập nhật 2026-12-30 (KINDU-6725): Tổng quan thu chi có 4 ô (`CashflowKpiGrid`: vào, ra, ròng, dự thu/dự chi) so với kỳ trước (`resolveComparePeriod`: trọn tháng so tháng trước, khoảng khác so khoảng liền trước, kỳ đang chạy so cùng số ngày đầu) và `CashflowMonthChart` 12 tháng từ `sections.months` của `GET overview` (theo ngày thu chi, chỉ phiếu `PAID`; API cũ thiếu thì ẩn). Bấm tháng: `useV2TabDrill` mở tab `vouchers` lọc `transDate` cả tháng và `status=PAID`, nên tổng danh sách bằng dòng tiền ròng của cột.
- Cập nhật 2026-12-29 (KINDU-6679): trang và mục menu đổi tên "Thu chi & công nợ" (EN "Cash & debts"), thêm tab cuối "Đối chiếu sổ cái" (`ledger`, chi tiết ở skill `debts-garage`). "Kế toán Garage", "Tài chính Garage" bên dưới là tên cũ.
- Cập nhật 2026-12-11 (KINDU-4134 / KINDU-4136 / KINDU-4137): bảng `?tab=vouchers` thêm `toolbar.viewModes` ("Tổng quan" / "Tất cả cột", lưu view tùy chỉnh qua `v2ViewPresetStorage`), thêm cột `caseCode` ("Số phiếu dịch vụ", `showCaseCode: true`) ngay bên trái cột `licensePlate`, và cột `transDate` hiển thị đủ `dd/MM/yyyy` kèm giờ:phút (`timeFallback={row.createdAt}` qua `V2TableDateCell`).
- Cập nhật 2026-12-23 (KINDU-6044): trang và mục menu đổi tên "Kế toán Garage" (EN "Garage accounting"); các ghi chú "Tài chính Garage" bên dưới là tên cũ. Thứ tự tab: Tổng quan, Thu chi (`vouchers`, tên cũ "Phiếu thu chi", vẫn là tab mặc định), Công nợ phải thu, Công nợ phải trả, Chi phí vận hành (`opex`). `GarageCashflowListPage` xếp tab của trang trước, tab của `useExtension` sau. Phần ghép nằm ở `v2/app/composition/GarageCashflowDebtsPage.tsx`: công nợ (quyền `GARAGE_DEBTS`) rồi chi phí vận hành (quyền `GARAGE`, hook `useOpexGarageEmbeddedTab` của module `operating-expenses-garage`); tab nào đang mở thì nút header là của tab đó. Nhãn tab công nợ ghi đè bằng `v2.garageCashflow.tabs.receivable|payable`.
- Cập nhật 2026-12-07 (KINDU-3624): tooltip chip Phiếu thu chi thêm nhóm tuần hiện tại (thứ Hai–Chủ nhật, gọi `GET stats` riêng). Số trên chip và tooltip dùng font của app (`tabular-nums`, không `font-mono`); cỡ chữ tooltip nhân `--app-font-scale`.
- Cập nhật 2026-12-07 (KINDU-3621): `V2TabTooltipRow` có `icon`, `tone`, `share`, `segments` (`TabBarChipTooltipRow`); ô tìm phiếu ghi: số phiếu, biển số, đối tượng, nội dung.
- Cập nhật 2026-12-07: nhãn trang và menu là "Tài chính Garage" / "Tài chính garage (v2)". Tab `overview` tên "Tổng quan" gồm khối Thu chi theo kỳ và khối công nợ do phần mở rộng góp (`overview.section`, `tooltipRows`, `sharedParams`). Mỗi chip tab có đúng một tooltip đầy đủ qua `tooltipRows` (`V2TabItemData`); metric trên chip không còn tooltip riêng.
- Route `/cashflow-garage`, PageKey `cashflow-garage`, nhãn "Tài chính garage". Không còn `adminOnly`: ai có quyền `GARAGE_CASHFLOW` READ đều thấy (trang bọc `V2PermissionGate`). Nav: `v2ShellNavigation.config.ts`, `useV2AdaptedNavSections.ts` (`canReadGarageCashflow`), nhãn tab ở `useV2AdaptedTabs.ts`, breadcrumb ở `core/config/appStore/constants.ts`. V1 đổi thành `/garage-cashflow-legacy` và `/garage-debts-legacy`, chỉ xem (`LegacyReadOnlyProvider`).
- Quyền `GARAGE_CASHFLOW`: trang bọc `V2PermissionGate` (READ); tạo = CREATE, sửa/duyệt/xác nhận đã thu chi = UPDATE, hủy = DELETE.
- Backend: skill `cashflow-vouchers-garage` (đọc, xuất, phân bổ) và `debts-flow-garage` (ghi) của erp-api. Phiếu tạo ở V2 được ghi sang V1 (mirror); V1 `/garage-cashflow` giữ nguyên.

## 2. Cấu trúc

```text
src/v2/core/cashflow-vouchers/             # lõi họ thu chi, không chứa tên module
├── cashflow-vouchers.locale.ts            # v2.cashflowVouchers.*
├── domain/types, domain/rules             # CashflowVoucherRecord, trạng thái, cashflowVoucherCommands(status)
├── test/cashflowVouchers.fixtures.ts      # dữ liệu giả cho story/test
└── components/
    ├── molecules/                         # CashflowStatusBadge, CashflowAllocationList, CashflowVoucherInfo,
    │                                      # CashflowDuplicateModal (+ hasCashflowDuplicates), CashflowPartnerAutocomplete
    └── organisms/                         # CashflowKpiGrid (4 ô), CashflowMonthChart, cashflow-table (buildCashflowColumns),
                                           # cashflow-payment-qr (CashflowPaymentQrSection/Fields + hook)
# domain/rules: cashflowVoucherQr.rule (nội dung CK, resolve QR, kiểm số TK, render ảnh), cashflowPartner.rule
# (toCashflowPartnerOptions, applyCashflowPartner: phiếu thu lấy bên trả, phiếu chi lấy tài khoản nhận)

src/v2/core/cases-garage/components/garage-case-vouchers/
└── GarageCaseVoucherForm                  # form phiếu dùng chung với drawer phiếu DV: lockType, showLicensePlate,
                                           # caseSlot, partnerSlot, attachmentSlot, columns 2|4 (KINDU-3124);
                                           # chia DrawerSection (info, partner có Phiếu DV ở đầu, attachments,
                                           # note; testid garage-voucher-section-<key>); độ rộng ô ở .layout.ts;
                                           # garageCaseVoucherEdit.helper (record → nháp, nháp → PATCH)
├── garageVoucherCaseSplit.rule.ts         # chia phiếu cho nhiều phiếu DV: tổng, còn lại, gợi ý, kiểm lỗi,
│                                          # splitEvenly (lẻ vào dòng đầu), splitByRevenue (phần dư lớn nhất)
└── garage-voucher-case-split-list/        # GarageVoucherCaseSplitList + Row: slot chọn phiếu DV, số tiền sửa tay,
                                           # nút Chia đều / Theo tỷ trọng doanh thu, cảnh báo vượt còn nợ, tổng đỏ khi vượt

src/v2/modules/cashflow-vouchers-garage/   # module mỏng
├── garageCashflow.locale.ts               # v2.garageCashflow.*
├── api/                                   # garageCashflowApi (+ partners), CaseLookupApi, ExportApi, AccountsApi (tài khoản
│                                          # công ty, V2 `/api/v2/cashflow-vouchers-management/bank-accounts`), keys, queries (useGarageCashflowPartnerSuggestions trễ 300 ms), mutations
├── components/garage-cashflow-partner-field/ # ô Đối tượng có gợi ý danh bạ; dùng cả ở modal phiếu DV và modal công nợ
├── components/garage-cashflow-payment-qr/ # nối CashflowPaymentQrSection với tài khoản công ty, danh mục ngân hàng
├── components/garage-cashflow-print/      # adapter sang mẫu in V1 garage-cashflow-print-template, có thẻ QR khi phiếu có TK
├── api/garageCashflowFilesApi.ts          # GARAGE_CASHFLOW_MAX_FILES=3, garageCashflowFilesApi(id), uploadGarageCashflowPendingFiles
├── drawers/garage-cashflow-drawer/        # VIEW (tab Chi tiết | Trừ công nợ; Chi tiết có mục lục + QR, .body.tsx),
│                                          # CREATE/EDIT (một form + V2SectionNav, .edit.tsx; .nav.hook.ts); kiểm trùng trước khi lưu
├── drawers/garage-cashflow-case-picker/   # V2Combobox tìm phiếu DV (trễ 300 ms); `compact` (trong dòng chia), `excludeIds`
├── drawers/garage-cashflow-export-drawer/ # xuất Excel nền (theo kỳ hoặc bộ lọc bảng)
├── pages/garage-cashflow-list/            # V2ModulePage PILL 2 tab, row actions, hủy qua V2ConfirmModal,
│                                          # GarageCashflowListPage.actions.header (V2SplitButton + V2Dropdown)
└── test/garageCashflow.story.tsx          # fixture + withSeededQueries cho story
```

## 3. Quy tắc UI
- Tab mặc định là "Phiếu thu chi". "Tổng quan" có chọn kỳ (mặc định tháng hiện tại) và `CashflowKpiGrid`; mục Xuất Excel ẩn ở tab này.
- Số liệu chip (garage-tabs-regroup, KINDU-3495): `useGarageCashflowChipStats(period)` gọi `GET stats` (tab Tổng quan vẫn dùng `dashboard`), builder thuần `buildGarageCashflowChipStats` ở `pages/garage-cashflow-list/GarageCashflowChipStats.ts`. Tổng quan: Đã thu, Đã chi. Phiếu thu chi: badge số phiếu trong kỳ (không tính hủy), metric Dự thu và Dự chi (gồm chờ duyệt). Chip có tooltip gom đủ số liệu (`fullValue` là số đầy đủ, xem `TabBarChipTooltip.helper.ts` ở `v2-tab-bar`).
- Lưu ý dữ liệu: phiếu dự thu/dự chi (EXPECTED) bên v1 chỉ xuất hiện ở v2 sau khi chạy `debts-flow-garage/scripts/backfill-cashflow-vouchers-garage.ts --apply`. Trên `erp_demo` tại 2026-12-06 còn 790 phiếu chưa sang v2 (dry-run sạch, chưa apply).
- Header: `V2SplitButton` "Tạo phiếu thu" (`garage-cashflow-create`) + nút mũi tên (`garage-cashflow-create-menu`) mở `V2Dropdown` có `groupLabel` (KINDU-3095): nhóm "Tạo phiếu" (Tạo phiếu thu, Tạo phiếu chi, Tạo phiếu dự thu, Tạo phiếu dự chi) | nhóm "Tra cứu" (Xuất Excel). `openCreate(voucherType, expected?)` mở drawer với `state.expected`. Không có quyền tạo thì chỉ còn menu "Thao tác" (`garage-cashflow-actions`). Mục menu là nút thường, không có role `menuitem`. Nhóm Tra cứu (2026-12-18, KINDU-5104) = Xuất Excel (ẩn ở tab Tổng quan) + `lookupItems` do tầng ghép truyền qua `GarageCashflowExtension.lookupItems`; nhóm chỉ ẩn khi rỗng, nên tab Tổng quan vẫn có menu. Tầng ghép `app/composition/GarageCashflowDebtsPage.tsx` (`useGarageFinanceExtension` = công nợ + `useGarageReconcileLookup`) gắn "Đối chiếu thu chi" (quyền `garage_cashflow:read`, mở `ReconciliationGarageDrawer` theo kỳ) cho cả khi không có quyền công nợ; module thu chi không import `cases-garage`.
- Bố cục (KINDU-3124): drawer truyền `columns={4}` cho `GarageCaseVoucherForm` (xl 4 cột: Số tiền, Ngày, Hình thức, Nội dung cùng hàng; mobile 1 cột; modal phiếu DV và công nợ giữ 2 cột). Radio Loại phiếu, Bên trả dùng `optionsLayout: V2RadioCardLayout.INLINE`. KINDU-3159: Loại phiếu chiếm cả hàng; công tắc "Phiếu dự kiến" (`GarageVoucherExpectedToggle`, đóng khung như thẻ radio, `garage-voucher-expected`) nằm ngay cạnh Thu/Chi qua `withGarageVoucherTypeAddon` (file `GarageCaseVoucherForm.typeRow.tsx`), mô tả `expectedHint` chỉ hiện qua icon chấm than `V2InfoHint` (desktop hover/focus = tooltip, mobile chạm = popover). Bên trả là combobox (KH/BH) cùng hàng với Đối tượng và Biển số (lưới 1+2+1 ở xl), đứng trước ô đối tượng; modal 2 cột cả hàng ngay trên ô tên đối tượng; phiếu chi không có Bên trả. Nhãn "Nội dung" hiển thị đầy đủ (`garageVoucherContentLabel`), giá trị lưu không đổi; chọn "BH thanh toán" tự đặt Bên trả = Bảo hiểm (và KH tương tự, `switchGarageVoucherContent`).
- Vừa một màn hình (2026-12-26): ở drawer (`columns={4}`) bốn nhóm đầu phải nằm gọn trong một màn 1440x900, kể cả khi mở từ sao kê; người dùng chỉ cuộn để xem Đối tượng & chuyển khoản. Cách làm: Đính kèm và Ghi chú cạnh nhau (`garageVoucherExtrasClass`), ô tải tệp `compact`, nhãn "Loại phiếu" và "Ghi chú" chỉ còn cho trình đọc màn hình (`hideLabel` của `V2FormGrid`), gợi ý loại phiếu cùng hàng Thu/Chi và nói luôn trạng thái sau khi lưu (`receiptStatus`, `paymentStatus`), các nhóm cách nhau 12px. Thêm ô hoặc dòng chữ vào bốn nhóm này thì đo lại chiều cao. Modal 2 cột giữ bố cục cũ.
- Mục lục thay tab (KINDU-3186, thay tab QR của KINDU-3124): tạo/sửa không có tab drawer; một `GarageCaseVoucherForm` có thanh `V2SectionNav` dính đầu thân drawer ("Mục lục phiếu"), các nhóm theo thứ tự `GarageVoucherNavKey`: Thông tin phiếu · Xe và phiếu dịch vụ · Đính kèm · Ghi chú · Đối tượng & chuyển khoản (slot `transferSlot` = `GarageCashflowPaymentQr`, để cuối vì dài nhất). Bấm mục thì cuộn tới nhóm (mở nhóm đang thu gọn), mục của nhóm đang xem có `aria-current="location"`. Thanh kiểu dòng chữ có vòng trạng thái (KINDU-3200, xem `standardize-drawer` mục "Chọn tab hay mục lục"). Hook `useGarageCashflowSectionNav(t, form, recordId, pendingCount)` trả `{ bodyRef, items, attachmentCount, requestReveal }`; mỗi mục có `shortLabel` (key `v2.garageCaseVouchers.form.sectionShort.*`: Thông tin, Đối tượng, Chuyển khoản, Đính kèm, Ghi chú; màn xem thêm Phiếu DV) và `progress` (tỉ lệ ô bắt buộc đã điền, KINDU-3210); trạng thái lấy từ luật core `garageVoucherSectionStates` (`GarageCaseVoucherForm.status.ts`):

| Nhóm | Chưa có | Chưa đủ | Đã có | Lỗi |
|---|---|---|---|---|
| Thông tin phiếu | chưa có số tiền và nội dung | thiếu một trong hai (`amount`, `paymentContent`) | có số tiền > 0 và nội dung | lỗi ô của nhóm |
| Đối tượng và xe | không tên, biển số, phiếu DV | có dòng phiếu DV thiếu phiếu hoặc số tiền (`caseRow`) | có tên, biển số hoặc phiếu DV | `splitError` |
| Chuyển khoản & QR | chưa có ô bắt buộc nào | thiếu một phần: phiếu chi `bank`, `accountNumber`; phiếu thu `companyAccount` | đủ | số TK sai (`isCashflowAccountNumberInvalid`) |
| Đính kèm | 0 tệp | | có tệp (tệp chờ tải khi tạo, danh sách tệp khi sửa) | |
| Ghi chú | trống | | có chữ | lỗi ô |

Lỗi luôn đè các trạng thái khác. Phiếu thu mới có sẵn nội dung mặc định nên Thông tin phiếu bắt đầu ở "chưa đủ" (thiếu số tiền). Lưu bị chặn thì `requestReveal()` cuộn tới nhóm lỗi đầu tiên. Màn xem: các nhóm có dữ liệu hiện ✓ (Chuyển khoản khi có số TK hoặc tài khoản công ty, Đính kèm khi có tệp). Ô Đối tượng (`CashflowPartnerAutocomplete`) và 3 ô của nhóm QR dùng `size="sm"` (cao 32px như các ô khác, `V2AutocompleteInput` có prop `size`). Xem: tab "Chi tiết" | "Trừ công nợ"; Chi tiết có mục lục (Thông tin phiếu, Phiếu dịch vụ cấn trừ nếu có, Đính kèm, Chuyển khoản & QR). Nhãn tab xem không bọc `V2Text` (KINDU-3159: base `text-foreground` đè chữ trắng của tab đang chọn).
- Đính kèm (KINDU-3124): tối đa 3 tệp mỗi phiếu (server chặn tệp thứ 4 bằng 400; phiếu hủy không thêm/xóa được). Tạo: `V2PendingFilesField`, tải sau khi POST thành công; tải lỗi thì phiếu vẫn lưu, toast cảnh báo `toast.uploadFailed`; tệp chờ tính vào `dirty`. Sửa: `V2AttachmentsPanel maxFiles={3}`; xem: panel chỉ đọc trong tab Chi tiết.
- QR (KINDU-3057): nhóm "Chuyển khoản & QR" (một nhóm của form, KINDU-3186) trong drawer tạo/sửa/xem. Phiếu thu mới tự chọn tài khoản công ty; phiếu chi nhập ngân hàng + số TK người nhận. Payload tạo/sửa mang 6 field `qr*`. Bản in build ảnh QR trước khi in (lỗi thì in không QR).
- Phiếu dự thu / dự chi (KINDU-3095): API đã nhận `status: "EXPECTED"` khi tạo (không trừ công nợ). Nháp core có `expected?: boolean`, `toGarageVoucherPayload` gửi `status: "EXPECTED"` khi bật. Công tắc "Phiếu dự kiến" chỉ hiện khi tạo ở drawer thu chi (`GarageCaseVoucherForm` prop `allowExpected`), không có ở modal phiếu DV / công nợ; khi bật, ô Ngày ghi "Ngày dự kiến thu/chi". Sửa phiếu không đổi trạng thái; chuyển thành phiếu thật bằng lệnh "Xác nhận đã thu/chi".
- Xác nhận khi đóng (KINDU-3095): `useGarageCashflowForm` trả `dirty` (nháp, phiếu DV đã chọn hoặc QR khác bản đầu) và `changeQr(next, meta)`; thay đổi QR do section tự làm (`meta.auto`: tự điền tài khoản công ty, bỏ tài khoản lệch loại) dời mốc so, không tính là sửa. Drawer truyền `confirmOnClose={dirty}` (nút X, Esc) và nút Đóng ở footer gọi `requestClose` → `V2ConfirmModal` (key `v2.drawer.closeConfirm*`, mẫu RoleDrawer).
- Gợi ý đối tượng: nguồn là bảng `cashflow_partners_garage` (backfill từ phiếu cũ, ghi thêm mỗi lần lưu phiếu). Ô trống: 8 đối tượng dùng nhiều nhất (`use_count`, rồi `last_used_at`). Gõ tên hoặc số TK, gợi ý lấy từ `GET partners`; số TK nằm ở dòng phụ để bộ lọc phía client không bỏ kết quả khớp số TK. Chọn gợi ý: điền tên; phiếu thu đổi bên trả (KH/BH); phiếu chi điền ngân hàng, số TK, tên TK và bỏ tài khoản công ty. Modal phiếu DV và công nợ không có nhóm QR nên chỉ điền tên + bên trả.
- Một bảng duy nhất (KINDU-3043, 2026-12-04; tab "Dự thu chi" đã bỏ): cột `cashflowKind` (Thu / Chi / Dự thu / Dự chi, rule `cashflowKind()` ở core; dự = `status=EXPECTED`, chữ nghiêng), cột `signedAmount` (thu `+` xanh, chi `−` đỏ, phiếu hủy nhạt gạch ngang; rule `cashflowSignedAmount()`), cột `overdueBucket` có `defaultHidden: true` (chỉ phiếu dự thu có số ngày). Lọc/sort/summary đều theo khóa cột tính của API.
- Dòng tổng của bảng: `summaries.signedAmount` = thu − chi, không tính phiếu hủy.
- `V2Column.defaultHidden` (shared V2 table): cột ẩn khi người dùng chưa chọn hiện/ẩn; preset cột cũ còn khóa `receiptAmount`/`paymentAmount` bị bỏ qua.
- Đợt 2 (drawer tạo/sửa): mục lục lên header desktop (`headerNav`, xem `standardize-drawer` `v2-drawer.md`); mobile giữ mục lục trong thân. Số tiền có dòng "Bằng chữ:" (`V2AmountInWords`, key `v2.common.amountInWordsPrefix`). Khi chưa nhập số tiền (hoặc không > 0), các ô Bên trả, Đối tượng, Biển số và khối phiếu DV bị khóa bằng `fieldset disabled` + dòng gợi ý `amountFirstHint`. Lookup phiếu DV đọc thêm `cost`, `payableAmount`, `remainingPayable`, `customerReceivableAmount`, `insurerReceivableAmount` từ `GET /api/v2/cases-garage` (API không đổi); các số này vào dòng chia (`GarageVoucherCaseSplitItem`). Dropdown phiếu DV có dòng phụ `detail` ("Phải thu BH · KH · Phải trả", `garageVoucherCaseDebtDetail`); dưới ô phiếu DV đã chọn có khối `GarageVoucherCaseFinancials` (doanh thu, chi phí, phải thu BH/KH, còn phải thu, phải trả, còn phải trả), dòng không thuộc loại phiếu đang lập bị làm mờ. Dòng dữ liệu đã lưu (sửa phiếu cũ) chưa có các số này, nên khối hiện "—" cho tới khi chọn lại phiếu DV.
- Cấn trừ nhiều phiếu DV (KINDU-3125): drawer (tạo/sửa) đặt `GarageVoucherCaseSplitList` ở đầu nhóm "Đối tượng và xe" (slot `caseSlot`). Hook `GarageCashflowDrawer.splits.hook.ts`: dòng mới nhận phần chưa chia; chọn phiếu DV điền doanh thu (`totalAmountWithTax`) và còn phải thu (`outstandingAmount`, chỉ phiếu thu) từ lookup, số tiền trống thì gợi ý min(còn nợ, phần chưa chia); một dòng duy nhất đang bằng số tiền phiếu thì đi theo khi đổi số tiền phiếu. Lưu bị chặn khi tổng vượt, thiếu phiếu DV, số tiền ≤ 0 hoặc trùng (lỗi ở `form.splitError`, mục "Đối tượng và xe" chuyển trạng thái lỗi). Payload: tạo gửi `caseSplits` khi có dòng (không gửi `caseId`); sửa chỉ gửi `caseSplits` khi danh sách đổi. Sửa phiếu đọc `caseSplits` của `GET :id` (phiếu cũ: một dòng = cả phiếu); còn nợ của dòng = số dư hiện tại + phần phiếu đã trừ khi phiếu `PAID`. Xem: nhóm "Phiếu dịch vụ cấn trừ" (`garage-cashflow-case-splits`). Modal phiếu DV và modal công nợ vẫn một phiếu DV. Mở từ màn khác: `preset.case` (một phiếu, công nợ) hoặc `preset.cases` (nhiều phiếu kèm số tiền, bảng phiếu DV); `presetCaseSplit` trả mảng dòng chia; nhiều phiếu thì biển số và đối tượng (phiếu thu) chỉ điền khi mọi phiếu giống nhau. Chưa gỡ được phiếu DV khỏi phiếu (API không nhận `caseId: null`).
- Phiếu thu từ dòng sao kê (`preset.statement`, kiểu `GarageCashflowStatementSource`): đầu form có `GarageCashflowStatementNotice`; loại phiếu, số tiền, ngày, hình thức bị khóa (`lockedFields` của `GarageCaseVoucherForm`), ẩn công tắc dự kiến, tài khoản công ty chỉ còn tài khoản đã nhận tiền (`onlyAccountId`; tiền mặt là `null` nên không gán tài khoản nào), chia không quá số bên trả đang chọn còn nợ (`statement.debt`). `statement.create` thay lệnh tạo thường. Luật riêng ở `GarageCashflowDrawer.statement.ts`: bắt buộc đối tượng, ít nhất một phiếu DV, không chia quá số còn nợ, còn tiền chưa chia thì phải ghi chú. Nơi dùng: chat "Vì sao còn nợ?" của `debts-garage`.
- Lưu phiếu: kiểm nháp → gọi `duplicate-check` → có trùng thì mở `CashflowDuplicateModal` (người dùng vẫn lưu được) → POST/PATCH. Chọn phiếu DV điền sẵn biển số và đối tượng. Sửa phiếu không đổi được loại; nội dung cũ ngoài danh mục vẫn giữ được.
- Lệnh ghi (tạo, sửa, trạng thái, hủy) gửi qua `flowRequest`, trả `FlowResult`: phiếu ở `data`, số dư nợ ở `balances`. Có khoản nợ đổi (`changedVoucherBalances`, `adding` khác 0) thì hiện `GarageVoucherBalancesModal` (`components/garage-voucher-balances/`); trong drawer và modal tạo phiếu của phiếu DV, đóng hộp này mới đóng form. Phiếu dự kiến, chờ duyệt không đụng công nợ nên chỉ có toast. E2E đóng hộp bằng `closeVoucherBalances` ở `e2e/garage-voucher-helpers.mjs`.
- Hành động dòng theo `cashflowVoucherCommands(status)`: Tra cứu (xem, in), Thao tác (sửa, duyệt, xác nhận đã thu chi, hủy). Hủy mở xác nhận nói rõ phần trừ nợ sẽ được đảo; lỗi thì hộp vẫn mở.
- Ghi phiếu làm mới cả khóa công nợ (`["v2","debts-garage"]`) và phiếu DV (`["cases-garage"]`) theo gốc khóa, không import chéo module.

- Mục "Sao kê, sổ quỹ" khi xem phiếu (2026-12-27, KINDU-6514): `components/garage-cashflow-statement-link`. Hiện dòng tiền V2 đang gắn; `canUpdate` và có quyền nguồn (`sources` từ API) thì gắn, gỡ được. Hộp chọn chia "Gợi ý" và "Dòng khác", đổi từ khóa hoặc trang thì bỏ chọn. Mã dòng mở drawer bằng `openGlobalDocument` (không dùng mini view: thẻ nằm dưới drawer trên điện thoại). `affectsPosting` thì báo trước hạch toán chuyển sang dòng tiền. Gắn, gỡ làm mới thu chi, công nợ, phiếu dịch vụ, sao kê và sơ đồ chứng từ.

## 4. Kiểm thử

- E2E `bun run e2e:garage-voucher-statement-link` (14 kiểm tra, có ghi, tự dọn, ra trang lưu đồ).
- Vitest: `bunx vitest run src/v2/modules/cashflow-vouchers-garage src/v2/core/cashflow-vouchers src/v2/core/cases-garage/components/garage-case-vouchers`.
- Nav: `src/core/components/layout/adapters/__tests__/useV2AdaptedNavSections.test.ts`.
- E2E: `bun run e2e:garage-cashflow-v2` (25 kiểm tra, desktop + 390×844) và `bun run e2e:garage-cashflow-splits` (8 kiểm tra, cấn trừ 2 phiếu DV), chi tiết ở skill `erp-e2e-playwright`. Smoke API: `test/smoke/garage-cashflow-v2.smoke.mjs` của erp-api.

## 5. Việc để sau
- Gắn giao dịch ngân hàng; biểu đồ Tổng quan; phân bổ thủ công phiếu không gắn phiếu DV.
- Khi V2 thay V1: đổi URL chính sang `/garage-cashflow`, giữ slug cũ làm `LEGACY_SLUGS`, bỏ `adminOnly`, bỏ cầu ghi ngược V2 → V1.
- Đợt 4: dòng "Bằng chữ:" cùng một kiểu chữ (không in đậm số tiền). `GarageCashflowDrawer` là wrapper đặt `key` mới mỗi lần `state` chuyển từ null sang mở, nên mở "Tạo mới" lại luôn sạch (draft, dòng chia, tệp chờ, lỗi). Nút bỏ dòng phiếu DV nằm cạnh ô số tiền. `GarageVoucherCaseFinancials` thành mini table 2 hàng: Thu (doanh thu, phải thu BH, phải thu KH, đã thu, còn phải thu) và Chi (chi phí, phải trả, đã trả, còn phải trả); "đã thu"/"đã trả" tính ở client bằng `garageVoucherCaseSettled` (BH + KH − còn phải thu; phải trả − còn phải trả), hàng không thuộc loại phiếu đang lập bị mờ.
- Đợt 5: nhãn "Bằng chữ:" in đậm, phần chữ số tiền chữ thường. Drawer tạo/sửa truyền `partnerPlacement="transfer"` cho `GarageCaseVoucherForm`: Bên trả + Đối tượng (ô danh bạ `GarageCashflowPartnerField`) nằm đầu nhóm "Đối tượng & chuyển khoản", nhóm trên đổi tên "Xe và phiếu dịch vụ" (Biển số + phiếu DV cấn trừ). Lý do: danh bạ `cashflow_partners_garage` chỉ là bảng lưu nhanh người trả/nhận + tài khoản (không FK tới `garage_customers` hay bảo hiểm), phiếu chỉ lưu `partner_name` dạng chữ. Không đổi DB/API/RBAC. Mặc định `partnerPlacement="partner"` (modal tạo phiếu bên cases-garage giữ như cũ). Nhãn nhóm theo `garageVoucherSectionLabelKey`, lỗi `partnerName` và trạng thái mục lục theo `partnerPlacement`.
- Gỡ phụ thuộc core: `core/cashflow-vouchers` không import `core/cases-garage`. `CashflowVoucherInfo` và `buildCashflowColumns` nhận prop `formatContent` (mặc định in chuỗi đã lưu). Module garage truyền nhãn đầy đủ qua hook `useGarageCashflowContentFormatter` (`components/garage-cashflow-content/`), dùng chung cho bảng, drawer xem và in phiếu. Lọc/sắp xếp bảng vẫn theo chuỗi đã lưu.

## Drawer theo URL
- Phiếu đang xem nằm trên `?open=<số phiếu>` (`useGarageCashflowDrawerState` + `shared/hooks/useV2RecordRef`; nơi mở vẫn truyền id, link id cũ tự đổi sang số): mở bằng push, đóng bằng replace.
- Tạo và sửa giữ trong state, ưu tiên hơn URL, nên Back không làm mất form đang nhập.

## Số liệu tab chip (`/stats`)

- Chip đọc `GET cashflow-vouchers-garage/stats` theo khung chung `V2StatsResponse` (`total`, `groups`, `metrics`; `@/v2/shared/types`). Trang tổng quan giữ endpoint riêng (`dashboard`).
- Thêm số mới cho chip: bổ sung vào `stats` ở API, không gọi endpoint danh sách hay tổng quan chỉ để lấy số.
- Nút Làm mới phải tải lại cả `stats`: truyền `onRefresh` cho `V2ModulePage` kèm `useV2InvalidateQueries(<khóa stats>)`.

## Bố cục hai cột, chọn khoản nợ và ô Sao kê (2026-12-27, KINDU-6519)

Mục này thay các mô tả cũ ở trên về vị trí nhóm Đối tượng & chuyển khoản, tab Chi tiết | Trừ công nợ, và ô số tiền kèm bảng số liệu của dòng chia.

- Drawer cỡ `XL` hai cột, khung `CashflowVoucherFormLayout` / `CashflowVoucherDetailPane` của `core/cashflow-vouchers`. Tạo, sửa: Đối tượng & chuyển khoản, QR ở cột phải. Xem: lưới thông tin, tab con Phiếu DV & công nợ, Sao kê, Đính kèm; cột phải là số tiền, đối tượng, QR, ghi chú. Modal tạo phiếu trong phiếu dịch vụ giữ hai cột và vẫn tự chia.
- Chọn phiếu DV thì hiện bảng khoản nợ (`GarageVoucherDebtLineTable`, testid `garage-voucher-debt-line-<partyType>`), lấy từ `GET vouchers/case-debt-lines`. Tick thì điền sẵn số còn nợ, sửa được, quá số còn nợ thì cảnh báo Thu dư, Chi dư và vẫn lưu (gửi `acceptOver`); riêng hoa hồng báo lỗi. API báo số còn nợ đã đổi thì form tải lại, lưu lần nữa mới ghi. Luật thuần ở `garageVoucherDebtLine.rule.ts`; thao tác ở `GarageCashflowDrawer.picks.ts`, `.money.ts`, `.changes.ts`.
- Chưa gõ số tiền phiếu thì tự cộng; đã gõ thì phần chưa chọn khoản vào ô Khác (`GarageVoucherOtherAmount`), lớn hơn 0 phải có lý do, không trừ nợ. Hoa hồng không đi chung với NCC. Phiếu DV chưa có công nợ chỉ có một ô thu trước hoặc chi trước.
- Mỗi phiếu DV có dòng "Khác của phiếu này" (`GarageVoucherCaseOtherRow`): số tiền, lý do bắt buộc, tick một mình được, không trừ nợ. Nội dung không trừ nợ không có dòng này. Danh sách phiếu trong phiếu DV đọc `caseShare`, hiện phần của đúng phiếu đó.
- Phiếu lập từ dòng sao kê không chọn khoản (`debtLines` false), chỉ chia tiền theo phiếu DV.
- Ô Sao kê trong form (`garage-cashflow-statement-field`), không bắt buộc: chỉ hiện khi tiền qua tài khoản (Chuyển khoản, Chuyển khoản khác, Thẻ tín dụng) hoặc phiếu DV có hóa đơn (`asksForStatement`), và người dùng có quyền sao kê. Gửi `managementVoucherId` khi người dùng đổi. Đổi sang trường hợp không hiện thì bỏ dòng vừa chọn và báo.
- E2E: `bun run e2e:cashflow-drawer-unify` (23 kiểm tra).

## Hủy, gỡ nói trước phần bị gỡ (2026-12-29, KINDU-6640)

- Hộp hủy phiếu (`components/garage-cashflow-cancel-modal/`) và hộp gỡ sao kê chạy thử lệnh khi mở (`useGarageVoucherImpactQueries.ts`), liệt kê "Khi xác nhận" bằng `GarageVoucherImpact`: nợ tăng lại (chỉ cộng `balances` loại `DEBT_GARAGE`, vì lệnh gỡ trả số dư của dòng sao kê) và các `issues` mức `warning`.
- Lưu, duyệt, hủy, gắn, gỡ xong báo bằng `voucherSavedToast`: kèm phần đã cấn; `NETTING_SKIPPED` thì thành cảnh báo.
- E2E: `bun run e2e:garage-cashflow-one-rule`.

## Nội dung Thanh toán và trạng thái phiếu dịch vụ trên form (2026-12-29, KINDU-6678)

- Form gộp "1. KH thanh toán" và "3. BH thanh toán" thành một mục "1. Thanh toán" (`isGarageVoucherPayerContent`); giá trị lưu vẫn theo Bên trả, đổi Bên trả thì đổi theo. Danh sách, bộ lọc, bản in, báo cáo giữ hai tên.
- Ô chọn phiếu dịch vụ hiện `GarageCaseStatusBadge compact` ngay sau số phiếu (`V2ComboboxOption.badge`) và không liệt kê phiếu đã hủy (`column_operators` gửi API). Không có khoản để chọn thì câu giải thích lấy theo trạng thái phiếu (`garageVoucherNoDebt.rule.ts`); nơi mở drawer không truyền `status` thì hiện câu chung.
- "Khác của phiếu này" là dòng cuối của bảng khoản, không có khoảng trống ở giữa.
