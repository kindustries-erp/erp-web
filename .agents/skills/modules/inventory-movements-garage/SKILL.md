---
name: inventory-movements-garage-web
description: Module tri thức Frontend V2 cho Chứng từ kho Garage (danh sách gộp nhập mua hàng, nhập khác, xuất, điều chỉnh; thay trang Nhập kho Garage cũ) và Tồn kho Garage (số dư theo mã hàng, thẻ kho). Module giữ phần riêng của garage, ghép core `inventory-movements` và core `goods-receipts`. Đọc trước khi sửa trang kho garage.
---

# Module Tri Thức: Chứng từ kho và Tồn kho Garage (`inventory-movements-garage`)

## 1. Ranh giới Module và Core

- **Module** `src/v2/modules/inventory-movements-garage/`: API client, cấu hình ghép core, locale tiêu đề, 2 page và phần nhập mua hàng (`purchase-receipts/`, chuyển từ module `garage-goods-receipts` đã gỡ).
- **Core** `src/v2/core/inventory-movements/` (không chứa chữ "garage"): domain (dòng chứng từ, số dư, thẻ kho, rule), api (interface `InventoryMovementsApi`, keys, 4 query), component (badge loại và trạng thái, cột bảng chứng từ, cột bảng tồn, drawer chi tiết chỉ đọc, drawer thẻ kho), hook controller (`useStockVoucherListController`, `useStockBalanceListController`), locale `v2.inventoryMovements.*`, `core.manifest.json`.
- Phiếu nhập mua hàng dùng core `goods-receipts` (`GoodsReceiptDrawer`, `useGoodsReceiptListController`); cấu hình `purchase-receipts/garageGoodsReceipts.config.ts`.
- Chiều phụ thuộc: `modules -> core -> shared`. Core không import module; hai core không import nhau (page của module ghép chúng).

```
src/v2/modules/inventory-movements-garage/
├── api/garageStockApi.ts                 # implements InventoryMovementsApi (vouchers, ledger)
├── purchase-receipts/                    # api, dtos, domain, config phiếu nhập mua hàng
├── inventoryMovementsGarage.config.ts    # loại phiếu, tableId, keys, viewVisibility
├── inventoryMovementsGarage.locale.ts    # v2.garageStockVouchers.*, v2.garageStockBalances.*
├── pages/
│   ├── GarageStockVouchersPage.tsx / .hook.ts
│   └── GarageStockBalancesPage.tsx
└── tests/integration/
```

## 2. Trang Chứng từ kho (`/garage-stock-vouchers`, PageKey `garage-stock-vouchers`)

- `tableId` = `inventory-movements-vouchers-garage-table`; phiếu nhập mua hàng dùng `inventory-movements-receipts-garage-table`. Họ `inventory-movements-` đi qua API v2 `/api/v2/table-preferences` (đăng ký ở `V2_TABLE_PREFERENCES_V2_PREFIXES`).
- Dải tab dùng `tabVariant={V2ModulePageTabVariant.STATUS_CHIP}` (ánh xạ `V2TabBarVariant.STATUS_CHIP`: thẻ KPI bấm được trong một khung chung chỉ rộng bằng nội dung (không full width), nhiều tab thì cuộn ngang có snap; mỗi thẻ có nhãn + chấm `tone` (neutral/success/muted/warning), số lớn mono, thanh tỷ lệ so với tab đầu ("Tất cả"); component `TabBarChipView` + `TabBarChipItem` trong `v2-tab-bar`) và `tabBarClassName="pb-0"`. Số phiếu, giá trị và tooltip từng tab lấy từ `useStockVoucherStatsQuery` (`GET .../vouchers/stats`), builder `pages/GarageStockVouchersPage.chipStats.ts`. Giá trị trên chip không gồm phiếu hủy nên có thể khác dòng tổng của bảng.

- Danh sách gộp từ `GET /api/v2/inventory-movements-garage-vouchers` (4 loại: `PURCHASE_RECEIPT`, `OTHER_RECEIPT`, `ISSUE`, `ADJUSTMENT`). Tab pill: Tất cả + từng loại; mỗi tab gọi cùng API với `type`. Cột Loại và Trạng thái có bộ lọc; `column-options` qua `garageStockApi.voucherOptions`.
- API từ chối tham số lạ: `toGarageVoucherListParams` chỉ gửi `page, pageSize, search, sort, type, dateFrom, dateTo (từ dateRanges.voucherDate), column_filters, summary_keys`.
- Mở dòng: `PURCHASE_RECEIPT` mở `GoodsReceiptDrawer` đầy đủ (sửa nháp, nhập kho, hoàn nhập, xóa); loại khác mở `StockVoucherDetailDrawer` chỉ đọc (`GET .../inventory-movements-garage-{receipts|issues|adjustments}/:id`). Tạo, sửa, ghi sổ cho Xuất, Điều chỉnh, Nhập khác: Đợt 2 (chưa làm).
- Khóa cache: phiếu nhập mua hàng dùng chung tiền tố `["v2-garage-stock"]` với chứng từ và tồn kho, nên ghi sổ hoặc hoàn nhập làm mới cả danh sách gộp và số dư.
- Route cũ `/garage-goods-receipts`, `/v2/garage-goods-receipts` vẫn mở trang này (giữ `?fromOrder=` và `?receipt=`); `LEGACY_SLUGS` trong `shared/utils/pageUrl.ts` ánh xạ key cũ.
- Quyền: `garage_stock_vouchers:read` (menu và API). Thao tác trên phiếu mua hàng vẫn theo `garage_goods_receipts`.

