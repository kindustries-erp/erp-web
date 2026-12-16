---
name: garage-cases
description: Module tri thức Quản lý Vụ việc Dịch vụ Garage & Sửa chữa xe trên erp-web (Frontend). Chứa toàn bộ cấu trúc trang, components, Drawer, status badge, quy tắc căn gióng, column visibility, hooks, tích hợp API, trang Tiến độ xưởng /garage-workshop-progress (status v2, status nhỏ, nhật ký, quyền garage_workshop) và tab Phiếu dịch vụ V2 /garage-cases-v2 (core và module cases-garage, drawer, đồng bộ KGara, xuất Excel, quy tắc hiển thị tiền).
---

# 📦 Module Tri Thức: Quản Lý Phiếu Dịch Vụ Garage (Garage Cases) - Frontend (`erp-web`)

## 1. Tổng quan Nghiệp vụ Frontend

- **Cập nhật 2026-12-16 (logo bản in, xuất Excel báo giá)**: menu In báo giá khi xem phiếu (drawer, menu dòng bảng) có thêm `GarageCasePrintKind.REPAIR_QUOTE_EXCEL` "Xuất Excel báo giá": `useGarageCasePrint.print(kind, target?)` không mở hộp thoại in mà gọi `casesApi.exportRepairQuote(id)` → `GET /api/v2/cases-garage/:id/export/repair-quote` (server dựng file bằng `exceljs`, cùng bố cục bản in A4, logo lấy từ Hồ sơ công ty) rồi `saveBlob` file `BaoGiaSuaChua_<số lệnh>.xlsx`; lỗi báo toast `v2.garageCasePrint.menu.excelFailed`. Chỉ xuất phiếu đã lưu nên khi đang nhập (sửa/tạo) menu chỉ có Báo giá sửa chữa. Đầu bản in (`GarageCasePrintCompanyHeader`, tầng app) tải thử logo hồ sơ công ty, không có hoặc lỗi thì dùng logo dự phòng `src/data/image.png` (logo Greenway).
- **Cập nhật 2026-12-16 (bố cục tab Chi tiết, drawer tạo phiếu, phím mũi tên)**: tab Chi tiết và drawer tạo phiếu không còn cột phải (`rightPanel`), để bảng Hạng mục trải hết chiều ngang; tab Tài chính vẫn dùng `financialsRightPanel`. `GarageCaseEntryView` nhận `topAside` (cạnh hàng 1: Thông tin chung, kèm cảnh báo), `bottomAside` (cạnh hàng 3: Thuộc tính) và `footer` (cuối, trải ngang: Hiệu quả kinh doanh, Tổng kết). Hàng 1 là Khách hàng + Xe + `topAside`; hàng 3 là Xuất hóa đơn & Bảo hiểm + Thông tin báo giá + `bottomAside`. Các ô cùng hàng cao bằng nhau (không `items-start`). `GarageCaseSidePanel` có `part` `top` | `bottom` | `footer` (bỏ trống là cả cột, dùng cho tab Tài chính); `CasesGarageCreateSidePanel` có `part` `top` | `bottom`. `GarageQuoteSummary` có `wide` (3 khối xếp 3 cột từ `xl`). Thẻ xuất hóa đơn khách hàng (`GarageCaseEntryInvoiceCard`) có `wide` khi không có bên bảo hiểm: trải ngang, trường 2 cột. Thanh tiến độ giữ 3 bước "Thông tin khách hàng & xe" → "Hạng mục" → "Hóa đơn, BH & báo giá". Nút "Đồng bộ chi tiết từ KGara" chỉ hiện với phiếu đồng bộ được (`KGARA_SYNC` có `externalId`); phiếu tạo trên ERP ẩn nút (bỏ key `caseDrawer.sync.unavailable`). Bảng Hạng mục khi sửa điều hướng bằng phím mũi tên (`garageCaseEntryLinesNav.ts`): lên/xuống sang ô cùng cột dòng trên/dưới (bỏ qua khi `aria-expanded="true"`, tức gợi ý đang mở), trái/phải sang ô nhập liền kề khi con trỏ ở mép ô hoặc đang chọn hết chữ.

- **Cập nhật 2026-12-14 (KINDU-4719, đợt 2)**: thanh tiến độ (`useGarageCaseSectionNav`, export từ core) gộp các section nằm cùng hàng trong `GarageCaseEntryView` thành một bước: `customer` "Thông tin khách hàng & xe" (hàng 1, cuộn tới section khách hàng) và `insurance` "Bảo hiểm & báo giá" (hàng 3, cuộn tới section bảo hiểm), còn 4 bước `customer → lines → insurance → summary`. Đổi bố cục hàng trong `GarageCaseEntryView` thì sửa nhóm bước theo; `ariaLabel` dùng key `v2.garageCaseEntry.progressNav` ("Tiến độ phiếu"). `GarageCaseCreateDrawer` có thanh tiến độ ở `headerNav` như drawer chi tiết khi sửa (luôn `editing = true`, tiến độ tính bằng `buildGarageCaseEntryProgress(NEW_RECORD, form)`, ẩn trên mobile, `anchorRef` gắn vào khung `garage-case-create-drawer`).
- **Cập nhật 2026-12-14 (KINDU-4719)**: **Nhân bản phiếu dịch vụ**. Mục "Nhân bản" trong menu dòng (nhóm Thao tác, `onClone` + `canCreate` của `buildGarageCaseRowActions`, khóa kèm lý do khi thiếu `garage:create`) và nút "Nhân bản" ở chân drawer chi tiết (prop `onClone` của `GarageCaseDrawer`/`GarageCaseDetailDrawer`, chỉ khi xem, page chỉ truyền khi có quyền tạo). Bấm thì URL thành `?open=new&cloneFrom=<id>` (`useGarageCaseOpenParam().openClone`, `cloneFrom` đi qua `useGarageCaseDrawerSlots`), mở `GarageCaseCreateDrawer` với tiêu đề phụ "Nhân bản từ phiếu {{code}}". `useGarageCaseCreateSource` chọn nguồn điền sẵn (phiếu tiếp nhận, phiếu gốc qua `useCaseDetailQuery`, hoặc trống); core `createGarageCaseCloneDraft` chép đầu phiếu (bỏ mốc tiến độ `GARAGE_CASE_CLONE_CLEARED_KEYS`, ngày báo giá = lúc mở form), báo giá, hạng mục còn hiệu lực thành dòng mới (dòng thiếu SL/đơn giá quy về SL × đơn giá từ tiền đang lưu) và giữ phân loại. Lưu gọi `POST /cases-garage` như tạo phiếu thường, không đổi API. E2E: `bun run e2e:garage-cases-clone`.
- **Cập nhật 2026-12-14 (KINDU-4537)**: Đợt 12 drawer `/garage-cases-v2?tab=cases`: sắp xếp lại 2 hàng ngang trong `GarageCaseEntryView` theo tỷ lệ `xl:flex-1` + `xl:w-[24rem] xl:flex-none`: Hàng 1 **Thông tin khách hàng** (`GarageCaseEntryCustomer`, giảm còn `columns={3}`) + **Thông tin xe** (`GarageCaseEntryHeader`, giảm còn `columns={2}`), Hàng 2 **Hạng mục**, Hàng 3 **Bảo hiểm & Giảm trừ** (`GarageCaseEntryInsurance`, `columns={2}`) + **Thông tin báo giá** (`GarageCaseEntryQuote`), Hàng 4 **Tổng kết & cơ cấu chi phí**; đồng bộ thứ tự `useGarageCaseSectionNav` (`customer → header → lines → insurance → quote → summary`); tách `GarageCaseInsuranceBreakdownCard` dùng `V2Stack` `border-border-light bg-surface p-3` khớp style card của `GarageQuoteSummary` / `GarageQuoteCostStructure`.
- **Cập nhật 2026-12-13 (KINDU-4528)**: Đợt 11 drawer `/garage-cases-v2?tab=cases`: (1) tối ưu hiệu năng scroll qua `TooltipProviderContext` (dùng chung 1 `TooltipProvider` ở `V2StandardDrawer`), `maxHeight="none"` trên `GarageCaseEntryLines` (bỏ cuộn dọc lồng nhau) và `transition-colors duration-150` trên `DrawerSection`; (2) tách 6 field bảo hiểm (`GARAGE_CASE_INSURANCE_QUOTE_KEYS`) khỏi `GarageCaseEntryQuote` sang `DrawerSection` riêng **`Bảo hiểm & Giảm trừ`** (`GarageCaseEntryInsurance`, `sectionKey="insurance"`) đặt ngay dưới **Hạng mục** (kèm bước `Bảo hiểm` trên `useGarageCaseSectionNav`), chuẩn hóa nhãn `Miễn thường (KH chịu)` / `Giảm trừ / Chế tài (KH chịu)` cùng bảng giải thích công thức phân bổ live.
- **Cập nhật 2026-12-13 (KINDU-4506)**: Đợt 10 drawer `/garage-cases-v2?tab=cases`: (1) `GarageCaseEntryBulkBar` đảo `Chiết khấu (%)` lên trước `Thuế suất (%)`; (2) `GarageCaseEntryLines` tách riêng 2 cột có table header độc lập: `CK (%)` (`discountRate`) trước `Chiết khấu` (`discount`), dùng chung `GarageCaseEntryLineDiscountCell` đồng bộ 2 chiều `%` ↔ `Số tiền`.
- **Cập nhật 2026-12-13 (KINDU-4498)**: Đợt 9 drawer `/garage-cases-v2?tab=cases`: (1) `V2Input` tự hiện `AppTooltip` khi text trong `<input>` bị tràn (`scrollWidth > clientWidth`) cho mọi ô nhập edit mode (khách hàng, đối tượng thanh toán, địa chỉ, lái xe, cố vấn...); (2) chiết khấu ở cả `GarageCaseEntryQuoteDiscount` và từng dòng `GarageCaseEntryLineDiscountCell` hiển thị đồng thời `%` và `Số tiền` (quy đổi 2 chiều); (3) bảng hạng mục `GarageCaseEntryLines` sắp xếp cột cuối chuẩn hóa đơn điện tử: `Thành tiền trước thuế` (`amount`) → `Thuế suất` (`taxRate`) → `Tiền thuế` (`taxAmount`) → `Thành tiền sau thuế` (`afterTaxAmount`), kèm tổng cộng 3 cột tiền.
- **Cập nhật 2026-12-14 (Xuất hóa đơn)**: ô tick `GarageCaseEntryInvoice` dưới bảng Hạng mục, lưu `quote.wantsInvoice` (`quoteDetail`, khác `hasVatInvoice` do server tính). `applyGarageCaseLinesChange` tự bật khi bảng từ chưa có thuế sang có dòng `taxRate > 0`; người dùng tắt được, không tự tắt. Chưa lưu lựa chọn thì suy từ thuế suất; phiếu KGara không gửi khi trùng giá trị suy ra.
- **Cập nhật 2026-12-14**: `GarageCaseGeneralInfo` có `receptionSlot` (dòng "Phiếu tiếp nhận" ngay dưới `Số chứng từ`); `GarageCaseSidePanel` ghép `CaseReceptionLink`. Phiếu tạo từ phiếu tiếp nhận gắn chi nhánh đang chọn (`GarageCaseCreateDrawer` `branchId`).
- **Cập nhật 2026-12-13 (KINDU-4491)**: Đợt 8 drawer `/garage-cases-v2?tab=cases`: (1) `GarageCaseGeneralInfo` chuyển `Trạng thái` xuống ngay dưới `Số chứng từ` (cả chế độ `compact` và đầy đủ); (2) chuyển `Chẩn đoán` (`diagnosis`) ra khỏi `GARAGE_CASE_GENERAL_HEADER_KEYS` / `Thông tin chung` về làm field cuối cùng trong section `Thông tin xe` (`GarageCaseEntryHeader`); (3) đưa `GarageCaseNotesField` (`inline`) vào `V2DrawerRowList` để trong edit mode ô `Ghi chú` có cùng width căn phải (`w-[56%] sm:w-52 shrink-0`) như các field khác trong `Thông tin chung`, và bỏ chữ `ERP` khỏi placeholder (`Ghi chú nội bộ` / `Internal notes`).
- **Cập nhật 2026-12-13 (KINDU-4483)**: Đợt 7 drawer `/garage-cases-v2?tab=cases`: (1) `GarageCaseGeneralInfo` ở edit mode chuẩn hóa chiều rộng đồng nhất & căn phải (`w-[56%] sm:w-52 shrink-0`) cho mọi field (kể cả `Trạng thái`), riêng `GarageCaseNotesField` giữ full width và bỏ chữ `ERP` khỏi nhãn (`Ghi chú ERP` → `Ghi chú` / `Notes`); (2) `V2Combobox` và `V2DateTimePicker` hỗ trợ `popoverAlign` (mặc định `"start"`), truyền `popoverAlign="end"` trong `Thông tin chung` để dropdown căn phải trên desktop; (3) `DrawerRow` (label & text value) và `V2Combobox` gắn `AppTooltip` + `useEllipsisTooltip` khi text bị cắt ellipsis; (4) `GarageCaseEntryHeader` (`Thông tin xe`, `columns={3}`) sắp xếp hàng 1: `Biển số xe`, `Số khung`, `Số máy`, hàng 2: `Hãng xe`, `Dòng xe`, `Năm sản xuất`, hàng 3: `Số km`, `Số km lần trước` (1 cột trên mobile `< 640px`).
- **Cập nhật 2026-12-13 (KINDU-4467)**: Đợt 6 drawer `/garage-cases-v2?tab=cases`: (1) `V2DrawerFieldGrid` hỗ trợ `columns={4}`; `GarageCaseEntryCustomer` dùng 4 cột với hàng 1 gồm `Mã KH`, `SĐT`, `Tên KH`, `Tên in trên phiếu`, tạm giữ `Đối tượng thanh toán` ở hàng 2, `Yêu cầu của khách` nằm cuối (`lg:col-span-4`); (2) đổi section `Thông tin phiếu` → `Thông tin xe` (gồm biển số/số khung/hãng/dòng/năm SX và 3 field xe từ báo giá: `Số máy`, `Số km`, `Số km lần trước`; cập nhật `useGarageCaseSectionNav` icon `Car`); (3) chuyển `Cố vấn dịch vụ`, 5 mốc ngày (`receivedAt`, `startedAt`, `expectedCompletionAt`, `completedAt`, `deliveredAt`) và `Chẩn đoán` sang `GarageCaseGeneralInfo` và ẩn xe ở tab `Chi tiết` bằng `hideVehicle={!financialsOnly}`; (4) đồng nhất dropdown `Trạng thái` và `Phân loại`: tắt searchbox (`searchable={false}` ở `GarageCaseCategoryField`), full width `Trạng thái` (`DrawerRow` thêm `w-full min-w-0` + `GarageCaseStatusSelect` `className="w-full"`), sửa `V2_DRAWER_FOCUS_RING_CLASS` sang `border-foreground/30` + `ring-foreground/15` hết viền trắng đậm trên dark theme.
- **Cập nhật 2026-12-13 (KINDU-4461)**: Đợt 5 drawer `/garage-cases-v2?tab=cases`: (1) chuyển `requestDescription` (**Yêu cầu của khách**) từ `Thông tin phiếu` lên `GarageCaseEntryCustomer` (**Thông tin khách hàng**, `sm:col-span-2 lg:col-span-3`); (2) bỏ expand/collapse `"Thông tin khác"` (`GarageCaseEntryMoreToggle`) ở cả `GarageCaseEntryHeader` và `GarageCaseEntryQuote` để hiển thị trực tiếp các field chính; (3) đồng nhất chip view mode bấm nhanh cho **Trạng thái** (`GarageCaseSidePanel`) và **Phân loại** (`GarageCaseAttributes`) thành 1 lớp viền duy nhất (`h-6 px-2.5 rounded-md text-xs font-medium`), chữ và `ChevronDown` nằm cùng trong chip (bỏ `GarageCaseStatusBadge` lồng trong viền nét đứt; viền nét đứt chỉ dùng khi trống/`Chưa phân loại`).
- **Cập nhật 2026-12-13 (KINDU-4453)**: Đợt 4 drawer `/garage-cases-v2?tab=cases`: (1) sửa `VEHICLE_EDIT_KEY` trong `GarageCaseGeneralInfo.rows.tsx` dùng đúng key tiếng Việt từ `buildVehicleInfoRows` (`soKhung`, `hangXe`, `dongXe`, `namSanXuat`, `doiTuongThanhToan`) để sửa được toàn bộ thông tin xe ngay trong `Thông tin chung`; (2) nút **Trạng thái** và **Phân loại** ở view mode dùng `border border-dashed` giống `GarageCaseClassificationBadge` bên Garage V1; (3) thêm `GarageCaseEntryCustomer` (`DrawerSection` **Thông tin khách hàng**, `sectionKey="customer"`) phía trên `Thông tin phiếu`, gom 8 field khách hàng (`customerPhone`, `customerName`, `customerCode`, `voucherCustomerName`, `payerName`, `customerAddress`, `taxCode`, `driverName`), ẩn trùng lặp ở `Thông tin phiếu`, `Thông tin báo giá` và `Thông tin chung` (tab `Chi tiết`), và thêm bước `Khách hàng` vào `useGarageCaseSectionNav`.
- **Cập nhật 2026-12-13 (KINDU-4443)**: Đợt 3 drawer `/garage-cases-v2?tab=cases`: (1) click vào **Trạng thái** hoặc **Phân loại** ở view mode tự bật edit mode và mở sẵn dropdown tương ứng (`focusField` + `defaultOpen` trên `V2Combobox`); (2) đồng nhất UI dropdown `GarageCaseStatusSelect` sang `V2Combobox` (giống `GarageCaseCategoryField`), giữ `allowedStatuses` của workshop và confirm modal khi chọn `CANCELLED`; (3) đổi nhãn `"Phân loại ERP"` / `"Phân loại phiếu (ERP)"` thành `"Phân loại"` (EN: `"Classification"`); (4) `Thông tin chung` ở tab `Chi tiết` hiển thị đầy đủ giống tab `Tài chính` (kèm cho sửa 9 field chung ngay trong `Thông tin chung` khi edit mode), và `GarageCaseDetailDrawer.panels.tsx` ẩn 9 field trùng đó khỏi `Thông tin phiếu` (riêng `GarageCaseCreateDrawer` vẫn giữ đủ field).
- **Cập nhật 2026-12-13 (KINDU-4429)**: Đợt 2 tối ưu drawer `/garage-cases-v2?tab=cases`: (1) `DrawerHeader` giữ `title`, `titleExtra` (badge trạng thái) và `headerNav` (`V2SectionNav`) trên cùng 1 hàng (`flex-nowrap`, `shrink-0` trên `titleExtra`); (2) `GarageCaseGeneralInfo` đưa dòng `Trạng thái` lên đầu, tab `Chi tiết` bật `compact` (bỏ 9 field trùng với `Thông tin phiếu`, giữ `Trạng thái`, `Số chứng từ`, `Tài khoản KGara`, `Nguồn gốc xe`, `Ghi chú ERP`); (3) `GarageCaseStatusSelect` chỉ hiện trong **edit mode**, giữ `status` trong bản nháp và chỉ gửi `updateStatus` khi bấm **Lưu thay đổi** (theo đúng `allowedStatuses` của workshop); (4) `V2DateTimePicker` gộp thành 1 field duy nhất (`dd/MM/yyyy HH:mm` + nút xóa), click mở popover lịch bên trái | divider dọc `w-px bg-border` | cột giờ phút bên phải.
- **Cập nhật 2026-12-13 (KINDU-4417)**: Drawer `/garage-cases-v2?tab=cases` (`GarageCaseDetailDrawer` / `GarageCaseDrawer`): (1) mở edit `Thông tin báo giá` (hoa hồng GĐV, MG, KH, GĐV, chiết khấu...) cho cả phiếu `KGARA_SYNC` (`erp-api` merge `quote` vào `quoteDetail` và đánh dấu `overrides.quoteDetail = true`); (2) chuyển `GarageCaseStatusSelect` từ `titleExtra` trên header xuống dòng `Trạng thái` của `GarageCaseGeneralInfo` trong thân drawer (header chỉ còn `GarageCaseStatusBadge`); (3) gắn `sectionNav.anchorRef` vào wrapper `garage-case-drawer-detail-body` bên trong `tabs[DETAIL].content` (không đặt trong `children` bị bỏ qua) để scroll cập nhật `V2SectionNav`; (4) `useGarageCaseSectionNav` đồng bộ với `thu chi garage v2`: chế độ xem chỉ hiện `COMPLETE`/`EMPTY`, chế độ sửa mới validate (`PARTIAL`/`ERROR` + `progress`) và `useGarageCaseEntryEdit` tự gọi `revealV2Section` tới section lỗi đầu tiên khi Lưu fail.

