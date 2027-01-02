---
name: cashflow-vouchers-management
description: Module tri thức Sao kê & sổ quỹ V2 trong erp-web (src/v2/modules/cashflow-vouchers-management, route /cashflow-management theo quyền bank_statements/cash_statements, API /api/v2/cashflow-vouchers-management và /api/v2/cashflow-links-flow-finance): 2 tab Sao kê ngân hàng / Sổ quỹ, cột hóa đơn đã link và lọc đã/chưa link, drawer xem và sửa nhãn (ghi chú, đối tác, chi nhánh, phân loại, mục đích), gắn / gợi ý / gỡ hóa đơn chỉ để tra cứu, nhập tay giao dịch, import file sao kê (hoàn tác lô), xuất Excel (tái dùng BankStatementExportDrawer variant cashflow), cấn trừ hóa đơn trong drawer (core/netoff) và đối chiếu bằng file Excel (core/reconciliation). Đọc trước khi sửa trang sao kê/sổ quỹ V2.
---

# Sao kê & sổ quỹ V2 - Frontend (`erp-web`)

## 1. Phạm vi

- Trang `/cashflow-management` (trước là `/cashflow-management-v2`), ai có quyền đọc `bank_statements` hoặc `cash_statements` đều thấy; nút tạo/sửa theo quyền từng nguồn. Trang V1 cũ đổi thành `/cashflow-legacy`, chỉ `admin@` và `admin-*@liouni.com`. Menu mục KẾ TOÁN "Sao kê & sổ quỹ".
- Chưa có (đợt sau): hạch toán, danh mục tài khoản/sổ quỹ, link từ phía hóa đơn, gắn phiếu garage, sửa category.
- Không gọi API `bank-transactions-core`.

## 2. Cấu trúc

- Lõi `src/v2/core/cashflow-vouchers`: `CashflowInvoiceLinks`, `CashflowInvoiceSuggestions`, giá trị và nhãn phân loại/mục đích (`cashflowAttributes`, `cashflowAttributeLabels`; `bank-statements` re-export từ đây).
- Module: `api/` (client, DTO, query, mutation; `cashflowImportApi.ts` cho kiểm tra, file mẫu, import, lịch sử và hoàn tác lô), `components/organisms/cashflow-management-table/`, `components/molecules/cashflow-management-actions/` (nút đầu trang), `components/molecules/{cashflow-import-result,cashflow-import-file-list,cashflow-statement-gaps}/`, `components/organisms/{cashflow-import-preview,cashflow-import-history}/`, `pages/cashflow-management-list/`, `drawers/cashflow-management-drawer/` (xem, sửa nhãn), `drawers/cashflow-manual-drawer/` (nhập tay), `drawers/cashflow-import-drawer/`, `drawers/cashflow-export-drawer/`, locale `v2.cashflowManagement.*` (`manual`, `import`, `export`).
- Xuất Excel dùng lại `v2/modules/bank-statements` (`BankStatementExportDrawer variant="cashflow"`, `cashflowManagementExportApi`, `buildExportPayloadV2`); `v2/core/export-jobs` giữ nguyên.
- Tùy chọn chi nhánh dùng chung: `src/v2/shared/api/v2BranchOptionsApi.ts`.

## 3. Hành vi cần nhớ