## 3. Trang Tồn kho (`/garage-stock-balances`, PageKey `garage-stock-balances`)

- Tab theo thứ tự: Tất cả (mặc định), Còn hàng, Hết hàng, Tồn âm. Có chế độ xem Tổng quan và Tất cả cột (`stockBalanceViewVisibility`, core).
- Cột: Mã hàng, Tên hàng, ĐVT, Nhập, Xuất, Điều chỉnh (có dấu), Tồn kho, Giá vốn BQ, Giá trị tồn. Nhập/Xuất/Điều chỉnh là cộng dồn toàn thời gian từ `garage_stock_transactions` (API `qtyReceived/qtyIssued/qtyAdjusted`, tổng `totalReceived/totalIssued/totalAdjusted`).
- Dải tab: `tabVariant={STATUS_CHIP}` (`V2TabBarVariant.STATUS_CHIP`: thẻ KPI compact chuẩn V2; hàng 1 nhãn + chấm tone + count `(67)` + `%` tỷ trọng bên phải; hàng 2 hiển thị 2 thông số tinh gọn Tồn kho và Giá trị tồn kèm micro-icon + V2Tooltip; dùng Active Tab Bar tím `h-0.5 bg-primary` ở sát chân tab active, khoảng cách giữa các element cân đối 10px đều nhau; `indicator="active-bar"`), `tabBarClassName="pb-0"`. Số mã từng tab, tổng tồn và giá trị lấy từ `useStockBalancesOverviewQuery` (`GET .../ledger/stats`). Danh sách tab tồn kho nằm ở `pages/GarageStockBalancesPage.tabs.ts` (`GARAGE_STOCK_BALANCE_TABS`).
- `tableId` = `inventory-movements-balances-garage-table`.
- Bộ lọc và Tùy chọn cột: Hỗ trợ `column_filters` và `column_operators` gửi lên Backend lọc chính xác qua `applyTableFilters` (`itemCode`, `itemName`, `unit`, `branchId`, `qtyOnHand`, `inventoryValue`, `avgCost`, `qtyReceived`, `qtyIssued`, `qtyAdjusted`). Endpoint `GET /api/v2/inventory-movements-garage-ledger/column-options` cung cấp danh sách phân biệt (distinct) và sắp xếp số học tăng dần cho cả các cột số dư vật lý và các cột biến động kho (`qtyReceived`, `qtyIssued`, `qtyAdjusted`, `qtyOnHand`, `inventoryValue`...). Frontend cấu hình `formatOptionLabel: formatNumberOptionLabel` hiển thị số chuẩn tiếng Việt (phân cách hàng nghìn `vi-VN`). Frontend nối qua `garageStockApi.balanceOptions` và `fetchOptions` của `V2StandardTable`.
- `GET .../inventory-movements-garage-ledger/balances` (tab `stockTab` ALL/IN_STOCK/OUT_OF_STOCK/NEGATIVE, mặc định Còn hàng) và `/transactions?itemCode=` cho thẻ kho (drawer đa tầng, hỗ trợ switch `costingMethod` WEIGHTED_AVG vs FIFO, KPI stat cards, xuất Excel, mở chứng từ gốc).
- API trả đúng hợp đồng list v2: `{ items, pagination, summaries, extraData: { tabCounts } }`. `summaries` cùng shape với chứng từ (`qtyOnHand`, `inventoryValue`, `qtyReceived`, `qtyIssued`, `qtyAdjusted`, mỗi key `{ total, pageSubtotal, cumulative }`; cumulative = total). `useStockBalancesQuery` trả thẳng `summaries` và `tabCounts` lấy từ `extraData`. Không còn `totals`/`itemCount`.
- Quyền: `garage_stock_ledger:read`.

### Thẻ kho Garage 2 cột gọn gàng (`StockLedgerDrawer`)
- Nằm trong core `inventory-movements` (`components/organisms/stock-ledger-drawer/`):
  - `StockLedgerDrawer.tsx` (118 LoC) & `StockLedgerDrawer.hook.ts` (110 LoC): Drawer layout 2 cột gọn gàng (Size XL) theo chuẩn V2. Cột trái là bảng thẻ kho phẳng 9 cột, cột phải là Panel thông tin phụ tùng + 3 thẻ KPI lớn (Tổng Nhập, Tổng Xuất, Tồn Cuối).
  - `StockLedgerToolbar.tsx`: Tích hợp Switcher `V2TabBar` (`variant={V2TabBarVariant.BUTTON_GROUP}`) chuyển đổi `Bình quân gia quyền` / `FIFO` và nút Xuất Excel.
  - `StockLedgerTableSkeleton.tsx`: Hiển thị Skeleton loading nhẹ trong vùng bảng khi chuyển tab hoặc đang tải dữ liệu (không re-render toàn Drawer).
  - `StockLedgerTable.tsx`, `StockLedgerTableHeader.tsx`, `StockLedgerTableRow.tsx`, `StockLedgerTableFooter.tsx`, `StockLedgerPagination.tsx`: Bảng 9 cột tinh gọn, phân trang 50 dòng/trang, nhãn nghiệp vụ tiếng Việt chuẩn. Cột Ngày hiển thị 2 dòng: dòng trên Ngày (`dd/MM/yyyy`), dòng dưới Thời gian (`HH:mm:ss` font-mono) từ `createdAt`.
  - `StockLedgerItemInfoPanel.tsx`: Cột phải hiển thị chi tiết mã, tên, đơn vị tính, đơn giá vốn hiện hành và 3 thẻ KPI.
  - `stockLedgerCalculator.ts`: Pure engine tính toán running balance và FIFO layers tức thì trên Client. Nhận mảng DESC từ Backend, đảo ngược thành chronological ASC, dùng `createdAt` timestamp làm tie-breaker khi cùng ngày (tránh đảo lộn do random UUID); nhận diện đúng nghiệp vụ `ADJUSTMENT_CANCEL` vào cột Điều chỉnh; sau đó đảo ngược lại về DESC để hiển thị dòng mới nhất lên đầu.
  - `stockLedgerExcel.ts`: Tiện ích xuất file `.xlsx` Thẻ kho (cột Ngày có định dạng đầy đủ `dd/MM/yyyy HH:mm:ss`).