Phân hệ Quản lý Phiếu Dịch Vụ Garage (`src/modules/garage/`) cung cấp giao diện quản lý toàn diện cho các hoạt động sửa chữa, bảo dưỡng tại xưởng dịch vụ:
- **Bảng Danh sách Phiếu Dịch Vụ (`/garage/cases`)**: Xem, tìm kiếm, lọc đa chiều, ẩn/hiện cột thông minh và xuất dữ liệu phiếu dịch vụ.
- **Xem Chi tiết & Sổ Báo Giá (`GarageCaseStandaloneDrawer`)**: Xem chi tiết thông tin khách hàng, phương tiện, cố vấn, tiến độ và bản xem trước tờ phiếu Báo giá & Lợi nhuận dự kiến.
- **Đồng bộ Dữ liệu Garage (`GarageCaseSyncDrawer`)**: Kích hoạt đồng bộ phiếu dịch vụ, lợi nhuận gộp và chi tiết từ KGara về ERP theo dải ngày. Không còn dropdown chi nhánh: bấm "Bắt đầu đồng bộ" khởi động job nền trên **mọi chi nhánh** (`POST /greenway/sync/all-branches`, `scope` = mode của drawer). Khoảng ngày mặc định là preset **6 tháng gần nhất** (`RECENT_MONTHS_PRESET = "recent-6m"`, `getRecentMonthsRange` trong `GarageCaseSyncDrawer.hook.ts`: từ đúng ngày này 6 tháng trước, `subMonths`, đến hôm nay), vẫn chọn được 2 tháng trước qua `getPastMonthPresets(2)`; drawer hiện thông báo `cases.syncDrawer.chunkNotice` (backend tách theo tháng, tháng mới trước). Drawer giữ mở và hiển thị `GarageBulkSyncProgress` (x/y chi nhánh, chi nhánh đang chạy, `x/y tháng` + khoảng tháng đang chạy từ `totalChunks`/`completedChunks`/`currentChunk`, danh sách "Tháng lỗi" từ `failedChunks`; lỗi chi nhánh đã có trong danh sách tháng thì không lặp lại). Trạng thái poll mỗi 2 giây khi `running` (`useGarageBulkSyncStatus`, `useStartGarageBulkSync` trong `hooks/useGarageBulkSync.ts`); khi xong thì làm mới `garage*` và báo toast một lần. Tùy chọn `GarageCaseSyncOptions.tsx` chỉ còn tải chi tiết và force ở mode `all`.
- **Không còn chi nhánh KGara ở luồng đọc V1 (2026-11-25, KINDU-1998)**: `garageApi` bỏ tham số `branchId` và header `x-greenway-branch-id` ở mọi hàm đọc, báo cáo, công nợ và xuất (`getCases`, `getCaseColumnOptions`, `getCaseServicesList`, `getCaseServiceColumnOptions`, `exportCaseServicesExcel`, `exportCompletedCasesExcel`, `getGrossProfitReport`, `getCustomersDebt*`, `getSuppliersDebt*`, `getCasesByCustomer(customerCode, licensePlate?)`, `getCasesBySupplier(supplierId)`, `getCaseByExternalId(externalId)`); drawer xuất không gửi header (`branchHeaders` đã xóa). Chỉ giữ header ở đồng bộ (`syncCases`, `syncGrossProfit`, `syncCaseDetail`, `syncCaseDetails`) và 3 lời gọi thẳng KGara (`getDashboard`, `getGrossProfit`, `getGrossProfitJournal`). Trang và hook không còn chặn `enabled` theo chi nhánh và không tự chọn `branches[0]`; `GarageBranchSelector` đã xóa; modal chọn vụ việc của hóa đơn (`GarageCaseSelectionModal`) bỏ ô chi nhánh. Đồng bộ chi tiết một phiếu lấy chi nhánh KGara từ chính phiếu (`branchExternalId`). Xe OJ tách bằng phân loại `OJ`. `garageStore.selectedBranchId` vẫn còn nhưng không còn nơi gán (luôn rỗng). E2E: `bun run e2e:garage-v1-no-branch`.

---

## 2. Cấu trúc Source Code