- Tab theo quyền `BANK_STATEMENTS` / `CASH_STATEMENTS`; sửa và link cần quyền UPDATE theo nguồn của dòng.
- Cột Số tiền: một cột có dấu `signedAmount` (`buildCashflowAmountColumns` của lõi, dùng chung với phiếu thu chi garage), tổng là Thu − Chi; không còn cột Thu / Chi riêng.
- URL: `?tab=overview|bank|cash|partners`, `?period=` (kỳ của Tổng quan và Theo đối tượng), `?bankAccount=`, `?cashBook=`, `?open=<id>`.
- `partnerName` của API là tên đối ứng chép từ sao kê; đối tác đã chọn là `partnerMasterName`. Lọc/sắp cột Đối tác (khóa `partnerName`) theo tên đang hiện: danh mục, rồi `partnerName`, rồi `correspondentName`. Đổi tài khoản/sổ quỹ khi đang ở trang 2 trở đi thì bảng dựng lại ở trang 1.
- Form chỉ gửi trường đã đổi. Đối tượng lấy từ hóa đơn (chưa có trong danh mục) phải tạo trước vì API chỉ nhận `partnerId`.
- Nút đầu trang là `V2SplitButton`, theo tab đang xem (`?tab=`): nút chính "Tạo giao dịch", menu bên cạnh (`cashflow-actions-menu`) có Import sao kê, Đối soát với hóa đơn, Xuất Excel. Không có quyền tạo thì nút chính là "Thao tác", chỉ mở menu. Xuất Excel cần quyền đọc của tab; Import sao kê và Tạo giao dịch chỉ hiện khi có `CREATE` của nguồn đó (`BANK_STATEMENTS`/`CASH_STATEMENTS`). Tài khoản/sổ quỹ đang lọc là giá trị mặc định của ba drawer.
- Nhập tay: cặp phân loại/mục đích phải chọn cùng nhau; giờ nhập theo VN (gửi `+07:00`); chỉ gửi trường có giá trị. API không có xóa dòng nhập tay, nên dòng thử trên DB dev phải xóa mềm bằng SQL.
- Import (drawer hai tab Import, Lịch sử; ô tài khoản dùng chung, hiện "Import lần cuối · Sao kê tới"): chọn tệp → "Kiểm tra" (`import/preview`, không ghi) → "Import N dòng". Đổi tệp hoặc tài khoản thì kết quả kiểm tra bị bỏ và phải kiểm tra lại; kết quả về muộn bị bỏ qua (`revision` trong `.hook.ts`). Có dòng lỗi thì khóa nút Import.
- Dòng nghi trùng mặc định không ghi: khóa của dòng không tích gửi trong `skipKeys`. Đối chiếu số dư cuối (`balanceVerdict`) cộng thêm dòng nghi trùng đang tích có `countsInClosing`.
- File mẫu do API dựng cho mọi tài khoản và sổ quỹ. Chỉ nhận `.xlsx`, `.csv`. Không gửi `sourceType` trong multipart (API trả 400).
- `CashflowImportFileDrawer` (`V2FilePreviewPanel`) dùng cho cả tệp đang chọn lẫn file gốc ở lịch sử, mở chồng với `baseZIndex=600`.
- Khoảng thiếu sao kê (`CashflowStatementGaps`): hiện dưới ô tài khoản ở cả hai tab (`CashflowImportDrawer.account.tsx`, `GET import/gaps`) và trong kết quả Kiểm tra (`gapsAfter`). Có khoảng thiếu thì không hiện thêm cảnh báo lệch số dư cuối. `NO_BALANCE` và lỗi tải phải ghi rõ là chưa dò được. Key query nằm dưới `ROOT` nên tự tải lại sau khi import hoặc hoàn tác.
- Tab Lịch sử là `V2StandardTable` `mode="server"` 20 dòng/trang, Hoàn tác nằm ở menu dòng. Cột cuối không được có nút bấm vì menu dòng hiện đè lên; tên tệp dùng `V2TableText onTextClick` để không mất cú bấm đầu tiên khi ô tự bọc tooltip. Lô không có tệp gốc thì hộp xác nhận nói rõ phải có sẵn file để import lại.
- Hoàn tác lô (kết quả import và lịch sử) cần quyền `DELETE` của nguồn; lô đã gắn HĐ/cấn trừ/phiếu garage hoặc còn bút toán chờ duyệt/đã ghi sổ bị API từ chối và hiện thông điệp backend.
- Xuất Excel: "Theo kỳ" gửi `date_from`/`date_to` ngày trần; "Theo filter hiện tại" dùng truy vấn bảng do `onQueryChange` của `buildCashflowManagementTabs` lưu vào ref (`toCashflowManagementListParams`, bỏ phân trang). Cùng tham số thì API trả file cũ đã tạo (`reused`), nên số liệu mới thêm có thể chưa có trong file.
- Drawer cỡ `XL` hai cột (KINDU-6519), khung lấy từ `core/cashflow-vouchers` (`CashflowVoucherFormLayout`, `CashflowVoucherDetailPane`), cùng khung với thu chi Garage. Hai tab chính: Chi tiết và Lịch sử (cần `INVOICES:READ`). Màn xem (`.view.tsx`): lưới thông tin ở trên, tab con Cấn trừ, Liên kết, Đính kèm ở dưới; cột phải (`.side.tsx`, testid `cashflow-drawer-side`) là Số tiền, Đối tượng, QR, Ghi chú. Cột phải nằm ngoài testid của cột chính.
- Sơ đồ chứng từ (KINDU-5339) nằm trong tab con Liên kết: chỉ xem, gọi `GET :id/traceability-graph`; ai xem được dòng tiền đều có. Bấm chứng từ mở drawer V2 bằng `openV2TraceDocument` (loại khác `openErpDocument`). Dòng tiền của chi nhánh khác chi nhánh đang chọn thì báo không tải được. Link có `drawerTab` cũ (cấn trừ, chứng từ, lịch sử) đổi sang chỗ mới bằng `toCashflowDrawerTab` (`cashflowDrawerTabs.rule.ts`).
- Sau mỗi lệnh ghi gọi `invalidateCashflow(client)` (`api/mutations/`): làm mới dữ liệu module và `v2TraceabilityKeys.all` (`v2/shared/utils`). Hóa đơn và phiếu dịch vụ cũng làm mới khóa này (`invalidateInvoiceCash`, `invalidateCaseData`). Hook sơ đồ đặt `refetchOnMount: true` vì app tắt mặc định này; bỏ đi thì mở lại tab vẫn thấy sơ đồ cũ.
- Mục lục trên header chỉ có ở form tạo và sửa (`useCashflowFormNav`); màn xem dùng tab con nên không có mục lục.
- Nút ở footer (`actions`, dựng trong `.actions.ts`): đang sửa là Đóng / Lưu ("Hủy" bên garage nghĩa là hủy phiếu nên không dùng), đang xem trên mobile là Chỉnh sửa; tab con Cấn trừ là Gắn đối tượng và Cấn trừ. Nút của từng dòng vẫn tại dòng.
- State sửa nhãn (`.labels.hook.ts`), phiếu nháp và đối tượng đang chọn (`.netoff.hook.ts`) giữ ở drawer (`.hook.ts`), nên đổi tab không mất dữ liệu và không hỏi. Chỉ hỏi khi bấm Hủy hoặc đóng drawer (phiếu nháp cấn trừ cũng tính là chưa lưu).
- Bảng có cột "Cấn trừ" (`netoffStatus`: NONE/PARTIAL/FULL) và "Chưa cấn" (`unnettedAmount`), lọc và sắp phía server.
- Hai mục tách nhau, mỗi mục có `V2InfoHint` (mục nhãn cũng có): "Cấn trừ công nợ hóa đơn" (trừ nợ thật) và "Liên kết tra cứu (không trừ nợ)". Người có `INVOICES:READ` chỉ thấy dòng `LINK` ở mục liên kết kèm số hóa đơn đã cấn; người không có quyền đó thấy cả hai loại kèm badge, không có ô tìm và nút gắn.
- Cả hai mục tìm hóa đơn bằng `V2SearchInput` (server, debounce 300ms, không còn modal chọn hóa đơn). Placeholder liệt kê trường tìm; mobile lặp lại thành dòng chữ vì placeholder bị cắt. Muốn chữ 16px trên mobile phải dùng `text-[16px]` (`text-base` của token chỉ 14px).
- Phân loại / Mục đích chỉ phục vụ báo cáo; nhập sao kê không tự phân loại.
- "Đã link" gồm link V2 (`LINK`) và cấn trừ V1 (`NET_OFF`, chỉ đọc). Link không trừ công nợ, không sinh bút toán.