## 4. Phiếu nhập mua hàng: quy chuẩn V2 đã đáp ứng

- **Không dùng Blue**: màu semantic từ token (`bg-amber-50`, `bg-emerald-50`, `text-primary`, `text-muted-fg`).
- **Ngưỡng dòng**: cảnh báo ở 180 dòng, chặn ở 250 dòng cho `.tsx` và `.hook.ts`. File dữ liệu và cấu hình (`*.locale.ts`, `*.config.ts`, `*.type.ts`, `*.data.ts`) không tính vào ngưỡng.
- **Quy ước tên hook**: `[Component].hook.ts` cho hook gắn component (`GoodsReceiptDrawer.hook.ts`, `GarageStockVouchersPage.hook.ts`); `use<Tên>.ts` cho hook độc lập (`useGoodsReceiptsQuery.ts`, `useGoodsReceiptMutations.ts`, `useGoodsReceiptListController.ts`).
- **Đa ngôn ngữ 100%**: nhãn bảng, form, toast, action dùng `v2.goodsReceipts.*` (core). Tiêu đề và nút tạo dùng `v2.garageStockVouchers.*`.
- **Lưới trường dùng chung**: form phiếu nhập render qua `V2DrawerFieldGrid` (shared molecule), cùng lưới với đầu đề PR/PO procurement. Bảng dòng phụ tùng giữ riêng vì khác nghiệp vụ với bảng dòng procurement.
- **Drawer 2 cột**: `GoodsReceiptDrawer` dùng `V2DrawerLayout.TWO_COLUMNS` và `V2DrawerSize.XL`; cột trái là bảng dòng phụ tùng, cột phải là form thông tin phiếu.
- **Sinh mã phiếu**: `nextCode` qua `useQuery` (khóa `keys.nextCode()`), bật khi tạo mới. Nút sinh lại dùng `queryClient.fetchQuery`. Không gọi API bằng `useEffect`. Số này chỉ là gợi ý: `formToSave()` gửi `receiptNo` trống khi người dùng chưa sửa, API cấp số thật lúc lưu, nên hai người cùng mở form đều lưu được.
- **Validate**: báo đúng trường thiếu qua `requiredFields` và nhãn `v2.goodsReceipts.columns.<trường>`.
- **Đơn vị mặc định**: `GOODS_RECEIPT_DEFAULT_UNIT` (core), không hardcode `"Cái"` trong module.
- **Drawer remount**: `GarageStockVouchersPage` đặt `key` theo `id` và `mode` để reset state mỗi lần mở, thay cho effect đồng bộ mode.
- **Lưu và hủy sửa**: lưu phiếu cũ thì về chế độ xem (`setMode("view")`), phiếu mới thì đóng drawer. Hủy khi đã đổi hỏi xác nhận bằng `V2ConfirmModal` (z-[700]), đồng ý thì `resetForm` và về view. Menu dòng: TRA CỨU [Xem chi tiết] → THAO TÁC [Chỉnh sửa, Xóa]. Chỉnh sửa luôn hiện khi có quyền, nhưng chỉ bật cho phiếu nháp (không phải nháp thì mờ kèm lý do `disabledReason`); Xóa chỉ cho phiếu nháp. **Nút sửa chỉ bật sau khi đã tải xong** (`loaded` từ data hook): form khởi tạo có status DRAFT mặc định nên không được dùng để quyết định quyền trước khi tải.

## 5. Cập nhật 2026-11-06: chi nhánh tùy chọn

- Ô `branchName` trên phiếu nhập Garage đổi từ ô text sang `ProcurementBranchPicker` (import từ `@/v2/core/procurement` barrel), `clearable`. Form lưu cả `branchId` và `branchName`.
- Tối đa 1 chi nhánh; để trống = nhóm tồn kho không chi nhánh.
- Vị trí: row chi nhánh nằm **sau NCC, trước tổng tiền** (thứ tự hiện tại: Số phiếu, Ngày nhập, Đơn mua, NCC, Chi nhánh, Tổng tiền, Kho nhập, Ghi chú) (`GoodsReceiptFormSections.fields.config.ts`, `GoodsReceiptFormSections.tsx`).
- Payload (`toGarageGoodsReceiptPayload`): gửi `branchId` và `branchName` là `null` khi rỗng để xóa chi nhánh cũ khi sửa.
- Picker dùng react-query: test render form phải bọc `QueryClientProvider` (`GoodsReceiptFormSections.test.tsx`).
- Test: `api/garageGoodsReceiptsPayload.test.ts`.

- **Xem sơ đồ quy trình**: nút hành động của trang là `V2SplitButton` + `V2Dropdown`; mục "Xem sơ đồ quy trình" (hook `useProcurementWorkflowMenu` từ `@/v2/core/procurement`) luôn bật dù không có quyền tạo, mở sơ đồ Kỹ thuật (luồng A post, B hủy). Trang Mua hàng Garage dùng cùng hook, mở sơ đồ Người dùng cuối.