```text
src/modules/garage/
├── api/
│   └── garageApi.ts                 # API client gọi các endpoints backend (/api/v1/kgara-cases, /api/v1/kgara-gross-profit)
├── components/
│   ├── molecules/                   # Các molecule nguyên tử tái sử dụng
│   │   ├── garage-case-progress-cell/ # Molecule hiển thị tiến độ thu/chi tiền kèm progress bar & tooltip
│   │   └── ...
│   ├── organisms/                   # Các organism phức hợp chuẩn hóa < 180 LoC
│   │   ├── garage-cases-table/      # Bảng danh sách phiếu dịch vụ (GarageCasesTable) phân rã atomic
│   │   │   ├── GarageCasesTable.tsx # L3 Organism bọc DataTable
│   │   │   ├── GarageCasesTable.type.ts # Type contract & ColumnContext
│   │   │   ├── GarageCasesTable.columns.tsx # Aggregator kết hợp các nhóm cột
│   │   │   ├── GarageCasesTable.date-columns.tsx # Nhóm 5 cột ngày tháng
│   │   │   ├── GarageCasesTable.general-columns.tsx # Nhóm 11 cột thông tin chung (tích hợp Exclamation Tooltip phân loại KGara trong cột ERP)
│   │   │   ├── GarageCasesTable.vehicle-columns.tsx # 5 cột Số khung, Hãng xe, Dòng xe, Năm SX, Đối tượng thanh toán (mặc định ẩn), dựng từ cấu hình core
│   │   │   ├── GarageCasesTable.progress-columns.tsx # Nhóm 4 cột tiến độ thu/chi
│   │   │   ├── GarageCasesTable.financial-columns.tsx # Nhóm 10 cột tài chính P&L
│   │   │   └── GarageCasesTable.test.tsx # Unit tests kiểm tra 23 cột khớp view presets
│   │   └── ...
│   ├── garage-case-details-tab/     # Tab hợp nhất Chi tiết & Chi tiết theo đối tượng (PillTabs, sub-tab quote & partner)
│   ├── GarageCaseLinkedDocuments.tsx# Quản lý liên kết hóa đơn thuế
│   ├── GarageCasePreview.tsx        # Re-export mỏng của organism garage-case-preview
│   ├── organisms/
│   │   ├── garage-case-preview/     # Organism Sổ báo giá & Lợi nhuận dự kiến (Atomic 5 tầng, < 180 LoC)
│   │   │   ├── GarageCasePreview.tsx # Container DrawerSection bọc View Switch & Dual Views (Document / Table)
│   │   │   ├── GarageCasePreview.hook.ts # Hook quản lý mode, lọc dòng chi tiết, tính toán tài chính & lợi nhuận
│   │   │   ├── GarageCasePreview.type.ts # Contract types (QuoteLineItem, QuoteFinancialItem, QuoteProfitSummaryData)
│   │   │   ├── GarageCasePreview.helper.ts # Parsers & formatters tách biệt
│   │   │   ├── GarageCaseFinancial.helper.ts # Bóc tách danh mục tài chính (hoa hồng BH, môi giới, công nợ, thuế)
│   │   │   ├── components/
│   │   │   │   ├── QuotePreviewViewSwitch.tsx # Molecule switch Bản in (Document) ⇄ Bảng dữ liệu (Table)
│   │   │   │   ├── QuotePreviewDocument.tsx # Chế độ Bản in chuẩn hóa gồm Header, InfoGrid, Tables, Summary, Signatures
│   │   │   │   ├── QuotePreviewTables.tsx # Chế độ Bảng dữ liệu: 2 bảng StandardTable variant="spreadsheet"
│   │   │   │   ├── document/        # Sub-components < 150 LoC cho bản in (Header, InfoGrid, Tables, Summary, Signatures)
│   │   │   │   └── tables/          # Sub-components < 180 LoC cho 2 bảng (QuoteLinesTable, QuoteFinancialsTable)
│   ├── GarageCaseSettlementDrawerModal.tsx # Wrapper cấn trừ dòng tiền & sổ ngoài sử dụng VoucherNetoffSelectionModal
│   ├── GarageCaseSettlementSection.tsx # Section quản lý cấn trừ thu/chi dòng tiền vụ việc
│   ├── GarageCaseStandaloneDrawer.tsx # Drawer chi tiết phiếu dịch vụ 4 tab Top-level chuẩn UI
│   ├── GarageCaseSyncDrawer.tsx     # Drawer cấu hình đồng bộ dữ liệu
│   ├── GarageCaseViewConfigDrawer.tsx # Drawer cấu hình & tùy biến cột cho Chế độ xem (View Presets)
│   ├── GarageCaseViewModeCombobox.tsx # Combobox chọn nhanh Chế độ xem (Tổng quan / Đối soát / Tiến độ & Dòng tiền / Custom)
│   ├── GarageCustomerDetailDrawer.tsx # Drawer 2 cột chi tiết công nợ khách hàng, danh sách phiếu dịch vụ & tuổi nợ
│   ├── GarageGrossProfitDetailDrawer.tsx # Drawer xem lợi nhuận gộp
│   ├── GarageRecentCasesTable.tsx   # Bảng 10 phiếu dịch vụ gần nhất cho Dashboard
│   ├── GarageSupplierDetailDrawer.tsx # Drawer 2 cột chi tiết công nợ nhà cung cấp (TK 331), vụ việc & bút toán
│   └── KgaraCaseStatusBadge.tsx     # Badge trạng thái dịch vụ với màu sắc chuẩn mực
├── hooks/
│   ├── useGarage.ts                 # Custom React Query hooks (useGarageCases, useGarageCaseByCode, useSyncGarageCases, etc.)
│   ├── useGarageCustomersList.ts    # Hook quản lý state, phân trang, lọc server-side & summary công nợ khách hàng (từ 07/2026)
│   └── useGarageSuppliersList.ts    # Hook quản lý state, phân trang, lọc server-side & summary công nợ nhà cung cấp (từ 07/2026)
├── locales/
│   ├── vi.ts                        # Bản dịch tiếng Việt đầy đủ
│   └── en.ts                        # Bản dịch tiếng Anh đầy đủ
├── pages/
│   ├── GarageCases.tsx              # Trang chính Quản lý Phiếu dịch vụ (nhãn UI từ 2026-10-17: "Hoạt động garage")
│   ├── GarageCustomers.tsx          # Trang Quản lý Công nợ Khách hàng (SpreadsheetPageTemplate)
│   ├── GarageDashboard.tsx          # Dashboard tổng quan hoạt động Garage
│   ├── GaragePayables.tsx           # Sổ công nợ phải trả Garage (legacy)
│   ├── GarageReceivables.tsx        # Sổ công nợ phải thu Garage (legacy)
│   └── GarageSuppliers.tsx          # Trang Quản lý Công nợ Nhà cung cấp (SpreadsheetPageTemplate)
├── store/
│   └── garageStore.ts               # Zustand store `selectedBranchId` (không còn nơi gán từ 2026-11-25, luôn rỗng)
└── utils/
    ├── garageCasesTable.ts          # Helper lọc và sắp xếp dữ liệu client-side & width helper
    ├── garageCasesTable.test.ts     # Unit tests cho helper bảng
    └── garageCaseViewPresets.ts     # Cấu hình Presets mặc định (Tổng quan, Đối soát, Tiến độ & Dòng tiền)

---

## 3. Quy chuẩn Hiển thị & Visual Encoding

### 3.1. Phân cấp Màu sắc Trạng thái (`KgaraCaseStatusBadge`)
- **Báo giá / Nháp / Chờ duyệt / Bổ sung**: `variant="secondary"` (Nền xám `bg-slate-100 text-slate-700`). Giảm nhiễu thị giác cho các phiếu chưa thi công.
- **Đang làm / Đang sửa / Tiếp nhận / Xử lý**: `variant="warning"` (Nền vàng hổ phách `bg-amber-50 text-amber-700`). Nổi bật để theo dõi xe đang trong xưởng.
- **Kết thúc / Hoàn thành / Giao xe**: `variant="success"` (Nền xanh lá `bg-emerald-50 text-emerald-700`).
- **Phiếu hủy / Từ chối / Không duyệt**: `variant="destructive"` (Nền đỏ `bg-rose-50 text-rose-700`).

### 3.2. Thứ tự Cột & Căn gióng Bảng Danh sách (Column Order & Alignment Rules)
- **Thứ tự Cột Bảng `/garage/cases`**:
  1. `#` (`index`): STT 1-based (50px, `text-center`).
  2. `caseDate`: Ngày tiếp nhận (150px, `text-right`, lọc popup khoảng ngày `DateRangeColumnSlot`).
  3. `ngayHoanThanhCongViec`: Ngày kết thúc (150px, `text-right`, lọc popup khoảng ngày `DateRangeColumnSlot`).
  4. `caseCode`: Số chứng từ (170px, `text-left`, `V2TableText`: bấm chữ hoặc icon con mắt mở chi tiết, icon copy hiện khi hover, tooltip; double-click dòng cũng mở chi tiết qua `onRowDoubleClick` ở `useGarageCasesListTab.ts`).
  5. `licensePlate`: Biển số xe (140px, font mono kèm icon Car).
  6. `customerCode` & `customerName`: Mã & Tên khách hàng. Khi tên trên phiếu (`tenKhachHang` V1 / `voucherCustomerName` V2) khác tên danh mục, `GarageCaseCustomerCell` hiện thêm dòng phụ "Tên trên phiếu: …"; drawer thông tin chung có dòng "Tên trên phiếu"; bộ chọn cột export có `tenKhachHang` (mặc định 31 cột). V2 dùng `GarageVoucherNameText` / `voucherNameIfDiffers` từ `@/v2/core/cases-garage` (Kanban, popover xe, thẻ tiến độ xưởng, danh sách xe dashboard).
  7. `doanhThu`, `chiPhi`, `loiNhuan`, `margin`: Nhóm chỉ số tài chính (căn phải, định dạng tiền tệ / %).
  8. `classification`: Phân loại ERP (170px, căn giữa, dropdown đổi nhanh tích hợp button icon exclamation kèm Tooltip hiển thị Phân loại KGara khi hover).
  9. `statusName`: Trạng thái dịch vụ (căn giữa, `KgaraCaseStatusBadge`).
  10. `collectionProgress` & `costProgress`: Tiến độ thu/chi dòng tiền.
- **Table Headers**: 100% căn giữa (`text-center` / `align="center"`).
- **Bộ lọc Cột Ngày (`DateRangeColumnSlot`)**: Đã được nâng cấp chuẩn kiến trúc Molecule L2 (`/erp-ui-structure`, folder-per-component `< 140 LoC`), tích hợp đầy đủ:
  - **Hàng 1 (`Chọn nhanh`)**: DropdownMenu các presets động (*Hôm nay*, *Hôm qua*, *Tháng này*, *Tháng trước*, *Quý này*, *Quý trước*, *Năm nay*, *Tất cả*).
  - **Hàng 2 (`Kỳ`)**: Combobox chọn nhanh 24 tháng gần nhất (`PERIOD_OPTS`) có ô tìm kiếm chuẩn như Drawer Xuất Excel.
  - **Hàng 3 & 4 (`Từ ngày` / `Đến ngày`)**: Hai ô `DatePicker` độc lập, đồng bộ 2 chiều trơn tru với cả 2 hàng trên.
  - **Bảo vệ footer duy nhất**: Bắt buộc cấu hình `hideFilter: true` và `hideFooter: true` (đồng thời được bảo vệ bởi cơ chế tự động fallback `effectiveHideFooter = hideFooter ?? (Boolean(dateRangeSlot) && hideFilter)` trong `TableColumnHeaderFilter`) để ngăn ngừa lặp đôi button "Xóa bộ lọc" và "Áp dụng".
- **Cột Số, Tiền tệ & Biên LN**: Căn phải (`text-right font-semibold tabular-nums`). Số 0 hiển thị dấu gạch ngang `—`.
- **Cột Ngày tháng & Thời gian**: Căn phải (`text-right`).
- **Cột Trạng thái & Cột Bảo hiểm**: Căn giữa (`text-center`). Cột Bảo hiểm chỉ hiển thị icon khiên `ShieldCheck` neutral cho xe có bảo hiểm, `—` cho xe không bảo hiểm.
- **Các cột Mã, Tên, Biển số xe**: Căn trái (`text-left`).

### 3.3. Cấu hình Chế Độ Xem & Ẩn/Hiện Cột (View Presets & Column Visibility)
- **Tổng quan (`overview`)**: Hiển thị mặc định 13 cột nghiệp vụ cốt lõi:
  - `caseDate` (Ngày tiếp nhận), `ngayHoanThanhCongViec` (Ngày kết thúc), `caseCode` (Số chứng từ), `customer` (Khách hàng), `statusName` (Trạng thái), `classification` (Phân loại ERP), `hasInvoice` (VAT), `doanhThu` (DT), `chiPhi` (CP), `loiNhuan` (Lợi nhuận), `margin` (Biên LN), `collectionProgress` (Tổng phải thu), `costProgress` (Tổng phải trả).
  - Ẩn mặc định các cột chi tiết công nợ lẻ: `exclusionRules`, `phaiThuKhachHang`, `phaiThuBaoHiem`, `tienConPhaiThanhToan`, `tienConPhaiChi`, `branchName`, `createdAt`, `updatedAt`, `dataAsOf`.
- **Đối soát (`audit`)**: Bật `collectionProgress: true` (Tổng phải thu), đặt ngay bên trái cột `tienConPhaiThanhToan` (Còn phải thu).
- **Tất cả cột (`all_columns`)**: Hiển thị toàn bộ 22 cột dữ liệu phiếu dịch vụ.
- **Bảo vệ Cột Ngày (`DateRangeColumnSlot` & `TableColumnHeaderFilter`)**: `TableColumnHeaderFilter` có cơ chế `shouldFetchOptions = Boolean(columnKey) && !hideFilter && !hideFilterList`. Khi cột ngày truyền `hideFilter: true`, `useInfiniteQuery` hoàn toàn bị vô hiệu hóa, ngăn chặn triệt để việc tự ý gọi API Kho `/api/v1/inventory/stock/column-options` gây lỗi 403 Forbidden đối với normal user.

---

## 4. Tích hợp Drawer Chuẩn Hóa (`standardize-drawer` & `standardize-table`)

### 4.1. Phiếu Dịch Vụ (`GarageCaseStandaloneDrawer`)
- Sử dụng `<StandardFormDrawer layout="2-columns" size="xl">` chuẩn hóa phân cấp theo **3 Main Tabs** (đồng nhất 100% với `ErpInvoiceDetailDrawer`):
  1. **Chi tiết (`quote_details`)**: Quản lý toàn bộ chi tiết và nghiệp vụ của vụ việc hiện tại, bên trong gồm 3 Sub-Tabs (`V2TabBar` variant SUB):
     - `Chi tiết báo giá` (`details`): Hiển thị `GarageCasePreview` bọc trong `DrawerSection title="Sổ báo giá & Lợi nhuận dự kiến"`.
     - `Tài chính` (`financials`): Hiển thị `GarageCaseFinancialsTab` (Bảng Phải thu/Phải trả cấn trừ & chi tiết dòng tiền), kèm `financialsBadgeCount`. Khi active sub-tab này, cột phải chuyển sang `GarageCaseFinancialsRightPanel`.
     - `Chứng từ liên kết` (`linked_docs`): Mạng lưới Canvas Graph truy xuất nguồn gốc chứng từ đa chặng (`DrawerDocumentTraceability`), kèm `linkedDocsBadgeCount`. Kiến trúc 3 lớp: engine `v2-document-traceability` (shared, không biết phân hệ) → core `src/v2/core/cases-garage` (`buildGarageCaseTraceabilityGraph`, `resolveGarageAddLink`, `resolveGarageUnlink`, hàm thuần) → drawer V1 giữ state sửa/modal/API. Đồ thị gộp server + hóa đơn/khoản thu chi đang sửa qua `mergeTraceabilityGraph` (dedupe cạnh theo cặp node, node thủ công id `manual-<id>`, giữ node chặng sau còn nối root). Khi active sub-tab này, cột phải tự động ẩn (`hideRightPanel: true`) để biểu đồ mở rộng 100% chiều ngang.
  2. **Chi tiết theo Khách hàng (`customer_details`)**: Main Tab độc lập hiển thị toàn bộ lịch sử phiếu dịch vụ, công nợ và tuổi nợ của khách hàng này (`GarageCasePartnerTab`), kèm `badgeCount` số phiếu (`partnerCasesCount`).
  3. **Lịch sử & Đồng bộ (`sync_history`)**: Timeline kiểm toán và đồng bộ từ KGara (`DrawerAuditTimeline`).