- Cột Loại (2026-12-31, KINDU-6984): khóa `voucherType` (Thu / Chi), đứng đầu bảng ở cả ba chế độ xem vì trang này không có cột Trạng thái; dựng bằng `buildCashflowKindColumn` của lõi (garage dùng khóa `cashflowKind` với bốn giá trị). Không ghim sẵn bộ lọc Loại.
- Chế độ xem và hàng bộ lọc (2026-12-31, KINDU-6917): bảng Sao kê và Sổ quỹ có ba chế độ `CashflowManagementView` (Tổng quan, Đối soát hóa đơn, Tất cả cột) ở `cashflowManagement.views.ts`. `applyCashflowViewLayout` đặt thứ tự và `defaultHidden`, item dropdown mang `columns` rỗng nên "Đặt lại cột" về đúng chế độ đang chọn. Thêm cột mới phải khai vào đây.
- Chế độ ban đầu (`useCashflowManagementViews`): đã chọn thì theo lựa chọn; chưa chọn mà đã tự ẩn hoặc sắp cột thì Tất cả cột; còn lại là Tổng quan. Mỗi tab nhớ riêng.
- Ghim sẵn Kỳ, Mục đích, Cấn trừ (`cashflowManagementList.toolbar.ts`). Kỳ (`periodDate`, cột ẩn sẵn, theo ngày giao dịch) mở ở tháng này cho cả Sao kê và Sổ quỹ (`useCashflowTabQueries.ts`, KINDU-6971); số trên tab vẫn đếm mọi giao dịch. Biểu đồ Tổng quan theo tháng mở bảng bằng Kỳ, theo quý hoặc năm mở bằng khoảng `transDate`. Ô tài khoản/sổ quỹ không phải cột nên nằm ở `toolbarExtra` đầu hàng, không còn trong ngăn Bộ lọc; ô rộng 160px bằng ô tìm kiếm, chữ "Tài khoản: Tất cả" (KINDU-6990). Cột Ngày ghi ngày giờ một dòng (`inline`, 160px), cột Mã giao dịch 208px đủ hiện mã 18 ký tự. Gợi ý trong popup lọc chưa theo tài khoản đang chọn vì API chưa nhận tham số.