## 6. Nhập kho từ đơn mua Garage (`?fromOrder=`)

- Menu dòng và drawer của đơn mua Garage (`garageProcurementOrders.config.tsx`: `receiveHref`, `canReceive`) có hành động "Nhập kho" khi đơn đã phát hành (`ISSUED`) và chưa nhận đủ (`fulfillmentStatus !== "FULL"`). Hành động điều hướng `/garage-stock-vouchers?fromOrder=<id>` (`useProcurementList.receive`).
- `useGoodsReceiptListController` đọc `fromOrder` một lần, xóa khỏi URL, gọi `config.sourceOrder.load(id)` rồi mở drawer tạo mới với `prefill`.
- `api/garageGoodsReceiptSourceOrder.ts` (`loadGarageReceiptPrefill`): lấy PO qua `/api/v2/procurement-orders-garage`, ném lỗi `notIssued` / `fullyReceived` / `noLines` (toast i18n `v2.goodsReceipts.fromOrder.*`), chỉ giữ dòng GOODS còn thiếu (`qtyOrdered - qtyFulfilled > 0`), `unitCost` = giá PO, `sourceLineId` = id dòng PO.
- Form có `sourceOrderId` (gửi `garageProcurementOrderId`) và dòng có `sourceLineId` (gửi `procurementOrderLineId`). API đối chiếu chi nhánh và NCC với PO; dòng SERVICE không nhận được.
- DTO phản hồi map ngược: `garageProcurementOrderId` → `sourceOrderId`, `procurementOrderLineId` → `sourceLineId` (`toGarageGoodsReceipt`).
- Test: `api/garageGoodsReceiptSourceOrder.test.ts`. E2E: `e2e/garage-procurement.e2e.mjs` mục E (đã PASS trên staging).

## 7. Cập nhật 2026-11-11: phiếu gắn đơn mua, NCC/tổng theo PO, Badge cạnh mã phiếu

- **Bắt buộc đơn mua**: field "Đơn mua" (`sourceOrderId`) là combobox `GoodsReceiptOrderPicker` (molecule trong core, có tìm kiếm trên server). Core không import core procurement: danh sách đơn đi qua `config.sourceOrder.search(term)` (Garage cấp `searchGarageReceiptOrders`: PO `ISSUED` chưa `FULL`).
- Chọn đơn: `useGoodsReceiptDrawerData.pickOrder` gọi `config.sourceOrder.load(id)` rồi `applyGoodsReceiptPrefill` (điền NCC, chi nhánh, dòng còn lại, `maxQty`, số đơn, tổng đơn). Bỏ chọn: `clearGoodsReceiptSourceOrder`. Lỗi đơn (`notIssued`/`fullyReceived`/`noLines`) qua `describeSourceOrderError` (dùng chung với `?fromOrder=`).
- **NCC, chi nhánh chỉ đọc** khi module cấu hình `sourceOrder`, trừ khi đơn chỉ gõ tên NCC (xem mục KINDU-6337 cuối file). "Tổng tiền" = tổng dòng nhận (chỉ đọc). `sourceOrderNo` chỉ để hiển thị, không gửi API.
- Phiếu đã lưu có đơn thì khóa không đổi đơn (`orderLocked`). Phiếu cũ không có đơn vẫn mở được; khi sửa phải gắn đơn vì `sourceOrderId` bắt buộc.
- **Title drawer**: `title` = mã phiếu (hoặc "Thêm mới" khi chưa có mã), `titleExtra` = `GoodsReceiptStatusBadge` ngay cạnh (hiện cả khi tạo mới), `subtitle` = chế độ (Chi tiết/Chỉnh sửa). Đã bỏ dòng "Trạng thái" trong thông tin phiếu.
- Test: `GoodsReceiptOrderPicker.test.tsx`, `goodsReceipt.test.ts`, `GoodsReceiptFormSections.test.tsx`, `garageGoodsReceiptSourceOrder.test.ts`; E2E mục I trong `e2e/garage-procurement.e2e.mjs`.

## 8. Cập nhật 2026-11-12: Nhập kho / Hoàn nhập trên drawer

- Drawer tạo/sửa: Hủy | Lưu nháp | Nhập kho (primary). Nhập kho gọi `api.saveAndPost` (một request, `POST`/`PATCH .../save-and-post`).
- Phiếu đã nhập kho (POSTED): chỉ còn "Hoàn nhập", mở `V2ConfirmModal`. Nút mờ kèm lý do khi `reversible === false`. Không còn "Hủy phiếu" cho phiếu đã nhập.
- Code: `core/goods-receipts/drawers/GoodsReceiptDrawer.actions.ts` (dựng nút, có test), `GoodsReceiptDrawer.hook.ts`, `api/mutations/useGoodsReceiptMutations.ts` (`saveAndPost`, `cancel` đổi thông báo thành Hoàn nhập).
- Type `GoodsReceiptRecord` có `reversible` và `reverseBlockedReason`.
- **Hợp đồng flow (2026-12-19)**: `saveAndPost`, `post`, `cancel` gửi qua `flowRequest` (tự có `Idempotency-Key`), trả `FlowResult<GoodsReceiptRecord>`; phiếu nằm ở `data`. Lỗi nghiệp vụ là 400 `{ message, issues }` mã `RECEIPT_RULE`, toast hiện `message`. `balances` là số đặt / đã nhận của từng dòng đơn mua; `core/goods-receipts/domain/goodsReceiptOrderProgress.ts` đổi thành câu tiến độ trong toast (`v2.goodsReceipts.orderProgress.*`). `create`, `update`, `remove` giữ response cũ.