- **Cột phải (`rightPanel`) linh hoạt**: Mặc định hiển thị `GarageCaseGeneralInfoSection`, `GarageCaseDefaultAttributesSection`, `ModuleEntityCustomFieldsSection` và `GarageCaseBusinessPerformanceSection`. Tự động switch sang `GarageCaseFinancialsRightPanel` ở sub-tab Tài chính, hoặc ẩn ở sub-tab Chứng từ liên kết.
- **Tương thích ngược (Backward Compatibility)**: Hook `useGarageCaseDrawerLogic` tự động map `initialTabKey="financials"` sang `mainTab: "quote_details", subTab: "financials"`; map `initialTabKey="partner_details"` sang `mainTab: "customer_details"`.


### 4.2. Công Nợ Đối Tác (`GarageCustomerDetailDrawer` & `GarageCasePartnerTab`)
- Sử dụng `<StandardFormDrawer layout="2-columns" size="xl">` và tuân thủ chặt chẽ workflow `/standardize-table`.
- **Bảng danh sách phiếu dịch vụ trong Drawer**:
  - Quản lý trạng thái lọc/sort bền vững bằng `useTableColumnState`.
  - Bộ lọc cột thông minh với `createColumnHeaderFilter`: `headerFilter.date` cho ngày tiếp nhận, `headerFilter.amount` cho số tiền, lọc bracket tuổi nợ (`0-30`, `31-60`, `61-90`, `>90`, `PAID`).
  - Lọc và sắp xếp client-side qua `filterClientItems`.
  - Dòng tổng cộng `summaryRow` hiển thị tổng phát sinh, đã thu, còn nợ.
  - Nút **Bỏ lọc** (`clearFilters`) và đếm số bộ lọc active trên tiêu đề section.
  - **Context Menu (`rowHoverActions`) chuẩn hóa 100% khớp bảng ngoài**:
    - **TRA CỨU**: `Xem chi tiết` (`Eye`), `Chi tiết theo đối tượng` (`Users`).
    - **THAO TÁC**: `Chỉnh sửa` (`Pencil`), `Phân loại` (`SlidersHorizontal`), `Đối soát` (`Scale` - Mở Drawer chuyển thẳng vào tab **Tài chính (`financials`)** và tự động kích hoạt sẵn **Edit Mode**).

### 4.3. Liên Kết Hóa Đơn VAT (`InvoiceSelectionDrawer`)
- Sử dụng `<StandardFormDrawer layout="2-columns" size="xl" collapsibleRightPanel={true}>`.
- **Cột trái (`leftPanel`)**: Bọc trong `<DrawerSection title="Danh sách hóa đơn điện tử">`, bảng hóa đơn chuẩn font monospace, nút xóa nhanh bộ lọc `FilterButton`, thanh phân trang cố định ở đáy.
- **Cột phải (`rightPanel`)**:
  - `DrawerSection` **Tiến độ & Mục tiêu liên kết**: Hiển thị Doanh thu/Chi phí mục tiêu, Đã chọn và Chênh lệch.
  - `DrawerSection` **Hóa đơn đã chọn**: Danh sách card hóa đơn đã chọn kèm nút gỡ bỏ nhanh. Hóa đơn đã chọn sẽ không nằm trong section gợi ý và ngược lại (mutual exclusion).
  - `DrawerSection` **Gợi ý hóa đơn thông minh**: Danh sách gợi ý AI dựa trên số tiền, biển số xe và mã lệnh quyết toán.

---

## 5. Chế độ Xem Bảng Đa Dạng (View Mode Presets & ViewModeCombobox)

### 5.1. Các Presets Chuẩn Hóa (`garageCaseViewPresets.ts`)
1. **Tổng quan (`overview`)**: Tối ưu tra cứu nhanh tiến độ, ngày tiếp nhận, ngày kết thúc, xe, khách hàng, doanh thu và hóa đơn liên kết.
2. **Đối soát / Lợi nhuận gộp (`audit`)**: Tập trung vào các chỉ số tài chính sâu (Doanh thu, Chi phí, Lợi nhuận, Biên LN %, Hóa đơn đầu vào/đầu ra, Phân loại nghiệp vụ).
3. **Tiến độ & Dòng tiền (`financial_progress`)**: Theo dõi sát sao tiến độ thanh toán thực tế (Đã thu, Còn phải thu, Tiến độ %, Ngày hoàn thành, Cố vấn dịch vụ).

### 5.2. Tùy Biến Chế Độ Xem (`GarageCaseViewConfigDrawer`)
- Cho phép người dùng tạo chế độ xem cá nhân hóa (Custom View), đổi tên, chọn nhanh bộ cột, sắp xếp thứ tự hiển thị và lưu trữ bền vững vào App Setting (`core_user_preferences`) lẫn LocalStorage cache.
- Tích hợp `ViewModeCombobox` dùng chung (`src/shared/components/ViewModeCombobox/ViewModeCombobox.tsx`) với đầy đủ các thao tác Chọn nhanh, Chỉnh sửa (Pencil) và Xóa (Trash).

## 6. RBAC Tách Công Nợ khỏi Vụ Việc

- `GARAGE` (`garage`) dành cho màn hình vụ việc và các thao tác chỉnh sửa case.
- `GARAGE_DEBTS` (`garage_debts`) dành cho trang công nợ, analytics, danh sách phải thu/phải trả và menu debts.
- `GaragePartners` là page gate: user chỉ có `GARAGE_DEBTS:READ` vẫn truy cập được debts; thiếu quyền render `Forbidden`.
- `GARAGE_CASHFLOW` tiếp tục kiểm soát riêng tab và bảng thu chi xưởng.
- Navigation Garage render từng item theo permission độc lập; không dùng `GARAGE:READ` làm điều kiện bắt buộc cho debts.
- Test RBAC co-located tại `GaragePartners.test.tsx`, `GarageNavSection.test.tsx` và `SidebarNav.rbac.test.tsx`.



---

## 7. Thuộc tính Mặc định vs Tùy chỉnh trong Drawer (từ 2026-10-14)

- `GarageCaseDefaultAttributesSection`: phân loại + 2 cờ loại trừ (built-in, lưu cột `kgara_cases`). Dropdown phân loại lấy **hoàn toàn từ API categories** (value = category id, lọc `isActive !== false`); không còn fallback hard-code (hằng `GARAGE_CASE_CLASSIFICATIONS` chỉ còn dùng cho màu/nhãn badge).
- `ModuleEntityCustomFieldsSection`: thuộc tính tùy chỉnh. `useGarageCaseDrawerLogic` khởi tạo/so sánh draft bằng `extractCaseCustomValues` (`utils/garageCaseCustomValues.ts`) từ `custom.byCode` + `attributeValues`, khóa theo `attrDefId`; lưu chỉ gửi `customAttributes` một lần (bỏ `attributes`).
- Cần API trả `custom.byCode`: deploy **API trước, web sau**.
- Trang `/custom-fields`: nút xóa thuộc tính hệ thống đã ẩn; category có `semanticKey` bị server chặn xóa (409).

### 7.1. Draft phân loại (2026-10-14)
- `useDraftCategorySelection` (`components/drawer/hooks/`): state nháp `categoryId` + `classification`. `setDraftCategoryId(null)` xóa luôn `classification` nháp; `reset` dùng cho khởi tạo/Hủy.
- `useUpdateGarageCaseConfig` invalidate thêm `["garage-case-code"]` để drawer không giữ dữ liệu cũ sau khi đổi phân loại ở danh sách.

## 8. Xuất Excel nền (cases & công nợ) — lớp dùng chung `shared/export-jobs`

Cùng cơ chế với "Xuất Excel hóa đơn": tạo job nền → tiến độ SSE → tự tải khi xong → lịch sử 24 giờ tải lại. Lớp dùng chung nằm ở `src/shared/export-jobs/` (không phụ thuộc garage):
- `createExportProgressStore()` — mỗi luồng 1 store zustand (cases, công nợ KH, công nợ NCC) trong `modules/garage/export/garageExportScopes.ts`.
- `useBackgroundExportProgress(scope, store, enabled)` — kết nối SSE (`fetchEventSource` + Bearer) và `downloadReadyFile`.
- `useBackgroundExport({ scope, useStore, open, messages })` — `useMutation` tạo job (body đúng DTO API, `forbidNonWhitelisted`), `useQuery` lịch sử (poll 10s khi SSE mất), tự tải chỉ job do phiên này tạo, tái dùng file (`reused`) tải ngay.
- `ExportModeSelector` (`by-period` | `by-current-filter`), `ExportHistoryTable` (nhãn truyền qua props, i18n ở `garage:exportJobs.*`).
- `exportPeriod.ts` (hàm thuần, có test biên: tuần ISO vắt năm, tháng 2 nhuận, quý) + `useExportPeriod` + `ExportPeriodPicker`: tab **Tuần | Tháng | Quý | Tùy chỉnh**; tuần = 12 tuần gần nhất (thứ Hai–Chủ nhật), tháng = 24 tháng, quý = 3 năm; chỉ tab Tùy chỉnh mở khóa ô ngày. Kết quả luôn là `dateFrom/dateTo` (`YYYY-MM-DD`) nên payload API không đổi.
- Drawer cases và công nợ **dùng chung bố cục** qua `modules/garage/export/GarageExportSections.tsx` (`GarageExportModeAndPeriod`, `GarageExportStartButton`, `GarageExportHistoryPanel`): `layout="2-columns"`, trái = lịch sử, phải = chế độ + kỳ + nút Xuất. Cases thêm nhóm "Loại ngày / Phân loại / Trạng thái" (`GarageCaseExportExtraFields`, chỉ ở chế độ theo kỳ); công nợ thêm PillTabs đối tượng KH/NCC, mặc định Tùy chỉnh từ `2026-07-01` đến hôm nay.
- Invoice **chưa** chuyển sang lớp này (vẫn dùng `useInvoiceExportProgress` + `useInvoiceExportProgressStore`); có thể gộp sau.

**Cột xuất Excel (Cases)**: danh sách cột và nhóm nằm ở `modules/garage/export/garageCasesExportColumns.ts` (khớp `COMPLETED_CASES_ALL_COLUMNS` phía API). Thuế GTGT (`vatAmount`) là cột mặc định, đứng ngay trái Doanh thu (nhóm `profit`); các cột tùy chọn còn lại là `exclusionRules`, `createdAt`, `updatedAt`, `dataAsOf`. Lựa chọn lưu localStorage key `garage_cases_export_columns_v2`; `loadSavedGarageCasesExportColumns` đọc v2, nếu chưa có thì chuyển một lần từ v1 bằng cách chèn `vatAmount` trước `doanhThu`. Đã lưu v2 thì không chèn lại, nên người dùng bỏ tick VAT vẫn được giữ.

**Cases**: drawer xuất là `GarageExportDrawer` (dùng chung với tab Tổng quan, Combobox Loại báo cáo, mặc định `cases-list`; nhánh cases vẫn dùng `useGarageCaseExportLogic` và đặt các trường riêng (loại ngày / phân loại / trạng thái; ô chi nhánh chỉ xem, luôn "Tất cả chi nhánh") vào slot của `GarageExportConditionSection` qua `GarageCaseExportConditionFields`) và nhận `tableQuery` (từ `useGarageCasesTable().exportQuery`: `date_from/date_to` = `caseDate`, `filtersStr`, `sorts`) qua `GarageCasesTable.onExportExcel(query)` → `GarageCases` mở drawer qua `useGarageHeaderActions().openExport` (`GarageHeaderActionDrawers` render cả drawer đồng bộ + drawer xuất). Dropdown của nút chính "Đồng bộ" do `buildGarageHeaderActions` dựng (`buildGarageCaseCreateActions` chỉ còn là wrapper), dùng chung với tab Tổng quan. Chế độ `by-current-filter` chỉ hiện khi có `tableQuery`; không gửi chi nhánh (API V1 xuất mọi phiếu). Lịch sử localStorage cũ đã bỏ, thay bằng lịch sử server.

**Công nợ**: `GarageDebtsExportDrawer` (đối tượng KH/NCC, kỳ mặc định từ `GARAGE_DEBT_BASELINE_DATE = 2026-07-01`) nhận `context` = `buildGarageDebtsExportContext(kind, listHook)` do `GarageDebtsTable`/`GaragePayablesTable` truyền qua `onOpenExportDrawer(context)`. Đổi đối tượng khác bảng đang mở thì tự về `by-period`. CSV client-side (`*.export.ts`) đã gỡ.


## Đổi nhãn điều hướng (cập nhật 2026-10-17)
- Nhãn UI của màn hình `garage-cases` đổi từ "Phiếu dịch vụ" thành **"Hoạt động garage"** (EN: "Garage Activities") ở sidebar (`nav.items.garageCases`), breadcrumb, tab `tabs.cases`, tiêu đề `cases.title`, nhãn tổng hợp `cases.summary.items`, command palette. Route `garage-cases` và key i18n giữ nguyên. Chuỗi nghiệp vụ như "Phiếu dịch vụ gần đây", "Phiếu dịch vụ Garage (RO)" giữ nguyên.
- Thứ tự mục sidebar GARAGE không đổi: Thu chi garage → Hoạt động garage → Công nợ garage → Chi phí vận hành Garage.