## Cấn trừ và đối chiếu (API `/api/v2/netoff-flow-finance`)

- Mục "Cấn trừ hóa đơn" trong drawer (cần `INVOICES:READ`): `NetoffPanel` của `core/netoff`; module chỉ nối API (`cashflowNetoffApi`, `useCashflowNetoff`). Cấn trừ trừ công nợ thật, khác mục liên kết. Drawer hóa đơn dùng cùng panel với `perspective="target"` (hóa đơn chọn dòng tiền); thêm chữ đổi nghĩa thì khai ở `netoffText.hook.ts`.
- Cấn theo đối tượng: dòng chưa có đối tượng thì chọn ngay trong tab (`.partner.tsx`, `BusinessPartnerPicker`, lưu qua sửa nhãn). Có đối tượng thì `NetoffPanel` nhận `partner` (thẻ công nợ, "Phân bổ tự động" đổ đề xuất của server vào phiếu nháp, "Để trên đối tượng" kèm link `/invoice-debts`, cảnh báo HĐ khác đối tượng). Tab Lịch sử dùng `NetoffHistoryList`.
- **Đối soát trên web** (2027-01-01, KINDU-7152), route riêng `/finance-reconciliation?source=BANK|CASH&from&to&sheet=` (`standalonePages.config.tsx`, trang `pages/finance-reconciliation/`). Dựng trên `core/reconciliation` giống đối soát garage (skill `garage-cases`): `ReconciliationPage` → `ReconciliationWorkspace` → `ReconciliationSheetGrid`. Không còn tải, nạp file Excel.
  - Mở từ: nút "Đối soát với hóa đơn" ở Sao kê, Sổ quỹ (`ReconciliationFinanceDrawer`: Chọn kỳ, Đang điền dở, Lịch sử ghi) và "Đối soát với sao kê" ở trang Hóa đơn. URL dựng bằng `financeReconciliationUrl` của `core/cashflow-vouchers`; module Hóa đơn không import module này.
  - Hai sheet điền (Theo sao kê, Theo hóa đơn) dùng chung nháp theo cặp, nên điền một bên thì bên kia đúng ngay. Quy tắc ở `domain/financeRecon*.rule.ts`: `Model` tính số còn lại và kết luận, `Draft` sửa nháp, `Sheet` dựng hàng và hàng tổng, `Columns` khai cột, `Picker` danh sách chọn.
  - **Bảng tính, Excel có công thức** (KINDU-7199): công thức năm sheet ở `domain/financeReconWorkbook.rule`, khung ở `core/reconciliation`. Còn lại, Kết luận, Đã dùng là công thức; phần cấn nơi khác và phần không phải cấn nằm ở cột phụ ẩn. Đổi cách tính ở `financeReconModel.rule` thì sửa công thức tương ứng.
  - Nút nhận gợi ý hàng loạt chỉ lấy gợi ý chắc của các hàng đang hiện. Cặp của phiếu garage khóa, bấm mở đối soát garage.
  - Dòng có nhiều chi nhánh mà chọn lại chi nhánh thì chỉ còn một. Dán hoặc xóa cả vùng bỏ qua ô đã có chứng từ.
  - E2E: `bun run e2e:finance-web-reconciliation`.
  - **Khu vực điền, hướng dẫn** (2027-01-02, KINDU-7241): mỗi sheet điền xếp thông tin gốc, cột điền liền nhau, rồi số tự tính; `tone: "fill"` quyết định dải khu vực (`zoneBands`), nền vàng và bút ở tên cột. Câu hướng dẫn cột ở `page.hints.<cột>`, lý do khóa ở `page.closed.*`, cách ghép ở `guide.topics.*` của locale. Mỗi sheet một cột Ghi chú; `memo` ẩn sẵn. Không còn cột ghi chú cấn trừ, nhưng sửa số tiền vẫn giữ `note` của cặp.
  - **Xem lại, so sánh lần ghi** (2027-01-02, KINDU-7267), dùng chung với garage ở `core/reconciliation`: menu lần ghi có Xem (`ReconciliationBatchDrawer`) và So với lần trước; tích hai lần rồi bấm So sánh 2 lần (`ReconciliationCompareDrawer`). Port khai `detail`, `compare` thì mới có nút. Kết quả so sánh do API tính, cộng dồn các lần ở giữa.
  - **Công thức trên trang** (KINDU-7267): ô tự tính hiện công thức ở thanh nhập, rê chuột hàng tổng cũng thấy. `sheetCellFormula.rule` viết địa chỉ theo chữ cột, số hàng đang thấy, từ cùng `ReconciliationSheetSpec` với bảng tính; cột trang không hiện ghi `[Tên cột]`, hàng liên quan bị lọc thì nhắc bỏ lọc. Đổi công thức thì test `checkPageFormulas` (`core/reconciliation/testing`) tính lại và so với số của ô.
  - **Bảng mới, Excel giữ bộ lọc** (KINDU-7267): `reconciliationSheetSources` tách từng điều kiện lọc cột và kết luận; `applyColumnFilters` đổi thành `columnFilters`, điều kiện nào lọc theo chữ ra khác trang thì giữ cách ẩn hàng. Ô tìm kiếm, Hàng đã sửa, Trong kỳ luôn là hàng ẩn. Tên cột có màu khu vực và ghi chú hướng dẫn.
  - **Ghép nhiều chứng từ**: nút + trong ô (`add` của `SheetGridCellView`), mờ khi hết tiền và bấm vào thì nhắc cách làm; menu chuột phải vẫn còn.
  - **Ô của hóa đơn** (sheet Theo hóa đơn): Mục đích, Ghi chú ghi vào hóa đơn bằng nháp `INVOICE`, cần thêm quyền sửa hóa đơn. Chiều tiền IN ứng với hóa đơn bán (`accounts.direction` OUT).
  - **Mục đích có tài khoản**: `financeReconPurpose.rule` và `purposeOptionsFor` dùng `accountOptions` (`shared/utils/v2AccountLabel`): `<mã> - <tên>`, xếp theo mã kiểu chuỗi, chưa khai thì cuối danh sách. Tài khoản từ `usePurposeAccountsQuery`; tải lỗi thì chỉ hiện tên.
  - **Chỉ kế toán tổng**: luôn đủ mọi chi nhánh. `useFinanceReconciliationAccess` (core) ẩn nút, `ReconciliationBranchGate` chặn trang với tài khoản giới hạn chi nhánh.
  - Mọi sheet mới nhất trước (`newestFirst`), xếp trước khi tách hàng theo cặp.