## Hợp đồng phân trang chuẩn v2 (pagination)

- API trả `{ items, pagination, summaries? }` (list) và `{ items, pagination }` (column-options). `pagination` có `total`, `totalPages`, `next`, `previous`.
- Kiểu dùng chung: `src/v2/shared/types/v2-pagination.ts` (`V2PaginationMeta`, `V2PaginatedResponse`, `V2PaginatedResponseWithSummaries`).
- Bảng V2 vẫn nhận `V2FetchOptionsResult` (`items`, `total`, `next`). API client dùng `toFetchOptionsResult` (`src/v2/shared/utils/v2FetchOptionsAdapter.ts`) để đổi; `V2StandardTable` không đổi.
- Lớp API client V1 đổi wire sang kiểu phẳng cũ bằng `fromPaginatedWire` / `fromColumnOptionsWire` (`src/shared/types/pagination.ts`), nên màn hình V1 không đổi.

## Cột danh mục trên bảng tồn (2026-12-05, `cabf583f`)

- API trả dòng tồn theo danh mục `items_garage` (mã chưa có phiếu thì tồn 0) kèm `itemType`, `itemGroup`.
- Cột `itemType` (Loại hàng) và `itemGroup` (Nhóm sản phẩm) ở core: `StockBalanceTable.catalogColumns`, lọc kiểu SELECT. View `overview` chỉ hiện `itemGroup`; view `all` hiện cả hai.
- `buildStockBalanceBranchColumn` (cột Chi nhánh) đã viết nhưng chưa đưa vào bảng, vì dòng đang gộp theo mã hàng.
- Tab Tồn âm không hiện số đếm (trước đây hiện cứng 0).

## Số liệu tab chip (`/stats`)

- Chip đọc `GET inventory-movements-garage-ledger/stats` và `inventory-movements-garage-vouchers/stats` theo khung chung `V2StatsResponse` (`total`, `groups`, `metrics`; `@/v2/shared/types`). Trang tổng quan giữ endpoint riêng (`không có`).
- Thêm số mới cho chip: bổ sung vào `stats` ở API, không gọi endpoint danh sách hay tổng quan chỉ để lấy số.
- Nút Làm mới phải tải lại cả `stats`: truyền `onRefresh` cho `V2ModulePage` kèm `useV2InvalidateQueries(<khóa stats>)`.

## Phiếu xuất kho: tạo, sửa nháp, ghi sổ, hủy (2026-12-20, KINDU-5459)

- Core `@/v2/core/inventory-movements`: `domain/stockIssue.ts` (form, kiểm tra, quyền theo trạng thái, hợp đồng `StockIssueApi`), `useStockIssueMutations`, organism `stock-issue-form` (`StockIssueForm`, `StockIssueLinesTable`), `drawers/StockIssueDrawer` (+ `.hook.ts`, `.actions.ts`). Module khai báo `issue: { typeCode, api, permissionCollection }` trong config; `garageStockIssueConfig` là bản config chắc chắn có `issue`.
- Trang `/garage-stock-vouchers`: dòng loại `ISSUE` mở `StockIssueDrawer` (các loại khác vẫn mở drawer chỉ đọc); menu của nút tạo có mục "Xuất kho" khi có quyền `garage_stock_issues:create`. Ô mã hàng lấy `GarageItemCodeField` qua `LineItemCodeFieldProvider`.
- Drawer: chế độ xem dùng `V2DrawerRowList` và hiện cột Đơn giá, Thành tiền (giá vốn có sau khi ghi sổ); Hủy phiếu và Xóa nháp qua `V2ConfirmModal`. Ghi sổ, hủy cần `update`; xóa cần `delete`.
- Phiếu có `sourceId` (sinh từ phiếu dịch vụ): hiện số phiếu dịch vụ, banner lý do chờ (`INSUFFICIENT_STOCK`, `ITEM_NOT_IN_CATALOG`), không cho sửa dòng, không có nút Hủy phiếu và Xóa nháp (API trả 400; hoàn kho làm ở phiếu dịch vụ), vẫn ghi sổ được.
- `StockIssueDrawer` nhận `onChanged`, gọi sau mỗi lệnh ghi thành công; nơi mở drawer từ họ khác dùng nó để tải lại dữ liệu của mình. Số lượng nhập 3 số lẻ (khớp backend). Ngày phiếu đổi từ mốc UTC sang ngày theo giờ máy, không cắt chuỗi.
- Chữ: `v2.inventoryMovements.issue.*` (VI và EN) trong `inventoryMovements.locale.ts`.
- E2E: `bun run e2e:garage-stock-flow`.

## Kho hóa đơn và ghép dòng hóa đơn (2026-12-20, KINDU-5460)

Trang `/garage-stock-balances` có thêm hai tab, chỉ hiện khi có quyền `garage_invoice_stock:read` (`V2ErpResource.GARAGE_INVOICE_STOCK`); thao tác ghi cần `update`.