## Sơ đồ quy trình Garage Hub & Chuẩn hóa UI Atomic (cập nhật 2026-10-20)
- **Action Menu Xem sơ đồ quy trình**: Dropdown nút chính "Đồng bộ" tại tab Hoạt động garage (`garage-cases?tab=cases`) kết nối callback `onOpenWorkflow` xuyên suốt từ `GarageCases` (Page L5 qua `useGarageHeaderActions().openWorkflow`) xuống `GarageCasesTable` (Organism L3) và `buildGarageCaseCreateActions` (`GarageCasesTable.actions.tsx`), kích hoạt mở `GarageWorkflowDrawer` hiển thị sơ đồ quy trình toàn diện.
- **Chuẩn hóa UI Atomic (< 180 LoC)**:
  - `GarageCasesTable.tsx` được tinh gọn từ 211 LoC xuống 170 LoC (< 180 LoC).
  - Tách sub-component phân tầng `GarageCaseViewTabs` (`GarageCasesTable.view-tabs.tsx`, 33 LoC) quản lý cụm view presets combobox & status tabs.
  - Tách hàm tính toán nhãn tổng hợp `resolveTotalLabelCol` vào `GarageCasesTable.summary.tsx`.
  - Tuân thủ No Blue Mandate: loại bỏ hoàn toàn các class `blue-*` khỏi bảng và summary row.

### Cột xe & đối tượng thanh toán (KINDU-1433)
- Phần dùng chung nằm ở `src/v2/core/cases-garage/vehicle/` (`GARAGE_CASE_VEHICLE_COLUMNS`, `buildVehicleInfoRows`, `formatVehicleBrand/Model/Payer/ModelYear`, `GarageCaseVehicleCell`, `GarageCasePayerCell`, locale `v2.garageCases.vehicle.*`). Bảng V1 (`GarageCasesTable.vehicle-columns.tsx`) và drawer (`GarageCaseGeneralInfoSection`) chỉ ghép; khi migrate V2 chỉ cần đọc lại cấu hình này.
- Khóa cột = khóa lọc/sắp xếp API: `soKhung`, `hangXe`, `dongXe`, `namSanXuat`, `doiTuongThanhToan`. Mặc định ẩn ở view Tổng quan và Đối soát, bật ở "Tất cả cột". Xuất Excel chưa có 5 cột này.
- Xuất Excel: `garageCasesExportColumns.ts` có nhóm `vehicle` (5 cột trên), nằm ngoài bộ mặc định (`OPTIONAL_GARAGE_CASES_EXPORT_KEYS`); nhãn locale `exportReport.casesColumns.*`. Tổng cột chọn được: 39 (mặc định 30).

---

## 9. Tab Tiến độ công việc (Kanban Board) trong Drawer Chi Tiết Vụ Việc (KINDU-1598)

- **V2 Shared Organism `v2-kanban-board`** (`src/v2/shared/components/organisms/v2-kanban-board/`):
  - Tái sử dụng chung cho toàn bộ dự án ERP, hỗ trợ kéo thả thẻ qua `@dnd-kit/core` và `@dnd-kit/sortable`.
  - Hỗ trợ cuộn ngang giữa các cột, cuộn dọc bên trong cột, header có icon, tiêu đề, badge đếm, subtotal và `DragOverlay`.
  - Cấu hình cảm biến an toàn `PointerSensor({ activationConstraint: { distance: 5 } })` chống drag nhầm khi click xem chi tiết hoặc Popover.
- **V2 Core Garage Cases Kanban** (`src/v2/core/cases-garage/kanban/` và `components/garage-cases-kanban/`):
  - 5 làn tiến độ: Tiếp nhận (`INTAKE`), Báo giá (`QUOTATION`), Đang làm (`IN_PROGRESS`), Hoàn thành (`COMPLETED`), Hủy (`CANCELLED`).
  - Mỗi card đại diện cho **1 xe** (gom nhóm theo `bienSoXe`). Xe có nhiều phiếu trong kỳ được thể hiện bằng nút Popover (`GarageVehicleCasesPopover`), click mở popover xem danh sách phiếu đầy đủ, click số phiếu gọi `onOpenCaseDetail`.
  - Card hiển thị biển số xe phong cách dập nổi (`bg-amber-400/10`), tên khách hàng, mã phiếu, ngày hoàn thành/phát sinh, doanh thu phát sinh và nợ còn lại (hoặc badge "Đã thu đủ").
  - Kéo thả xe giữa các cột cập nhật mốc tiến độ trực quan, bắn toast thông báo kèm i18n đầy đủ.
- **Tích hợp Drawer**:
  - Nhúng trực tiếp tại `GarageCasesDetailDrawer.tabs.tsx` qua tab `"kanban"` kế bên tab `"cases"` ("Danh sách xe") khi mở ở chế độ checkpoint overview.
  - `GarageCasesKanbanContainer` nhận `branchId?` (chi nhánh ERP, header `x-erp-branch-id`). Trong drawer V1 tab KHÔNG truyền chi nhánh: danh sách xe lấy từ API V1 (mọi phiếu, không lọc chi nhánh từ Phase 5), nên đọc và ghi V2 phải cùng phạm vi mọi chi nhánh, nếu không kéo xe GR khi shell chọn GN sẽ 404 (E2E `garage-kanban` 2026-11-25).
  - **Tối ưu kéo thả 60fps & Khắc phục kẹt cuộn**:
    - `GarageVehicleKanbanCard.tsx`, `V2KanbanCardWrapper.tsx`, `V2KanbanLane.tsx` được memo hóa, tắt transition CSS khi kéo (`transition: none` khi isDragging), áp dụng biến đổi dịch chuyển mượt mà `CSS.Translate.toString(transform)`.
    - `<DragOverlay>` được render qua `createPortal(..., document.body)` với `zIndex={1000}` giải quyết triệt để lỗi lệch tọa độ Offset Y khi bọc trong Dialog/Drawer có `transform`/`backdrop-filter`.
    - Thuật toán va chạm 2 tầng `pointerWithin` -> `closestCorners` chống giật lag và nhảy lane bất thường khi kéo thẻ qua các ranh giới cột.
    - Khắc phục xung đột `react-remove-scroll` của Radix Dialog V2 khi có Drawer V1 hoặc Popover mở chồng lên bằng cờ `modal={!hasNestedOpenDrawer}` trên `V2StandardDrawer` và `modal={false}` trên `GarageVehicleCasesPopover`.
  - **Chuẩn hóa UI & Design Tokens `/erp-ui-structure`**:
    - Màu accent các làn được quản lý tập trung qua `GARAGE_KANBAN_LANE_ACCENTS` (`garageCaseKanban.config.ts`), sử dụng design token chuẩn (`var(--kanban-*)`) và fallback semantic, tuyệt đối không hardcode mã hex.
    - Tắt hoàn toàn `backdrop-blur` (`0px`) và khử kênh alpha (opacity 100% solid) trên toàn bộ Floating Surface (Drawer V2, Modal V2, Popover, Card) giúp GPU không phải chạy Gaussian blur / framebuffer readback liên tục khi kéo thả thẻ.
    - Bọc toàn bộ bảng Kanban trong `DrawerSection` chuẩn với `fillHeight={true}`, căn chỉnh fit 100% viewport drawer không sinh scroll ngoài.
    - Đồng bộ vị trí ô tìm kiếm `V2SearchInput` (`w-48 sm:w-64`) tại góc trên bên phải của cả 2 tab Danh sách xe và Tiến độ công việc.
    - Cải tiến Panel phải của Drawer bằng `GarageVehicleProgressRightPanel` thể hiện các chỉ số thực tế: Tiến độ xử lý xe (4 mốc), Cơ cấu Top Hãng xe vào xưởng, và Dòng tiền dịch vụ xe.

## 10. Trang Tiến độ xưởng (KINDU-1858…1888, 2026-11-24; gộp thành tab `workshop` của `/garage-cases-v2`, 2026-12-06)