- KINDU-5162 (2026-12-18): core lịch sử đổi nhãn theo loại lô (`historyStatusKey`: Đã xuất file, Chưa áp dụng, Đã áp dụng, Đã bỏ, Đã hoàn tác), cột "Đã áp / thay đổi", gợi ý "Ý nghĩa trạng thái". Port thêm tùy chọn `discard`, `downloadResult` (sao kê có từ KINDU-5193, xem dưới).
- Lịch sử đối soát: `useReconciliationFinancePort` nối `reconciliationFinanceApi` (history, apply, discard, revert; tải file chỉ cho lô Excel cũ). Apply, discard, revert đi qua `flowRequest` và nhận `FlowResult`; lỗi 400 `{message, issues}` hiện bằng `V2FlowIssues`.
- Hộp xác nhận mở trên drawer phải đặt cả `className` và `overlayClassName`, lớp nội dung cao hơn lớp phủ; chỉ đặt lớp phủ thì nút không bấm được (jsdom không bắt được).
- Tải file trả blob: lỗi cũng là blob, `readBlobError` đổi lại JSON để hiện thông báo server.

## 4. Kiểm tra

- Unit: `bunx vitest run src/v2/modules/cashflow-vouchers-management src/v2/core/cashflow-vouchers`
- E2E: `bun run e2e:statement-invoice-filter-row` (chế độ xem, hàng bộ lọc; chung với Hóa đơn, không sửa chứng từ)
- E2E: `bun run e2e:cashflow-netoff-v2` (cấn trừ, liên kết, 390px; CÓ GHI DB)
- E2E: `bun run e2e:cashflow-management-v2` (xem, sửa nhãn, link) và `bun run e2e:cashflow-management-write-v2` (CÓ GHI DB: nhập tay BANK/CASH, file mẫu, xem tệp, kiểm tra, import, kiểm tra lại ra trùng, lịch sử, hoàn tác lô, khoảng thiếu sao kê, xuất Excel hai chế độ, mobile 390×844; 25/25 PASS ngày 2026-12-18 trên `erp_demo`). Xem skill `erp-e2e-playwright`.

