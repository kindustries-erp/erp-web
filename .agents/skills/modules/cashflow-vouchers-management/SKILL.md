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
- Nút đầu trang là `V2SplitButton`, theo tab đang xem (`?tab=`): nút chính "Tạo giao dịch", menu bên cạnh (`cashflow-actions-menu`) có Import sao kê, Đối chiếu, Xuất Excel. Không có quyền tạo thì nút chính là "Thao tác", chỉ mở menu. Xuất Excel cần quyền đọc của tab; Import sao kê và Tạo giao dịch chỉ hiện khi có `CREATE` của nguồn đó (`BANK_STATEMENTS`/`CASH_STATEMENTS`). Tài khoản/sổ quỹ đang lọc là giá trị mặc định của ba drawer.
- Nhập tay: cặp phân loại/mục đích phải chọn cùng nhau; giờ nhập theo VN (gửi `+07:00`); chỉ gửi trường có giá trị. API không có xóa dòng nhập tay, nên dòng thử trên DB dev phải xóa mềm bằng SQL.
- Import (drawer hai tab Import, Lịch sử; ô tài khoản dùng chung, hiện "Import lần cuối · Sao kê tới"): chọn tệp → "Kiểm tra" (`import/preview`, không ghi) → "Import N dòng". Đổi tệp hoặc tài khoản thì kết quả kiểm tra bị bỏ và phải kiểm tra lại; kết quả về muộn bị bỏ qua (`revision` trong `.hook.ts`). Có dòng lỗi thì khóa nút Import.
- Dòng nghi trùng mặc định không ghi: khóa của dòng không tích gửi trong `skipKeys`. Đối chiếu số dư cuối (`balanceVerdict`) cộng thêm dòng nghi trùng đang tích có `countsInClosing`.
- File mẫu do API dựng cho mọi tài khoản và sổ quỹ. Chỉ nhận `.xlsx`, `.csv`. Không gửi `sourceType` trong multipart (API trả 400).
- `CashflowImportFileDrawer` (`V2FilePreviewPanel`) dùng cho cả tệp đang chọn lẫn file gốc ở lịch sử, mở chồng với `baseZIndex=600`.
- Khoảng thiếu sao kê (`CashflowStatementGaps`): hiện dưới ô tài khoản ở cả hai tab (`CashflowImportDrawer.account.tsx`, `GET import/gaps`) và trong kết quả Kiểm tra (`gapsAfter`). Có khoảng thiếu thì không hiện thêm cảnh báo lệch số dư cuối. `NO_BALANCE` và lỗi tải phải ghi rõ là chưa dò được. Key query nằm dưới `ROOT` nên tự tải lại sau khi import hoặc hoàn tác.
- Tab Lịch sử là `V2StandardTable` `mode="server"` 20 dòng/trang, Hoàn tác nằm ở menu dòng. Cột cuối không được có nút bấm vì menu dòng hiện đè lên; tên tệp dùng `V2TableText onTextClick` để không mất cú bấm đầu tiên khi ô tự bọc tooltip. Lô không có tệp gốc thì hộp xác nhận nói rõ phải có sẵn file để import lại.
- Hoàn tác lô (kết quả import và lịch sử) cần quyền `DELETE` của nguồn; lô đã gắn HĐ/cấn trừ/phiếu garage hoặc còn bút toán chờ duyệt/đã ghi sổ bị API từ chối và hiện thông điệp backend.
- Xuất Excel: "Theo kỳ" gửi `date_from`/`date_to` ngày trần; "Theo filter hiện tại" dùng truy vấn bảng do `onQueryChange` của `buildCashflowManagementTabs` lưu vào ref (`toCashflowManagementListParams`, bỏ phân trang). Cùng tham số thì API trả file cũ đã tạo (`reused`), nên số liệu mới thêm có thể chưa có trong file.
- Drawer cỡ `MD`, một cột, bật toàn màn hình (`enableFullscreen`), bốn tab chính (`.tabs.tsx`): "Chi tiết sao kê" / "Chi tiết sổ quỹ" (`.summary.tsx`), "Cấn trừ & liên kết" (`.panels.tsx`), "Chứng từ liên kết" (`.documents.tsx`), "Lịch sử". Không có `INVOICES:READ` thì tab giữa tên "Liên kết" và không có tab Lịch sử. Không có nút hành động chính trong thân drawer.
- Tab "Chứng từ liên kết" (KINDU-5339): sơ đồ chỉ xem, gọi `GET :id/traceability-graph` khi mở tab; ai xem được dòng tiền đều có tab. Bấm chứng từ mở drawer V2 bằng `openV2TraceDocument` (hóa đơn, dòng tiền, phiếu dịch vụ; loại khác `openErpDocument`). Dòng tiền của chi nhánh khác chi nhánh đang chọn thì báo không tải được.
- Sau mỗi lệnh ghi gọi `invalidateCashflow(client)` (`api/mutations/`): làm mới dữ liệu module và `v2TraceabilityKeys.all` (`v2/shared/utils`). Hóa đơn và phiếu dịch vụ cũng làm mới khóa này (`invalidateInvoiceCash`, `invalidateCaseData`). Hook sơ đồ đặt `refetchOnMount: true` vì app tắt mặc định này; bỏ đi thì mở lại tab vẫn thấy sơ đồ cũ.
- Thanh bước `V2SectionNav` riêng từng tab (`.steps.ts`): tab chi tiết có Thông tin, Đối tượng; tab giữa có Cấn trừ, Liên kết; Lịch sử không có; còn dưới hai bước thì ẩn. Bấm bước chỉ cuộn trong tab.
- Nút ở footer (`actions`, dựng trong `.actions.ts`): tab chi tiết đang sửa là Hủy / Lưu, đang xem trên mobile là Chỉnh sửa (header mobile không có nút này); tab giữa là Gắn đối tượng và Cấn trừ. Nút của từng dòng vẫn tại dòng.
- State sửa nhãn (`.labels.hook.ts`), phiếu nháp và đối tượng đang chọn (`.netoff.hook.ts`) giữ ở drawer (`.hook.ts`), nên đổi tab không mất dữ liệu và không hỏi. Chỉ hỏi khi bấm Hủy hoặc đóng drawer (phiếu nháp cấn trừ cũng tính là chưa lưu).
- Bảng có cột "Cấn trừ" (`netoffStatus`: NONE/PARTIAL/FULL) và "Chưa cấn" (`unnettedAmount`), lọc và sắp phía server.
- Hai mục tách nhau, mỗi mục có `V2InfoHint` (mục nhãn cũng có): "Cấn trừ công nợ hóa đơn" (trừ nợ thật) và "Liên kết tra cứu (không trừ nợ)". Người có `INVOICES:READ` chỉ thấy dòng `LINK` ở mục liên kết kèm số hóa đơn đã cấn; người không có quyền đó thấy cả hai loại kèm badge, không có ô tìm và nút gắn.
- Cả hai mục tìm hóa đơn bằng `V2SearchInput` (server, debounce 300ms, không còn modal chọn hóa đơn). Placeholder liệt kê trường tìm; mobile lặp lại thành dòng chữ vì placeholder bị cắt. Muốn chữ 16px trên mobile phải dùng `text-[16px]` (`text-base` của token chỉ 14px).
- Phân loại / Mục đích chỉ phục vụ báo cáo; nhập sao kê không tự phân loại.
- "Đã link" gồm link V2 (`LINK`) và cấn trừ V1 (`NET_OFF`, chỉ đọc). Link không trừ công nợ, không sinh bút toán.