- **Cập nhật 2026-12-06**: route `/garage-workshop-progress`, PageKey, mục menu và `GarageWorkshopProgressRoute` đã gỡ. Tiến độ xưởng nay là tab `workshop` của `/garage-cases-v2` (`GarageWorkshopProgressEmbedded`, quyền `garage_workshop:read`). Phần mô tả dưới đây là bản cũ, giữ để tham khảo bộ lọc và quy tắc.
- **Phiếu tiếp nhận trên board (2026-12-14)**: board đọc `receptions` của `workshop/board` (`CaseWorkshopBoardResponse.receptions?`). Core `workshop/garageWorkshop.reception.ts` (`entriesOfStatus` gộp phiếu tiếp nhận lên đầu cột `INTAKE`, `filterWorkshopReceptions`, `workshopEntryId` = `case:<id>`/`reception:<id>`), thẻ `GarageWorkshopReceptionCard` (`workshop-reception-card-<id>`), `GarageWorkshopEntryCard` chọn thẻ theo `kind`. `GarageWorkshopBoard`/`GarageWorkshopMobileList` nhận `receptions`, `onOpenReception`; thẻ tiếp nhận không kéo (`V2KanbanBoard.isItemDragDisabled`), bấm mở `?reception=<id>` (`useReceptionOpenParam`). Khóa query board ở core: `GARAGE_WORKSHOP_BOARD_QUERY_KEY` (module tiếp nhận invalidate khi tạo/sửa/nhận/hủy/xóa phiếu và khi tạo phiếu dịch vụ). Tạo phiếu dịch vụ từ phiếu tiếp nhận: API đặt `QUOTED` và đưa lên bảng, xe sang cột Báo giá. E2E: `bun run e2e:garage-workshop-reception`.
- **Mục đích**: nhân viên xưởng theo dõi và cập nhật tiến độ từng xe trong ngày. Mọi status hiển thị lấy từ **status v2** (`CaseStatus`), không dùng nhãn KGara (`KgaraCaseStatusBadge`). Khác với tab Kanban ở mục 9 (thẻ vẫn hiện nhãn KGara).
- **Route**: PageKey `garage-workshop-progress` (`shared/types`, `pageUrl.ts` ALL_PAGE_KEYS, `appStore/constants.ts` label + breadcrumb, `V2ShellLayout`, `useV2AdaptedTabs` icon `Wrench`, sidebar `useV2AdaptedNavSections` nhóm Garage theo quyền `garage_workshop:read`, `useV2MobileNav.helper` ghim mặc định). `App.tsx` lazy `modules/garage/pages/GarageWorkshopProgressRoute.tsx`: cầu nối V1 đọc `appStore.currentBranchId` và truyền thẳng `branchId` (chi nhánh ERP) vào trang V2 (V2 không import store shell). Từ 2026-11-25 (KINDU-1958) không còn tra liên kết KGara (`useKgaraBranchExternalId` đã xóa). Shell luôn có chi nhánh (`useEnsureValidCurrentBranch`), nên trang có ô "Phạm vi chi nhánh" (`GarageWorkshopProgressPage.filters.tsx`): mặc định "Chi nhánh đang chọn", chọn "Tất cả chi nhánh" thì đọc và sửa không gửi chi nhánh (mọi xe), riêng xe tạo mới (`track-new`) vẫn gắn chi nhánh shell (`useCaseWorkshopMutations(branchId, createBranchId)`). Cùng hàng có ô "Phân loại" (`V2Combobox`, mặc định Tất cả, "Xe OJ" → `classification=OJ`); lọc ra rỗng thì hiện "Không có xe khớp bộ lọc" (`filterEmpty`), không hiện gợi ý thêm xe. Đổi phạm vi hoặc phân loại thì đóng xe đang mở; board chỉ giữ dữ liệu cũ (`placeholderData`) khi cùng chi nhánh. Giới hạn: board lấy tối đa 200 xe (`pageSize: 200`, không phân trang); state phạm vi/phân loại nằm trong thân trang nên đổi desktop ↔ mobile sẽ reset; Kanban V2 trong drawer V1 tải tiến độ mọi chi nhánh.
- **Quyền** (`ErpResource.GARAGE_WORKSHOP` = `garage_workshop`, nhóm "Garage & Xưởng dịch vụ" của Permission Matrix, `FALLBACK_RESOURCES`): `read` xem board/nhật ký; `update` ghi công đoạn, ghi chú, sửa giờ, xóa nhật ký. Kéo thẻ sang cột khác (đổi status cha) cần `garage:update`; không có thì khóa kéo và báo toast.
- **Core** `src/v2/core/cases-garage/workshop/` (config `WORKSHOP_STATUSES` 5 status + status nhỏ khớp backend `case-progress-stage.map.ts`, token màu theme, ngưỡng đồng hồ 8h/24h; helper thời gian, lọc, xếp theo status nhỏ, chuyển `yyyy-MM-ddTHH:mm` ↔ ISO; fixtures cho test/story) và `components/garage-workshop/` (`GarageWorkshopBoard` desktop V2KanbanBoard, `GarageWorkshopMobileList` tab PILL + thẻ một cột, `GarageWorkshopCard`, `GarageWorkshopStatusBadge`, `GarageWorkshopClock` + `useNowTick` nhích mỗi phút, `GarageWorkshopDrawer` (V2StandardDrawer SM, V2ConfirmModal khi xóa), `GarageWorkshopLogForm` (+ `.hook`, `GarageWorkshopStagePicker`, `GarageWorkshopTimeFields`), `GarageWorkshopTimeline`). Locale `v2.garageCases.workshop.*` VI/EN trong `garageCases.locale.ts`; story `Core/CasesGarage/*`.
- **Module** `src/v2/modules/cases-garage/`: `api/caseWorkshopApi.ts` (`workshop/board`, `workshop/workers`, `:id/progress-logs`, `progress-logs/:logId`, header tùy chọn `x-erp-branch-id` qua `api/garageRequest.ts` `branchHeaders`/`compactParams`, dùng chung với `caseProgressApi.ts`; không gửi = mọi chi nhánh), `api/queries/caseWorkshopKeys.ts` + `useCaseWorkshopQueries.ts` (board tự làm mới 60 giây) + `useCaseWorkshopMutations.ts` (đổi status lạc quan, hoàn lại khi lỗi; mọi lệnh invalidate workshop, progress, dashboard), `domain/caseWorkshop.type.ts` + `caseWorkshop.mapper.ts`, `hooks/useGarageWorkshopProgress.ts` (quyền, toast `useV2ToastStore`, lỗi lưu ném lại để form giữ dữ liệu), page `GarageWorkshopProgressPage{,.desktop,.mobile,.body}.tsx` (Platform Split theo `useViewport`).
- **Đưa xe vào bảng (vòng 2, KINDU-1889…1912)**: board chỉ hiện xe đã được nhân viên chọn (`workshopTrackedAt` khác null); xe đã xong tự ẩn sau 7 ngày. Nút "Thêm xe vào bảng" (cần `garage_workshop:update`; chi nhánh không bắt buộc) mở `GarageWorkshopAddVehicleModal` (V2Modal): `V2SearchInput` biển số (≥ 2 ký tự, `GET workshop/candidates`) → `GarageWorkshopCandidatePicker` (V2RadioCardGroup; xe đã trên bảng bị khóa; lựa chọn "Tạo xe mới {{plate}}" khi có `garage:create`) → `GarageWorkshopTrackStatusPicker` (trạng thái cho phép theo `allowedTrackStatuses`: không có `garage:update` thì chỉ giữ trạng thái hiện tại; xe KGara đổi tự do kèm gợi ý "chỉ đổi trên ERP"; xe NATIVE theo `WORKSHOP_NATIVE_TRANSITIONS`; xe mới từ INTAKE). Gửi `POST workshop/track` hoặc `workshop/track-new` (409 khi trùng biển số xe đang mở), thêm xong mở drawer của xe. Bỏ khỏi bảng: nút trong drawer → `V2ConfirmModal` cấp trang (`z-[700]`/`z-[699]`) → `DELETE workshop/track/:caseId` (lạc quan, giữ vụ việc và nhật ký). Logic ở `hooks/useGarageWorkshopTracking.ts`; dialog ghép ở `GarageWorkshopProgressPage.dialogs.tsx`; core helper `workshop/garageWorkshop.track.ts`.
- **Trang**: thân trang dùng `V2PageLayout` (icon Wrench, desc số xe, actions Thêm xe + Làm mới, `middleContent` ô tìm); bảng rỗng thì `V2EmptyState` hướng dẫn thêm xe.
- **Người làm** (vòng 3, KINDU-1923): `GarageWorkshopWorkerField` dùng `V2AutocompleteInput` (molecule dùng chung): gõ tên hiện gợi ý nhân viên ngay dưới ô (`GET workshop/workers?search=`, nhãn tên, mô tả `mã · chức danh`); chọn gợi ý thì gắn `workerId`, gõ tên không có trong danh sách thì giữ tên với `workerId=null`, sửa tên sau khi chọn thì bỏ gắn. Không còn công tắc "Người ngoài danh sách". Mặc định người đăng nhập (`useWorkshopDefaultWorker`, chỉ điền khi ô trống và không sửa dòng).
- **Công đoạn và nhật ký** (vòng 3, KINDU-1922/1924): `GarageWorkshopStagePicker` dùng `DrawerField` + `V2Combobox` `searchable={false}` (mobile mở bottom sheet; trigger ≥ 44px qua `[&_[role=combobox]]:min-h-11`); `GarageWorkshopTimeline` dùng `V2ActivityTimeline` (badge "Đang làm · thời lượng", chỉ báo "Đang chỉnh dòng này", nút Sửa/Xóa trong `workshop-log-{id}`). Giờ bắt đầu/kết thúc dùng `V2DateTimePicker` (molecule dùng chung: `V2DatePicker` + `V2TimePicker` (vòng 4, KINDU-1942: shadcn Popover + Tailwind, hai cột giờ/phút bước 5, mobile bottom sheet, `noFuture` khóa giờ sau hiện tại của hôm nay) + nút chọn nhanh "Bây giờ/15/30 phút/1 giờ trước", giá trị `yyyy-MM-ddTHH:mm` giờ máy, `noFuture`); nhãn ô con là "Bắt đầu lúc – Ngày"/"Bắt đầu lúc – Giờ".
- **Vòng 4 (KINDU-1932…1945, sửa code-review)**: xe mới chỉ vào trạng thái khác Tiếp nhận khi có `garage:update` (`allowedTrackStatuses("new", canChange)`, API cũng chặn 403); sửa dòng nhật ký chỉ gửi `startedAt`/`endedAt` khi đổi giờ; ghi tiến độ khi không có xe đang chọn báo lỗi (không báo đã lưu).
- **Đổi trạng thái trong drawer** (vòng 3, KINDU-1925…1927): API trả `origin` trên thẻ board; core `allowedStatuses({origin,status}, canChange)` (dùng chung với `allowedTrackStatuses`). `GarageWorkshopDrawerSummary` có `GarageWorkshopStatusSelect` (V2Combobox, trạng thái sai bảng chuyển bị khóa, xe KGara có gợi ý "chỉ đổi trên ERP", không có `garage:update` thì khóa ô) để mobile đổi trạng thái không cần kéo thả. Hủy (từ drawer hoặc kéo thẻ) luôn qua `GarageWorkshopCancelConfirm` (`V2ConfirmModal` `z-[700]`/`z-[699]`, `pages/GarageWorkshopProgressPage.cancel.tsx`); kéo thẻ sang cột sai bảng chuyển bị chặn ở client (`onInvalidMove` → toast `error.invalidMove`). Logic ở `hooks/useWorkshopStatusChange.ts`.
- **Test**: vitest `src/v2/core/cases-garage` + `src/v2/modules/cases-garage` (42 file, 167 test sau vòng 3); test sidebar V1 `useV2AdaptedNavSections.test.ts` chạy bằng config tạm vì `test:all` (`--include`) không chạy với vitest v4.

## Cơ cấu chi phí và chiết khấu 521 trong drawer phiếu (KINDU-1623, cập nhật 2026-11-21)
- `GarageCasePreview.helper.ts` (`calculateProfitSummary`) không tự parse `journal_items` nữa: dùng `costBreakdown` do backend trả (`grossProfit.costBreakdown`, rồi `caseData.costBreakdown`), chuẩn hóa tên (`externalCost`→`outsourceCost`, `warehousePartsCost`→`inventoryPartCost`).
- `QuoteDocumentCostSummary` hiển thị "Chiết khấu (giảm trừ doanh thu, TK 521)" thành dòng riêng ngoài cụm chi phí (`data-testid="cost-summary-discount"`); "Tổng chi phí" không cộng chiết khấu. Biên lợi nhuận do backend tính trên doanh thu thuần.
- Test V1 của thư mục này không nằm trong `vitest.config.ts` mặc định; chạy bằng config tạm trỏ `src/modules/garage/components/organisms/garage-case-preview/**`.


## Nhãn OJ có hóa đơn (KINDU-2262, 2026-11-28)

- `getClassificationDisplayMeta` thêm hậu tố `cases.classification.ojHasInvoice` ("OJ · Có hóa đơn" / "OJ · Invoiced") khi API trả `ojHasInvoice === true` (`null` = không phải OJ).
- Cờ "Loại khỏi công nợ" của phiếu OJ do API tính theo hóa đơn đầu ra; thao tác đổi tay trên UI bị API bỏ qua (UI chưa khóa nút).
- `vite.config` chỉ chạy một số thư mục test garage; test của dropdown phân loại đặt ở `modules/garage/components/__tests__/`.

## 11. Tab Phiếu dịch vụ V2 `/garage-cases-v2?tab=overview|cases` (KINDU-2301, cập nhật 2026-11-30)
- Chỉ admin, chạy song song `/garage-cases` (V1 giữ nguyên). Chốt hiển thị là `v2/app/router/guards/admin-only-route/` (quyền API do server kiểm). Khi chạy dev, `ai-test-admin@example.com` cũng vào được riêng route này để chạy E2E; bản build production chặn. Menu sidebar chỉ hiện cho admin nên tài khoản thử mở bằng URL (breadcrumb khi đó hiện slug). Tab mặc định `overview` (nhúng `CasesDashboardGaragePage embedded`). Chỉ gọi `api/v2/cases-garage`. Plan, `parity.md`, `money-rules.md`: `.agents/plans/cases-garage-v2-tab-cases/`.
- **Core** `src/v2/core/cases-garage/`: type phiếu ở `cases/`; bảng ở `components/garage-cases-table/` (`buildGarageCaseColumns`, `buildGarageCaseRowActions`, `useGarageCaseTableViews` với 3 view hệ thống `garageCaseViews.config.ts`, nhóm trạng thái `garageCaseStatusGroup.config.ts`, cảnh báo `garageCaseWarning.config.ts` + `garage-case-warning-cell/`). Core không gọi API.
- **Module** `src/v2/modules/cases-garage/`: `pages/GarageCasesPage` + `useGarageCasesListTab`, `api/` (`casesApi`, `caseListParams`, query và mutation cấu hình không cập nhật lạc quan). Nút "Sơ đồ quy trình" nhận `WorkflowGuide` qua prop; `App.tsx` ghép với module `garage-workflow`.
- URL: nhóm trạng thái `?cases.status=`; phiếu đang mở `?open=<id>` (`openTab=financials`, `openMode=edit`, hook `useGarageCaseOpenParam`).
- Drawer chi tiết: `drawers/GarageCaseDetailDrawer` ghép các khối core `garage-case-drawer`, `-quote`, `-financials`, `-customer`, `-history`, `-side-panel`, `-config-form`. Sửa cấu hình qua `useGarageCaseConfigEdit` (xác nhận khi đóng còn thay đổi; Back/reload trình duyệt chưa chặn). Đồng bộ: `GarageCaseSyncDrawer`, `useGarageCaseKgaraSync`. Xuất Excel bảng kê: `GarageCaseExportDrawer`.
- Thân dashboard trong tab phải giữ `shrink-0` (mobile thêm `pb-24`), nếu không `V2Stack` (mặc định `min-h-0`) co lại làm các khối đè nhau.
- Phiếu thiếu `status_name`: API đã suy tên từ `status`, web hiển thị thẳng `statusName`, không tự suy.
- Tiền: web chỉ hiển thị số API trả, không tự tính lại. `null` nghĩa là chưa ghi nhận (phiếu chưa hoàn thành), để trống, không thay bằng 0. Nhãn cờ hóa đơn thuế là "Có VAT". Không có "lãi gộp có thuế" và "lãi dự kiến". Chi tiết quy tắc: skill API `cases-garage` mục 4b.
- Khách hàng được nhận diện theo cặp (tài khoản KGara, mã khách): cùng mã ở MAIN và OJ là hai khách. Hiện badge tài khoản cho mọi khách, kể cả MAIN; không nối hậu tố vào mã đang lưu.
- Còn phải làm trước khi thay V1: chặn Back/reload khi cấu hình còn thay đổi; đổi URL chính. Đợt 2 đã có: phiếu thu chi, gắn và gỡ hóa đơn, chứng từ gốc, báo cáo kỳ, lọc Tuổi nợ (mục 11b).
- Cảnh báo: cột `dataWarnings` (lọc `ANY`/`NONE`/mã; không gồm thu dư, chi dư), cột `overCollectedAmount`, `overPaidAmount` (không có dòng tổng, giới hạn 10 khóa summary). Định nghĩa tiền theo `money-rules.md`, đổi định nghĩa phải được duyệt.
- Bảng dùng chung: view hệ thống có `columns` được áp tại chỗ; đổi bộ lọc theo view được hoãn qua effect (`useV2DeferredFilterChange`) để trang dựng lại bảng bằng `resetKey` không làm mất view (xem `standardize-table/references/v2-table.md`).
- Config options riêng cho garage (`config-options` của module), không gộp chung với module khác.

- Hoa hồng KGara (2026-11-30, số lấy nguyên từ API): "Tổng phải trả" dùng `payableAmount` / `payable.amount`, không dùng `cost`. Cơ cấu chi phí dựng bằng `buildGarageCaseCostParts` (`core/cases-garage/cases/`): có `commissionSplit` thì hiện HH giám định viên, môi giới; HH chung là dòng riêng. HH chung chưa phân bên, hoa hồng đã trả, chi vượt NCC hiện ở tab Tài chính và ghi chú dưới ô bảng (`GarageCaseAmountNote`). Cảnh báo `COMMISSION_DUPLICATE`, `COMMISSION_LEDGER_MISMATCH`, `SUPPORT_PENDING` (2026-12-01: xưởng hỗ trợ khách, chờ xử lý). Cột xuất lưu ở `v2-garage-cases-export-columns-v2` (`GarageCaseExportDrawer.storage.ts`, tự chèn cột mới cho lựa chọn cũ). Form phiếu thu chi: mục 11b.