## Có / Không hóa đơn (2026-12-20, KINDU-5375/5376)
- Thay bằng `CashflowInvoiceStatusField` từ 2026-12-22 (xem mục dưới).

## Mục đích B03, trạng thái hóa đơn, báo cáo B03 (2026-12-22, KINDU-5930/5931)

- `CashflowInvoiceStatusField` (từ 2026-12-23 nằm ở core `src/v2/core/cashflow-vouchers/components/molecules/cashflow-invoice-status-field`; hàm thuần `CASHFLOW_INVOICE_STATUSES`, `invoiceStatusOf` ở `domain/value-objects/cashflowInvoiceStatus.ts`; key `v2.cashflowVouchers.invoiceStatus.*`): Có HĐ / Không HĐ / Chưa có HĐ, để trống là chưa xác định; `invoiceStatusOf(record)` đọc `hasInvoice` cũ khi thiếu. Cột bảng `invoiceStatus` có lọc; chip danh sách cảnh báo khi còn dòng "Chưa có HĐ".
- Drawer sửa nhãn và nhập tay chỉ chọn Mục đích (`purposeOptionsFor(direction, t)`, lọc theo chiều, mô tả "Mã B03 xx"); nhóm hiện ở helperText, không còn ô Nhóm. Mirror catalog ở `src/v2/core/cashflow-vouchers/domain/value-objects/cashflowAttributes.ts` phải khớp API.
- B03 không còn là tab của trang này từ 2026-12-26 (KINDU-6420): xem ở Báo cáo tài chính, tab Lưu chuyển tiền tệ (skill `financial-statements-finance`). `CashflowManagementRoute` (`src/v2/app/composition/`) chuyển `/cashflow-management?tab=b03&branch=X` sang chỗ mới. Bảng vẫn ở core `cashflow-vouchers` (`CashflowB03Report` nhận `filter`, `report`, `isLoading`, `isError`; key `v2.cashflowVouchers.b03.*`).
- Cài đặt TK ngân hàng / sổ quỹ (V1 `src/modules/settings`) đã chuyển sang API V2 qua `financeMastersApi`, có trường Loại sổ, combobox chỉ TK gốc 111x/112x. Bảng V1 `erp_bank_accounts` / `erp_cash_books` không còn được cập nhật từ trang cài đặt.
- E2E: `bun run e2e:cashflow-b03` (chỉ đọc: B03 ở Báo cáo tài chính khớp API, drawer chỉ có Mục đích chiều thu đủ 13 mục, ô Hóa đơn 3 trạng thái, mobile 390×844). 9/9 PASS ngày 2026-12-26 trên `erp_demo`.