## Cấn trừ và đối chiếu (API `/api/v2/netoff-flow-finance`)

- Mục "Cấn trừ hóa đơn" trong drawer (cần `INVOICES:READ`): `NetoffPanel` của `core/netoff`; module chỉ nối API (`cashflowNetoffApi`, `useCashflowNetoff`). Cấn trừ trừ công nợ thật, khác mục liên kết. Drawer hóa đơn dùng cùng panel với `perspective="target"` (hóa đơn chọn dòng tiền); thêm chữ đổi nghĩa thì khai ở `netoffText.hook.ts`.
- Cấn theo đối tượng: dòng chưa có đối tượng thì chọn ngay trong tab (`.partner.tsx`, `BusinessPartnerPicker`, lưu qua sửa nhãn). Có đối tượng thì `NetoffPanel` nhận `partner` (thẻ công nợ, "Phân bổ tự động" đổ đề xuất của server vào phiếu nháp, "Để trên đối tượng" kèm link `/invoice-debts`, cảnh báo HĐ khác đối tượng). Tab Lịch sử dùng `NetoffHistoryList`.
- Nút "Đối chiếu" trên trang: `ReconciliationFinanceDrawer` + `ReconciliationPanel` của `core/reconciliation`; core nhận `ReconciliationPort`, không biết URL. Drawer gọi `useReconciliationPanel(port, open)` và truyền `state` cho panel; nút "Áp dụng N thay đổi" ở footer.
- `core/reconciliation` dùng chung với đối chiếu thu chi PDV (skill `garage-cases`): thêm loại `CREATE`/`MISMATCH`/`MISSING`, `selectable: false` là mục chỉ xem, `textScope` của port thay chữ chung theo module, `hideRange`/`accounts` rỗng ẩn ô ngày và ô tài khoản ở bước tải file.
- KINDU-5149 (2026-12-18): core thêm drawer xem trước `ReconciliationReviewDrawer` (khi `preview.review` có và panel nhận `reviewView`) và `ReconciliationChange.warning` (mặc định không chọn). Đối chiếu sao kê không trả `review`, không truyền `reviewView`: vẫn dùng bảng khác biệt và nút áp dụng ở footer như cũ.
- KINDU-5162 (2026-12-18): core lịch sử đổi nhãn theo loại lô (`historyStatusKey`: Đã xuất file, Chưa áp dụng, Đã áp dụng, Đã bỏ, Đã hoàn tác), cột "Đã áp / thay đổi", gợi ý "Ý nghĩa trạng thái". Port thêm tùy chọn `discard`, `downloadResult` (sao kê có từ KINDU-5193, xem dưới).
- KINDU-5193 (2026-12-21): đổi tên `reconciliationFinanceApi` (`RECONCILIATION_FINANCE_BASE`), thư mục `drawers/reconciliation-finance-drawer/` (`ReconciliationFinanceDrawer`, `useReconciliationFinancePort`). API sao kê đã trả `appliedCount`, `hasResultFile`: port truyền thêm `discard` (`POST :id/discard`) và `downloadResult` (`GET :id/file?variant=result`, tên `reconciliationResultFileName`), nên lịch sử sao kê có "Bỏ lô", "Tải file kết quả" và cột "x/y" như garage. Apply, discard, revert gọi qua `flowRequest` (`shared/api/flowResult.ts`, có `Idempotency-Key`) và nhận `FlowResult`; port trả `.data`. Lệnh bị từ chối (400 `{message, issues}`, vd. `RECONCILIATION_STALE`) thì panel hiện `V2FlowIssues` (hook `ReconciliationPanel.feedback.ts` của core), thành công hoặc đóng panel thì xóa. Hướng dẫn có hình: `e2e/.artifacts/doi-chieu-so-quy-guide/HUONG-DAN-DOI-CHIEU-SO-QUY.md` (chỉ ở máy chạy E2E).
- Hộp xác nhận mở trên drawer phải đặt cả `className` và `overlayClassName`, lớp nội dung cao hơn lớp phủ; chỉ đặt lớp phủ thì nút không bấm được (jsdom không bắt được).
- Tải file trả blob: lỗi cũng là blob, `readBlobError` đổi lại JSON để hiện thông báo server.

## 4. Kiểm tra

- Unit: `bunx vitest run src/v2/modules/cashflow-vouchers-management src/v2/core/cashflow-vouchers`
- E2E: `bun run e2e:cashflow-netoff-v2` (cấn trừ, đối chiếu, hoàn tác, 390px; CÓ GHI DB và R2)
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