### 11b. Thao tác ghi V2 (đợt 2, plan `cases-garage-v2-batch-2`, 2026-12-02)
- **Thanh toán chỉ qua phiếu thu chi garage V2** (quyết định Q4): V2 không có form cấn trừ, không có drawer thanh toán theo dòng. Tab Tài chính có `components/garage-case-vouchers-panel/` (danh sách phiếu theo `caseId`, nút "Tạo phiếu thu/chi" theo quyền `garage_cashflow` create, modal tạo). API: `api/caseVouchersApi.ts` (`GET`/`POST api/v2/cashflow-vouchers-garage`), hook `useCaseVouchers.ts`; ghi xong tải lại phiếu, tài chính, sơ đồ, dashboard. Hủy phiếu làm ở màn phiếu thu chi (`POST :id/cancel`), không có xóa.
- Core `core/cases-garage/components/garage-case-vouchers/`: `GarageCaseVoucherList` (badge `GarageCaseVoucherWarningBadge` theo `warnings` của từng phiếu, bấm xem lý do; 4 mã `SUSPECT_VOUCHER_*` cũng nằm trong `GARAGE_CASE_WARNING_CODES` và cột Cảnh báo), `GarageCaseVoucherForm`, `garageCaseVoucherDraft.helper.ts` (điền sẵn còn phải thu, tên khách, ngày hôm nay). **Nội dung và phương thức là ô chọn theo danh mục** `garageCaseVoucherCatalog.ts`, bản đối ứng của API `kgara-api-core/helpers/garage-cashflow-catalog.ts` (API kiểm bằng `assertGarageVoucherRules`, sai là 400). Thêm nội dung ở API thì sửa cả file này. Phiếu thu chọn sẵn theo bên trả (KH → "1. KH thanh toán", BH → "3. BH thanh toán"), phiếu chi bắt buộc chọn; phương thức mặc định "Chuyển khoản".
- **Hóa đơn liên kết** (tab Chứng từ, sơ đồ): `GarageCaseLinkedDocsPanel` bật sửa theo quyền GARAGE update (gắn) / delete (gỡ). Chỉ gắn hóa đơn; khoản thu chi trên sơ đồ khóa gỡ bằng cờ `unlinkLocked` (sơ đồ dùng chung, `canUnlinkTraceNode`). Gỡ dùng hộp xác nhận sẵn của sơ đồ. API `api/caseLinkedInvoicesApi.ts`, mutation `useCaseLinkedInvoiceMutations.ts`. Hộp chọn hóa đơn là khe `InvoicePicker`, ghép ở `v2/app/composition/GarageCaseInvoicePicker.tsx` (danh sách hóa đơn V2 của module `finance-invoice`), truyền App → page → drawer → panel.
- **Chứng từ gốc**: core `garageCaseSourceDocument.ts` (`resolveGarageSourceDocument`) chọn hóa đơn, giao dịch ngân hàng hoặc tiền mặt; hộp tóm tắt có nút "Mở chứng từ gốc". Khe `SourceDocumentViewer` ghép ở `v2/app/composition/GarageCaseSourceDocumentViewer.tsx` (drawer hóa đơn có PDF, drawer giao dịch của `bank-statements`), mở trong `drawers/GarageCaseDocumentOverlay.tsx`.
- **Tab Khách hàng**: cột Tuổi nợ lọc khoảng số, lọc trống và sắp phía server (`headerFilter.qty`, `showBlankOption`).
- **Báo cáo kỳ** (tab Tổng quan): nút `components/CasesDashboardPeriodReportButton.tsx` cạnh tiêu đề, drawer `drawers/GaragePeriodReportDrawer` (chọn kỳ, 6 mục như V1, lịch sử job); API `api/periodReportExportApi.ts` (`createExportJobApi` trên `api/v2/cases-dashboard-garage/export/period/background`), locale `garagePeriodReport`. Drawer dùng lại kỳ và lịch sử của drawer xuất bảng kê; `V2ExportConditionSection` có prop `showModeSelector` để ẩn chọn chế độ.
- **Tạo phiếu thu/chi từ nhiều phiếu DV** (2026-12-16): chọn nhiều dòng ở tab Phiếu dịch vụ, menu "Thao tác (N)" có nhóm "Thu chi" (`buildGarageCasesBulkActions` prop `voucher`; khóa khi thiếu quyền `garage_cashflow` create). Mở lại drawer thu chi `GarageCashflowDrawer` (gắn ở `GarageCasesPage`) với `preset.cases`: mỗi phiếu một dòng cấn trừ, số tiền phiếu = tổng. Số điền sẵn (`garageCasesBulkVoucher.helper.ts`): thu lấy `customerOutstandingAmount` nếu > 0, không thì `outstandingAmount`; chi lấy `remainingPayable`; phiếu ≤ 0 bị bỏ (toast), `null` giữ với số trống. Bảng chỉ trả ID nên `useGarageCasesBulkVoucher` nhớ các dòng đã tải (chọn qua nhiều trang, nhiều lần tìm). Không đổi API. E2E: `bun run e2e:garage-cases-bulk-voucher`.
- E2E: `bun run e2e:garage-cases-v2-writes` (`e2e/garage-cases-v2-writes.e2e.mjs`; tạo phiếu thu chi, gắn, mở rồi gỡ hóa đơn, lọc Tuổi nợ, tải báo cáo kỳ, mobile 390×844; luôn hủy phiếu và gỡ hóa đơn đã tạo). Chỉ chạy với `ai-test-*`, trên DB thử hoặc staging.

### 11c. Nhập liệu phiếu trong drawer V2 (plan `garage-case-drawer-entry`, KINDU-2763, 2026-12-02)
- **Một chế độ duy nhất (KINDU-4505)**: "Chi tiết báo giá" mở thẳng phần nhập liệu. Chế độ "Xem phiếu" (tờ báo giá trong drawer, `GarageCaseQuoteModeSwitch`, `GarageQuoteDocument`) đã bỏ; bản in báo giá nằm ở `components/garage-case-print/`.
- **Thông tin báo giá (KINDU-3750)**: section "Thông tin báo giá" (`GarageCaseEntryQuote`, `core/cases-garage/components/garage-case-entry/garage-case-entry-quote/`) nằm ngang hàng "Thông tin phiếu": từ màn `xl` chia 3:2 (`V2Stack` `xl:flex-row`, không `items-start` để hai section kéo cao bằng nhau; `xl:flex-[3_3_0%]` / `xl:flex-[2_2_0%]`), màn hẹp hơn xếp dưới; ô xếp 2 cột; "Hạng mục" ở dưới cả hai. Luôn hiện: công tắc "Xe bảo hiểm" (bật thì thêm BH trả, khấu trừ, chế tài, HH giám định, giám định viên), HH môi giới, HH chung, chiết khấu cả phiếu % và đ, phụ tùng ngoài phiếu (cờ `primary` trong `GARAGE_CASE_QUOTE_FIELDS`). Địa chỉ, MST, tên lái xe, số máy, số km, số km lần trước, người môi giới, gia công thuê ngoài nằm trong nhóm thu gọn "Thông tin khác" của section (dùng chung `GarageCaseEntryMoreToggle` với đầu phiếu; ô lỗi trong nhóm thì tự mở). Ô đầu là công tắc "Xe bảo hiểm" (tắt thì ẩn và xóa ô BH trả, khấu trừ, chế tài, HH giám định, giám định viên); chiết khấu % và số tiền loại trừ nhau. Phiếu KGara chỉ xem. Helper `garageCaseEntryQuote.helper.ts` (nháp, payload chỉ field đổi, validate); `GarageCaseEntryDraft.quote`, `GarageCaseEntryErrors.quote`, form có `onQuoteChange` (nối ở `useGarageCaseEntryEdit`, `useGarageCaseCreate`). Tạo phiếu gửi `quote` trong POST; sửa phiếu gửi `quote` ở bước lưu riêng `GarageCaseEntrySaveStep.QUOTE` sau dòng (server kiểm chiết khấu và BH trả theo tổng dòng đã lưu), lỗi bước này báo `v2.garageCasesPage.toast.entryFailedQuote`. Số tự tính (tổng, VAT, KH trả) do server trả về, drawer đọc `quoteDetail` như phiếu KGara. E2E: mục D của `e2e/garage-cases-v2-entry.e2e.mjs`.
- **Core** `core/cases-garage/components/garage-case-entry/`: `GarageCaseEntryView` (2 section: Thông tin phiếu, Hạng mục), `GarageCaseEntryHeader` (18 field có trong DB v2, `GARAGE_CASE_HEADER_FIELDS`), `GarageCaseEntryLines` (`V2DrawerLinesTable`, ô mã SP qua `LineItemCodeInput`, trang ghép `GarageItemCodeField` bằng `LineItemCodeFieldProvider`). Helper: `garageCaseEntryHeader/Lines/Draft.helper.ts` (draft từ record, diff ra `GarageCaseEntrySavePlan`, thành tiền tạm cùng công thức `computeLineAmounts` của API, validate). Locale `v2.garageCaseEntry.*`.
- **Lưu một lần**: `useGarageCaseEntryEdit` gộp với `useGarageCaseConfigEdit` (một nút Lưu cho cột phải + đầu phiếu + dòng). `useCaseEntryMutations.saveCaseEntry` gửi tuần tự `PATCH :id` (chỉ field đổi) → `DELETE`/`PUT`/`POST :id/services` → `PATCH :id/config`, tải lại một lần. Không có transaction chung: lỗi trả `CaseEntrySaveError(step)`, toast theo bước; lỗi ở bước dòng thì bảng về dữ liệu đã lưu để không thêm trùng. `PUT` dòng thay cả dòng nên payload gửi đủ field, giữ `partsCost`, `surchargeAmount`.
- **Phiếu KGara**: sửa là ghi đè (`overriddenFields` → badge "Đã sửa ở ERP"); khi xem và có quyền GARAGE update có nút "Về giá trị KGara" theo field (`POST :id/revert {fields}`) và theo dòng (`POST :id/services/:lineId/revert`). Mã khách khóa. Dòng đã xóa (`_deleted`, `externalDeletedAt`) không trả về nên chưa khôi phục được từ UI.
- Test: `drawers/GarageCaseDetailDrawer.entry.test.tsx` (lưu đủ request, Hủy, không quyền, về KGara) cùng test core/hook. E2E: `bun run e2e:garage-cases-v2-entry` (14 kiểm tra, ghi rồi về KGara và xóa dòng thêm; chỉ chạy trên DB test/staging).