- **Tab "Kho hóa đơn"** (`invoice-stock`): danh mục xuất hóa đơn. Cột của bảng tồn chung, bỏ Điều chỉnh, đổi nhãn Tồn thành "Tồn hóa đơn", thêm "Tồn thật" và "Chênh lệch" (tồn hóa đơn trừ tồn thật) ngay sau; hai cột thêm không lọc, không tổng vì API tính sau truy vấn (`StockBalanceTable.invoiceColumns.tsx`). Thẻ kho mở bằng `StockLedgerDrawer` với `garageInvoiceStockConfig`.
- **Tab "Ghép dòng hóa đơn"** (`invoice-links`): mặc định lọc trạng thái Chờ ghép + Thiếu tồn, phạm vi "Hóa đơn đã ghép" (`scope=garage`); đổi sang "Mọi hóa đơn" bằng nút chế độ xem để tìm hóa đơn chưa ghép dòng nào. Lọc trạng thái và loại hóa đơn dùng lựa chọn tĩnh (`invoiceItemLinkFilterOptions`), ngày hóa đơn thành `dateFrom`/`dateTo`. Bấm số hóa đơn hoặc mã hàng ghép mở `InvoiceItemLinkMatchModal`; menu dòng có Ghép mã hàng, Bỏ qua dòng, Đưa về chờ ghép (hai việc sau qua `V2ConfirmModal`). Nút "Quét lại" quét 31 ngày gần nhất, có xác nhận.
- **Core** `core/inventory-movements`: `domain/invoiceStock.ts` (kiểu dòng, `InvoiceItemLinkApi`, `invoiceStockGap`, `recentDateRange`), `useInvoiceItemLinksQuery`, `useInvoiceItemLinkMutations` (làm mới mọi khóa của sổ kho hóa đơn), thư mục `components/organisms/invoice-item-link-table/` (cột, nhãn, modal ghép; ô mã hàng lấy từ `LineItemCodeFieldProvider`), locale `v2.inventoryMovements.invoiceStock.*` (VI/EN).
- **Module**: `api/garageInvoiceStockApi.ts` (`garageInvoiceStockApi` dùng `createGarageLedgerReadApi` của `garageStockApi.ts` cho endpoint sổ kho hóa đơn; `garageInvoiceItemLinkApi`), `garageInvoiceStockConfig` và `garageInvoiceItemLinks` trong config, `pages/GarageInvoiceStockTabs.hook.tsx` (hai tab, trạng thái modal), `GarageInvoiceStockTabs.actions.tsx` (menu dòng), `GarageInvoiceStockOverlays.tsx` (thẻ kho, modal, xác nhận).
- Mã trên dòng hóa đơn là mã phân loại của phân hệ hóa đơn, không phải mã hàng: lần đầu phải ghép tay, các hóa đơn sau tự ghép theo tên đã học. API và quy tắc: skill `inventory-movements-garage-invoice-ledger` của erp-api.
- Test: vitest `src/v2/core/inventory-movements` + `src/v2/modules/inventory-movements-garage` (32 file / 123 test); E2E `bun run e2e:garage-invoice-stock`.

## Cột Hóa đơn và chi nhánh mặc định (2026-12-20, module Plane `garage-stock-accounting`, KINDU-5558..5561)

- Cột "Hóa đơn" trên dòng phiếu nhập (`lineInvoice: true`) từ 2026-12-25 là nhãn trạng thái chỉ đọc, không còn ô chọn và không gửi `hasInvoice`. Xem mục KINDU-6266 ở cuối.
- Form đơn mua garage điền sẵn chi nhánh mặc định qua `useV2GarageDefaultBranchQuery` và prop `defaultBranch` của core procurement; phiếu nhập lấy theo đơn mua. Đề nghị mua ẩn ô chi nhánh, server tự điền.
- `docType` `garage_stock_voucher` mở chứng từ kho từ màn khác (mini view).

## Quyền mở chi tiết theo loại phiếu (2026-12-21, KINDU-5649)

- Trang `/garage-stock-vouchers` chặn bằng `garage_stock_vouchers:read`, nhưng endpoint chi tiết của API tách resource theo loại: `OTHER_RECEIPT` cần `garage_stock_receipts:read`, `ISSUE` cần `garage_stock_issues:read`, `ADJUSTMENT` cần `garage_stock_adjustments:read`. `PURCHASE_RECEIPT` vẫn theo `garage_goods_receipts` của core goods-receipts.
- Nguồn map duy nhất: `getGarageStockVoucherDetailRequirement` ở `@/v2/shared/utils/garageStockVoucherPermission`. Module bọc lại bằng `garageStockVoucherDetailPermission.ts`; hook `useGarageStockVouchersPage` dùng `useV2PermissionChecker` để không mở drawer và bỏ menu dòng khi thiếu quyền (dòng vẫn hiện trong danh sách).
- Mini-view / drawer toàn cục: `canOpenMiniViewDoc(docType, tabKey)` trong `miniViewPermissions.ts`, dùng ở `useV2GlobalDocumentDrawerStore.openGlobalDocument`; `garage_stock_voucher` kiểm thêm quyền theo `tabKey`.
- `V2ErpResource` đã có `GARAGE_STOCK_RECEIPTS` và `GARAGE_STOCK_ADJUSTMENTS` (khớp enum API). Web chưa có UI tạo/sửa hai loại này.

## Hóa đơn thay thế và bù phiếu nhập không hóa đơn (2026-12-24, KINDU-6199)