## Tổng quan và Theo đối tượng (2026-12-26, KINDU-6440)

- Thứ tự tab: Tổng quan, Sao kê, Sổ quỹ, Theo đối tượng. Không có `?tab=` thì mở Tổng quan; link cũ có `bankAccount`, `cashBook` hoặc bộ lọc `bank.*`/`cash.*` vẫn mở bảng (`defaultCashflowTab`).
- UI ở core: `CashflowOverview`, `CashflowPartnerFlow`; rule `cashflowOverview.rule.ts`; locale `cashflowOverview.locale.ts`. Module giữ API (`cashflowOverviewApi`), query, `CashflowOverviewTab`, `CashflowPartnersTab`, drawer `cashflow-partner-drawer`.
- Thu chi không tính chuyển nội bộ; số dư thì có, khớp B03. Thẻ của tab Theo đối tượng tính cả kỳ, không đổi theo tìm kiếm và bộ lọc.
- Bấm biểu đồ (`cashflowOverviewDrill.ts`): biểu đồ gộp mọi nguồn, bảng tách theo nguồn, nên tháng và mục đích mở bảng đầu tiên người dùng được xem. Bảng tháng còn gồm chuyển nội bộ.
- Thẻ của `V2StandardTable` trên điện thoại không nhận bấm cả dòng: cột tên/mã phải dùng `V2TableText onTextClick`. Bảng nằm trong trang tự cuộn cần `className="max-md:h-auto max-md:shrink-0"`, nếu không danh sách thẻ co về 0.
- Dùng chung: `V2PeriodBar` + `useV2PeriodBar` (khai `V2_PERIOD_PARAM` trong `sharedParams`), `useV2PeriodTrend`, `useV2TabDrill` (đưa `resetKeyOf` vào `resetKey` của tab đích), `V2RankedBarList`, `v2FlowColors` (xanh lá là vào/bán ra, cam là ra/mua vào).
- E2E chỉ đọc: `bun run e2e:finance-overview-v2`.