### 11d. Sơ đồ Chứng từ liên kết `V2TraceabilityCanvas` (KINDU-3543, KINDU-3574, KINDU-3587, KINDU-3592, KINDU-3602, KINDU-3625, KINDU-3630, KINDU-3639, KINDU-3674, KINDU-3683, 2026-12-08)
- **Drawer riêng dùng chung cho Garage V1 & V2 (`V2TraceabilityDrawer`)**: Phần chứng từ liên kết tách khỏi tab `Chi tiết` của cả V1 (`GarageCaseStandaloneDrawer` + `GarageCaseDetailsTab`) và V2 (`GarageCaseDetailDrawer` + `GarageCaseDrawer.tabs.tsx`), mở từ nút cố định ở **footer bên trái** (`Chứng từ liên kết (N)` cạnh `Thao tác` / `Đồng bộ chi tiết từ KGara`). V1 truyền prop `aboveV1Drawer` (`V2_ABOVE_V1_DRAWER_Z_INDEX = 600`) để `V2TraceabilityDrawer` nổi đúng trên `DrawerModal` (`z-index: 400`). Dùng chung `V2DocumentTraceability` (`src/v2/shared/components/organisms/v2-document-traceability/`) cho cả V1 (`DrawerDocumentTraceability`) và V2 (`GarageCaseLinkedDocsPanel`). Trên `erp-api`, `DocumentTraceabilityService` tách các truy vấn SQL sang `document-traceability-order.reader.ts` và `document-traceability-garage.reader.ts` (giữ service chính `349` dòng `< 500`).
- **Node 3 phần + Detail Wing (`V2TraceNode`, `V2TraceNodeDetailWing`, `estimateTraceNodeDimensions`)**: Phần chính cố định `w-[300px]` (`V2TraceNodeCategoryHeader` + `V2TraceNodeHeader`/`V2TraceNodeActions` + `V2TraceNodeBody` + `V2TraceNodeFooter`); riêng `GARAGE_CASE` dùng tiêu đề `VỤ VIỆC GARAGE` / `GARAGE CASE` tránh trùng badge `PDV`, biển số xe dùng `V2Badge`. Khi mở rộng (`isExpanded && !node.restricted`): ở bố cục **Ngang** (`direction === "horizontal"`, mặc định trong `useV2Traceability`), thẻ giữ nguyên `w-[300px]` và bung chi tiết **dọc xuống dưới** footer (`orientation="bottom"`, `border-t`, `grid-cols-1`, chiều cao ước lượng động qua `estimateBottomExpandedHeight` để `alignHorizontal` đẩy node dưới trong cùng cột mà không phình chiều rộng cột); ở bố cục **Dọc** (`direction === "vertical"`), thẻ bung ngang sang phải (`w-[660px]`/`w-[640px]`, `orientation="side"`, `border-l`, `grid-cols-2`). Mọi text dài có `truncate` bọc `V2TraceTooltip` (`AppTooltip` `z-[800]`), không dùng `title=` HTML thô.
- **Elevation & Trạng thái Hover/Selected (`getTraceNodeCardClassName`, `V2TraceViewContent`)**: Nền canvas dùng `bg-background` với dot grid dịu để tách lớp khỏi thẻ `bg-surface` (Dark mode nâng mặt thẻ với `inset` highlight + drop shadow đa tầng). Giữ duy nhất 1 viền mảnh (không dùng `ring-1`/`ring-2`/`ring-offset-2`). Hover nhấc `-translate-y-1`, bật box-shadow nổi 2 lớp; node `selected` (`data-selected="true"`) nhấc `-translate-y-0.5`, tăng độ dày thanh dải màu mép trái (`w-[3px]` → `w-[5px]`), tint nền 6% `--primary` và box-shadow 2 tầng có hào quang `--primary`. Node `isCurrent` (`ĐANG XEM`) nhận diện bằng badge và tint nền 4%.
- **Toàn màn hình & Mở thẳng Detail Drawer (KINDU-3701)**: Chế độ `isFullscreen` dùng `V2Modal` non-modal (`modal={false}`, `disableInteractOutsideClose`) với `fullscreenZIndex` theo tầng ngữ cảnh (`65` trong V2 `V2TraceabilityDrawer`, `605` khi `aboveV1Drawer`, `420` trong V1 `DrawerDocumentTraceability`, `55` inline) để khi bấm mở chứng từ (`onOpenDocument`/`onEditManualSettlement`) từ chế độ toàn màn hình, `SourceDocumentViewer` (`zIndex = 70`), `GarageCaseDocumentSummary` (`z-[75]`) hoặc V1 `DrawerModal` (`450`) nổi lên trên mà **không thoát/thu nhỏ** chế độ toàn màn hình phía sau; phím `Esc` ưu tiên đóng drawer/summary trên cùng trước khi thoát fullscreen. Tại V2 Garage, `GarageCaseDocumentOverlay` mở thẳng `SourceDocumentViewer` (`InvoiceDetailDrawerById`, `CashTransactionDetailDrawer`, `BankTransactionDetailDrawer`) bỏ qua Modal tóm tắt `GarageCaseDocumentSummary`, chỉ fallback hộp tóm tắt khi không có chứng từ gốc.
- **Khóa Edit Mode cho thao tác chỉnh sửa liên kết**: `GarageCaseLinkedDocsPanel` nhận prop `editing` từ `GarageCaseDetailDrawer` (`edit.editing`); nút `Ghép nối chứng từ`, nút gỡ liên kết (`Trash2`) và sửa tay dòng tiền (`Edit3`) chỉ hiện khi đang bật Edit Mode và có quyền `edit`; chế độ View chỉ cho sao chép mã và mở chứng từ gốc.
- **Số phiếu dòng tiền ngoài ERP**: `DocumentTraceabilityService` (API) và `buildGarageCaseTraceabilityGraph` (FE overlay) ưu tiên đọc `receipt_number` trên `kgara_case_settlements` và `voucher_code` qua `cashflow_voucher_id` (`cashflow_vouchers_garage` / `kgara_cashflow_vouchers`) thay vì gán cứng `NOTE-THU-NGOAI`; nếu trống thì hiển thị `"Chưa có số phiếu"` và ẩn nút Copy.
- **Điểm kết nối, Bọc Group Con & Shared-Bus Edge Routing**: Node đầu (`start`) khóa cạnh ngược chiều luồng (`"horizontal"` LR chỉ mở `top`/`right`/`bottom`; `"vertical"` TB chỉ mở `left`/`right`/`bottom`) qua `allowedSourceSides(role, direction)`. Khoảng cách cột `HORIZONTAL.columnGap = 220` (`VERTICAL.rowGap = 150`); `pickEdgeHandles` ưu tiên mạnh (`flowBias = -280` khi `minHits === 0`, `crossRowForward = -140` khi lệch hàng có vật cản trung gian) cho hướng tiến `right -> left` / `bottom -> top`. Khi cạnh đi từ node ngoài vào node sâu bên trong subgroup `nestLevel >= 1`, `traceability.layout.ts` chèn `subgroupObstacles` (`branch-group-*-guard`) và `preferredTargetSides` (`top`/`bottom` ở chiều ngang, `left`/`right` ở chiều dọc khi có node nằm trên) để edge bọc hẳn bên ngoài khung subgroup và chỉ rẽ vào sát node đích. `computeEdgeGeometry` hỗ trợ cả `busX`/`targetBusX` (ngang) và `busY`/`targetBusY` + trục hành lang X (`gapBandsX`) cho bố cục dọc; gom `edgeTypeKey` theo cổng đích (cùng loại `laneOffset = 0`, khác loại tách làn ±14px); `shiftLabelAwayFromCards` né nhãn theo cả X và Y.
- **Toolbar Canvas & Zoom (`V2TraceCanvasControls`)**: Thanh điều khiển góc dưới trái thay thế `<Controls>` mặc định của React Flow bằng V2 Atoms (`V2Button`, `V2Icon`, `V2Divider`) đồng bộ với `V2TraceCanvasLegend` trên mọi theme, dùng `V2TraceTooltip` (`AppTooltip`, `side="right"`, `z-[800]`), icon chuyển hướng bố cục dùng `Network` (`-rotate-90` khi ở chế độ dọc), và mở rộng giới hạn thu phóng `CANVAS_MIN_ZOOM = 0.1`, `CANVAS_MAX_ZOOM = 1.5`.
- **Nhóm nhánh phân cấp & lồng nhau (`V2TraceBranchGroup`, `traceability.groups.ts`, `alignVertical`)**: `buildBranchGroups` gom theo 2 chiều cạnh kèm `nestLevel` (0, 1, 2+); nhóm gốc mở, nhóm con mặc định thu gọn. Mọi node có nhánh hiện nút toggle liên kết (`+N liên kết` / `N liên kết`) ở footer. Khung group phân biệt từng cấp (`nestLevel 0`: dashed; `nestLevel 1`: solid + `Nhánh con`, `MIN_NESTED_GROUP_WIDTH = 440` tránh rớt dòng badge `N chứng từ`; `nestLevel 2+`: dotted + `Cấp N`). `alignVertical` căn theo tâm ngang (`x + width/2`), hỗ trợ multi-node backward pass và giữ hành lang nhóm con (`subgroupCorridorGap = 40`).
- **Theme & Token**: Dùng `color-mix(in srgb, ...)` thay cho modifier `/opacity` trên biến CSS trong Tailwind 3.4, giữ viền node/group dịu trên `modern-dark`/`classic-dark` và `classic-light`.

## Hoa hồng KGara và phải trả (V1, cập nhật 2026-11-30)

- `chiPhi` API trả về **đã gồm HH chung** (`TienFeedback`); công nợ phải trả **tạm không gồm** khoản đó (chờ kế toán). Mọi chỗ web tự tính phải trả dùng `utils/garageCasePayable.ts` (`getCasePayableAmount`, `getCaseRemainingPayable`), không lấy `chiPhi - tienDaChi`.
- Tổng cuối bảng cột "Tổng phải trả" lấy `totals.grandTotalPayable`, `totals.cumulativePayable`.
- "Đã chi" web tự tính từ cấn trừ phải cộng `payments.commissionPaid`, trừ `payments.supplierExcess` (`readPayableAdjustment`, `applyPaidAdjustment`); tóm tắt tài chính trả `payableCost`.
- Phải thu giữ số KH/BH của KGara; HH chung hiện thành "chưa phân bên" (`phaiThuChuaPhanBen`), không cộng vào KH hay BH.
- `chiVuotNcc` hiện bằng `SupplierExcessNote`. Dòng giải thích trong cây tài chính đặt `isNote` (không gỡ được).
- Cột xuất Excel lưu ở `garage_cases_export_columns_v3` (tự chèn 4 cột hoa hồng cho lựa chọn cũ).
- Phiếu thu chi: danh mục `utils/garageCashflowCatalog.ts` (đối ứng API). `6.1`, `6.2`, `6.3`, `12` bắt buộc gắn phiếu dịch vụ (`requiresLinkedCase`, vi phạm `caseLinked`). Thêm nội dung chi phải sửa cả `PaymentContentCombobox`, `GarageCashflowTable.options.ts`, màu ở `GarageCashflowTable.paymentCells.tsx`, locale VI/EN.
- Drawer phiếu chi cảnh báo chi vượt hoa hồng còn lại (không chặn lưu): `useCommissionVoucherWarning` đọc `commissionStatus` của financial-summary; sửa phiếu đã chi thì trừ số của chính phiếu khỏi `paid`.

## Khách garage trên phiếu dịch vụ V2 (2026-12-05)

- Đầu phiếu có ô SĐT khách (`GarageCaseEntryPhoneInput`, dùng `CustomerPhoneInput` của core `garage-customers`): chọn hoặc tra ra khách thì điền mã, tên và `customerId`. Phiếu đồng bộ KGara không bắt buộc SĐT.
- Tạo phiếu mới: `?open=new` (`GarageCaseCreateDrawer` + `useGarageCaseCreate`); thêm `fromReception=<id>` để điền sẵn và gắn phiếu tiếp nhận.
- Ô tìm hàng ở dòng phiếu dùng `GarageItemSearchField`.

## Link drawer theo số phiếu
- `?open=<số phiếu>` (`useGarageCaseOpenRecord` + `shared/hooks/useV2RecordRef`). Nơi mở vẫn truyền id; link id cũ tự đổi sang số; `open=new` vẫn là form tạo.

## Số liệu tab chip (`/stats`)

- Chip đọc `GET cases-dashboard-garage/stats` theo khung chung `V2StatsResponse` (`total`, `groups`, `metrics`; `@/v2/shared/types`). Trang tổng quan giữ endpoint riêng (`overview`).
- Thêm số mới cho chip: bổ sung vào `stats` ở API, không gọi endpoint danh sách hay tổng quan chỉ để lấy số.
- Nút Làm mới phải tải lại cả `stats`: truyền `onRefresh` cho `V2ModulePage` kèm `useV2InvalidateQueries(<khóa stats>)`.

## Phân loại ERP khi tạo phiếu và đổi trạng thái ở drawer chi tiết (2026-12-10, KINDU-3991)

- Drawer tạo phiếu: ô "Phân loại phiếu (ERP)" (`GarageCaseCategoryField` của core, dùng chung với `GarageCaseConfigForm`) đặt ở đầu cột Thông tin báo giá qua slot `quoteExtra` của `GarageCaseEntryView`. Tạo xong thì `useGarageCaseCreate` gọi `PATCH :id/config { categoryId }` (endpoint này tính lại `classification` và luật OJ; `POST`/`PATCH :id` chỉ lưu thô `categoryId`). Lỗi bước này chỉ báo toast `entryFailedConfig`, vẫn mở phiếu.
- Sửa phiếu: phân loại ở section Thuộc tính mặc định (cạnh hàng dưới bảng hạng mục).
- Drawer chi tiết: `GarageCaseStatusSelect` thay badge cạnh mã phiếu khi có `statusChange` (hook `useGarageCaseStatusChange`, quyền `garage:update`, ẩn khi đang sửa). Lựa chọn theo `allowedStatuses` (xe NATIVE theo bảng chuyển của API, xe KGara tự do). Chọn Hủy thì `V2ConfirmModal`. Gọi `PATCH :id/status`, xong tải lại danh sách, drawer, dashboard, tiến độ và xưởng.
- E2E: `bun run e2e:garage-cases-v2-status` (chỉ đọc).

## So sánh phiếu dịch vụ 3 cột ở `/garage-cases-v2?tab=cases` (2026-12-11, KINDU-4214 & KINDU-4241)

- **Bulk action & Context menu (`garageCasesTab.actions.tsx`, `GarageCasesTable.row-actions.tsx`, `useGarageCasesListTab.ts`, `V2TableSelectionChip.tsx`)**: Dùng `toolbar.bulkActions` trên `V2TableSelectionChip` của `V2StandardTable` với mục "So sánh phiếu" (tắt `AppTooltip` bọc trigger dropdown). Khi đang chọn $\ge 2$ dòng, context menu chuột phải (`buildGarageCaseRowActions` với `bulkCompare`) cũng hiện nhóm **Thao tác hàng loạt → "So sánh N phiếu đã chọn"**. Chỉ bật khi chọn **2 hoặc 3 phiếu**; khi chọn `< 2` hoặc `> 3` phiếu thì disable kèm `disabledReason`.
- **Core UI ma trận 4 cột (`src/v2/core/cases-garage/components/garage-case-compare/`)**: `GarageCaseCompareView` ghép `GarageCaseCompareHeader` + `GarageCaseCompareMatrix` + `garageCaseCompare.config.ts` + `GarageCaseCompareLines` thành lưới 4 cột (`grid-cols-[190px_repeat(3,minmax(0,1fr))]`): cột 1 là **Chỉ tiêu** (sticky left, chia 4 nhóm: Xe & Khách hàng, Mốc thời gian, Tài chính & Công nợ, Hạng mục), 3 cột còn lại là 3 phiếu gióng thẳng hàng ngang (khi chọn 2 phiếu, cột thứ 3 hiện slot trống). Dùng 100% V2 Atoms, kèm `GarageCaseCompareView.stories.tsx`.
- **Drawer, Fullscreen, Mini View & Stacking (`src/v2/modules/cases-garage/`, `V2StandardDrawer`)**: `GarageCaseCompareDrawer` (`V2StandardDrawer` `XL`, `ONE_COLUMN`, `enableFullscreen`, `enableMiniView`, kèm `GarageCaseCompareDrawer.stories.tsx`) dùng `useCasesCompareQuery` (`useQueries` gọi `casesApi.detail(id)`, dùng chung cache `casesKeys.detailResource(id, "record")`), gắn vào `overlays` của `GarageCasesPage.tsx`. Hỗ trợ `miniView` (`docType: "generic"`, `snapshot`, `renderPopover` xem nhanh ma trận, `onOpenFull` gọi `openCompare` mở lại drawer). `V2StandardDrawer.hook.ts` tôn trọng explicit `enableFullscreen` cho drawer 1 cột; `v2DrawerStack.ts` tự nâng `zIndex` (`> 660`) khi mở chồng `GarageCaseDetailDrawer` lên trên `GarageCaseCompareDrawer` đang mở (kể cả khi đang fullscreen).