- Modal ghép (`InvoiceItemLinkMatchModal`, core `inventory-movements`) có công tắc "Thay cho hàng khác" (`InvoiceSubstituteFields`). Bật thì tên trên hóa đơn không được ghi nhớ. Với hóa đơn mua, module truyền `onOffsetSearch`, `offsetCandidates`, `offsetLoading` để chọn một dòng phiếu nhập không hóa đơn và số lượng bù; số bù điền sẵn bằng trần (`maxOffsetQty`), vượt trần thì nút Ghép khóa. `onSubmit` của modal nhận cả payload (`itemCode`, `substitute`, `offsetReceiptLineId`, `offsetQty`), không còn chỉ mã hàng.
- Query gợi ý nằm ở module (`GarageInvoiceStockOverlays` dùng `useInvoiceOffsetCandidatesQuery`), modal chỉ nhận dữ liệu qua props.
- Bảng "Ghép dòng hóa đơn" thêm cột "Thay thế" (lọc được, gửi `substitute=1|0`) và "Bù phiếu nhập" (`<số phiếu> · <số lượng>`), khai trong `InvoiceItemLinkTable.substituteColumns.tsx`. Bộ lọc trạng thái mặc định (Chờ ghép, Thiếu tồn) ẩn dòng đã ghi sổ; muốn sửa dòng thay thế đã ghép thì bỏ lọc.
- Drawer phiếu nhập (core `goods-receipts`) ở chế độ xem hiện khối "Hóa đơn bù cho phiếu nhập này" (`GoodsReceiptInvoiceOffsets`) khi config có `invoiceOffsets`; Garage nối vào `garageInvoiceItemLinkApi.receiptOffsets`.
- Cảnh báo bút toán mới: `OFFSET_SUPPLIER_MISMATCH`, `OFFSET_BELOW_RECEIPT` (core `journal-entries`).
- E2E `e2e:garage-invoice-offset` (10 kiểm tra).

## Món trên hóa đơn, bù hàng đã xuất (2026-12-24, KINDU-6215)

- `InvoiceSubstituteFields` thêm ô "Món trên hóa đơn" (chỉ hiện khi module truyền `invoiceItems`, lấy qua `InvoiceItemLinkApi.invoiceOnlyItems` và hook `useInvoiceOnlyItemsQuery`); để trống thì API tự tạo theo tên trên dòng. Hàm thuần (`maxOffsetQty`, `isSubstituteValid`, `candidateLabel`) nằm ở `invoiceSubstitute.helper.ts`.
- Ô chọn phiếu nhập hiện "còn X · đã xuất Y"; không còn chặn theo tồn ngăn. Cột "Bù phiếu nhập" ghi thêm "(đã xuất N)". Cột "Thay thế" có nhãn đỏ "Cần bù phiếu nhập" khi `needsOffset`.
- Tab "Kho hóa đơn": nhãn "Chỉ trên hóa đơn" trước tên món (`isInvoiceOnly`). Cột Tên hàng ở tab ghép ghi kèm mã món trên hóa đơn.
- Locale cảnh báo bút toán mới `OFFSET_ISSUED`, `OFFSET_RECEIPT_PAID` ở core `journal-entries`.
- Phiếu dịch vụ: `GarageCaseInvoiceStockPickModal` (core `cases-garage`) và nút "Chọn từ kho hóa đơn" ở `GarageCaseInvoiceLinesSection`; panel của module nạp tồn kho hóa đơn và thêm dòng mang mã, tên, đơn vị của món.

## Nhiều kho và điều chuyển (2026-12-25, KINDU-6243)

- **Core** (`@/v2/core/inventory-movements`): `domain/stockWarehouse.ts`, `domain/stockTransfer.ts`, `StockWarehouseSelect`, `StockItemWarehouses`, `StockWarehouseFormModal`, `StockTransferDrawer`. Chữ ở `stockWarehouse.locale.ts` (`v2.stockWarehouses.*`, `v2.stockTransfers.*`). Kho mẫu cho test và story: `stockWarehouse.fixture.ts`.
- **Cấu hình module:** `warehouses`, `transfer` và `ledgerDocumentTypes` trong `InventoryMovementsModuleConfig`. Họ không khai báo thì không có ô kho, không có khối phân bổ. Kho hóa đơn (`garageInvoiceStockConfig`) đặt cả ba là `undefined`.
- **Trang Tồn kho:** ô lọc kho trên thanh công cụ (đổi kho thì bảng về trang 1, chip đếm theo kho đó); tab "Danh mục kho" (`GarageWarehouseTab.hook.tsx`, `GarageWarehouseOverlays.tsx`), cần quyền `garage_warehouses`. Kho "Hàng đang chuyển" không có thao tác.
- **Thẻ kho:** khối "Đang nằm ở kho"; bấm số phiếu mở chứng từ qua drawer toàn cục `garage_stock_voucher`, loại phiếu đổi từ loại chứng từ sổ kho bằng `ledgerDocumentTypes`.
- **Trang Chứng từ kho:** tab và mục tạo "Điều chuyển kho", trạng thái `SENT` "Đang chuyển". Nút theo bước: Ghi sổ (cùng chi nhánh), Gửi hàng, Xác nhận đã nhận (có hỏi lại).
- **Ô chọn kho trên phiếu:** phiếu nhập mua dùng `GoodsReceiptModuleConfig.WarehouseField`; phiếu xuất lập tay lưu theo form; phiếu xuất của phiếu dịch vụ hiện kho dạng chữ kèm nút "Đổi kho", chọn xong phải xác nhận rồi mới gọi `PATCH /warehouse` (đủ hàng là ghi sổ luôn). Phiếu nhập chưa biết chi nhánh thì ô kho bị khóa.
- **Thẻ kho của một kho** ghi tên kho ở tiêu đề và file Excel. Tên nghiệp vụ lấy từ `stockTransactionLabels.ts` (`v2.inventoryMovements.ledger.types.*`); thêm loại giao dịch mới thì thêm nhãn ở đó và hai ngôn ngữ.