## Form chung, đính kèm và QR (2026-12-27, KINDU-6519)

- Một form cho cả tạo và sửa: `drawers/cashflow-voucher-form/` (`CashflowVoucherForm` cột trái, `.own` nhóm Quản lý, `.party` cột phải, `cashflowVoucherFormValues.rule.ts` đổi giá trị sang payload). Khi sửa, Loại, Số tiền, Ngày, Tài khoản và ba ô lấy từ sao kê (Tên trên sao kê, Mã giao dịch, Diễn giải) bị khóa vì là dữ liệu gốc.
- Bốn ô Số tiền, Ngày thu chi, Tài khoản, Mục đích phải nằm cùng chỗ với phiếu thu chi Garage; ở 1440×900 cột trái không được phải cuộn. E2E `cashflow-drawer-unify` đo cả hai.
- Đính kèm: tối đa 3 tệp, `cashflowManagementFilesApi` (`createV2OwnerFilesApi`). Khi tạo thì chọn trước, tải lên sau khi có id (`uploadV2PendingFiles`); tải lỗi thì giao dịch vẫn lưu và có cảnh báo.
- QR (`CashflowManagementPaymentQr`, chỉ ngân hàng): tiền vào lấy tài khoản công ty của dòng, tiền ra lấy ngân hàng và số tài khoản đối ứng. Thiếu số tài khoản hoặc không nhận ra ngân hàng thì ghi rõ thiếu gì (`cashflow-management-qr-gap`), không dựng mã đoán. Tạo tay tiền ra có thêm ô Ngân hàng nhận, Số tài khoản nhận.
- Thẻ QR trên màn hình chỉ có mã và logo (`TransferQrCardVariant.QR_ONLY`), dùng chung với thu chi Garage. `CashflowQrDetails` chọn dòng thông tin phía trên mã: `NONE` khi form đã có ô, `ACCOUNT` hoặc `FULL` ở màn xem. Nút Tải ảnh QR nằm ở chân thẻ (`footer` của `TransferQrPreview`), chụp thẻ `FULL` dựng ẩn ngoài màn hình, nên ảnh vẫn đủ thông tin.
- Ô chọn ngân hàng chỉ dựng phần đang thấy: E2E phải gõ tên để lọc.

## Tìm theo số và chat "Hỏi về dòng tiền" (2026-12-30, KINDU-6797)

- Ô tìm kiếm nhận số tiền và số hóa đơn; xử lý ở API, web chỉ đổi placeholder.
- Khung hỏi đáp dùng chung với chat công nợ garage: `V2QuestionChat`, `V2ChatChoices`, `useV2QuestionChat` (`src/v2/shared`). Thẻ trả lời, kiểu, locale ở lõi: `core/cashflow-vouchers/components/organisms/cashflow-question-chat/`, `v2.cashflowVouchers.question.*`. Module giữ `api/cashflowQuestionApi.ts` (`POST /ask`) và gắn chat trong `overlays` của `CashflowManagementListPage`, nên chat có ở mọi tab.
- Mã hiện cho người dùng là `referenceNumber || voucherCode` (`answerLineCode`), giống bảng và drawer. Chọn một dòng thì gửi `voucherCode` vì mã giao dịch có thể trùng.
- "Mở chi tiết" gọi `drawer.openDetail(id)`; trên điện thoại chat đóng trước.
- `V2FloatingChat` có `launcherAbovePagination`: nâng nút lên trên thanh phân trang (desktop). `V2DrawerFloatingDock` tự xếp cao hơn khi nút ở vị trí này. Trang có bảng nên bật.
- E2E: `bun run e2e:cashflow-question` (10 kiểm tra, chỉ đọc).