## Phiếu nhập chờ hóa đơn, tự khớp (2026-12-25, KINDU-6266, KINDU-6267, KINDU-6268)

- **Core `core/goods-receipts`:** `domain/receiptInvoice.ts`, `receiptInvoices.locale.ts` (`v2.receiptInvoices.*`), `useReceiptInvoiceQueries`, `useReceiptInvoiceMutation`. Dữ liệu mẫu cho test và story ở `receiptInvoice.fixture.ts`.
- **Nối module:** `invoiceMatching` trong `GoodsReceiptModuleConfig` (`api`, `permissionCollection`, `relatedKeys`, `onReceiveOrder`). Garage khai `garageReceiptInvoiceMatching`, dùng chung cho phiếu nhập và trang tồn kho. Họ không khai báo thì không hiện gì.
- **Phiếu nhập** đã ghi sổ có khối "Hóa đơn của phiếu" (`GoodsReceiptInvoices`), gộp theo hóa đơn: một nút "Chọn hóa đơn" cho cả phiếu, "Gỡ" theo hóa đơn, chốt không có hóa đơn, chờ lại hóa đơn. Món chưa trọn hóa đơn liệt kê bên dưới.
- **Chọn hóa đơn cho phiếu** (KINDU-6285, `receipt-invoice-document-modal/`, hàm thuần ở `domain/receiptInvoiceDocument.ts`): bước 1 chọn hóa đơn, bước 2 xem từng món đã xếp sẵn. Phần kế toán sửa đè lên phần API xếp sẵn. `ReceiptInvoiceMatchModal` chỉ còn dùng cho chiều ngược lại, từ dòng hóa đơn chọn phiếu nhập. Danh sách chọn trong cửa sổ `z-[700]` cần bọc `V2DrawerLayerProvider`, nếu không sẽ nằm dưới cửa sổ.
- **`ReceiptInvoiceActions`** gồm hai cửa sổ chọn và hộp xác nhận, điều khiển bằng một `ReceiptInvoiceAction`. Ba chỗ dùng: phiếu nhập, tab "Ghép dòng hóa đơn", tab "Chờ hóa đơn".
- **Tab "Ghép dòng hóa đơn"** có cột "Phiếu nhập" (`InvoiceItemLinkTable.receiptColumn.tsx`): Đã khớp, Đã khớp 6/10, Có gợi ý, Chưa có phiếu nhập; "—" với hóa đơn bán, dòng chưa ghép mã, dòng thay thế.
- **Tab "Chờ hóa đơn"** (`GaragePendingInvoiceTab.hook.tsx`): dòng phiếu nhập còn chờ, chọn nhiều dòng để chốt; "Chọn hóa đơn" mở cửa sổ của cả phiếu. Tab cùng tên ở công nợ là số dư theo nhà cung cấp, không phải danh sách này.
- **Hóa đơn thay thế** chỉ bù được phiếu đã chốt không có hóa đơn, hoặc phiếu cũ khai "Không".
- **Thẻ kho:** dòng `TRANSFER*` không cộng vào tổng nhập và tổng xuất, hiện riêng ở "Điều chuyển (đến trừ đi)". Dòng chuyển ngăn hóa đơn hiện tên theo `documentType`, số phiếu không bấm được vì không có phiếu riêng.
- **Khung phiếu** (KINDU-6302): sáu phiếu kho và mua hàng mở từ bên phải, thông tin chung hai hàng đầu cột trái bằng `V2DrawerInfoGrid`. Phiếu nhập đã lưu có theo dõi hóa đơn thì thêm cột phải ("Hóa đơn của phiếu", phần bù); phiếu xuất, điều chuyển, chi tiết chứng từ dùng một cột. Quy tắc chung: skill `standardize-drawer`, `references/v2-drawer.md` mục 2.0.
- E2E `e2e:garage-receipt-invoice`, có trang HTML ảnh.

## Bố cục ô, ghi chú, NCC và số so với đơn (2026-12-25, KINDU-6337)

- **Ghi chú** dùng `V2DrawerNoteField` (shared molecule): cao một dòng như ô khác, gõ dài thì tự cao tới bốn dòng rồi cuộn. Áp cho phiếu nhập, xuất, điều chuyển, đơn mua, đề nghị mua.
- **Chiều cao ô**: 32px trên máy tính, 40px trên điện thoại, lấy từ `V2_FIELD_SIZE_CLASS`; nút cạnh ô (sinh mã) dùng `V2_FIELD_ICON_BUTTON_CLASS` (`shared/utils/v2FieldSize.ts`). `V2ReadValue` đã theo cùng cỡ.
- **NCC**: đơn mua chỉ gõ tên thì hiện banner nhắc và ô chọn NCC từ danh mục; chưa chọn thì nút Nhập kho khóa kèm lý do (`isReceiptSupplierMissing`), vẫn lưu nháp được.
- **So với đơn**: chỉ còn một ô Tổng tiền. Nhận không đủ thì hiện dòng "Đơn mua / Đã nhận ở phiếu khác / Phiếu này / Còn chưa nhận" (`compareReceiptWithOrder`, `GoodsReceiptOrderCompare`), chỉ tính dòng hàng.
- Payload dòng không gửi `id` (API từ chối trường lạ). Trước đó sửa phiếu nháp rồi lưu hoặc nhập kho bị lỗi 400.
- Phiếu điều chỉnh kho mới có màn xem, chưa có form nhập.
