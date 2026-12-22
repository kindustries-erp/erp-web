# Bảng phiếu garage: tách cột xe, tách khách hàng, thêm view "Hiệu quả kinh doanh"

Track: T1, sửa module V2 `cases-garage` (chỉ `erp-web`, branch `erp-master`). API không đổi: các khóa `vehicleBrandName`, `vehicleModelName`, `voucherCustomerName`, `customer` đã có trong `CASE_COLUMNS`.
Nối tiếp KINDU-5774 (chưa commit, cùng cây làm việc). Plane: Story mới trong module `garage-kgara-sync`, `relates_to` KINDU-5774.
RequestFeedback: true

## Context

Sau KINDU-5774, anh muốn bảng phiếu gần KGara hơn:
1. Ô "Biển số xe" đang kèm số khung, cột "Loại xe" gộp hãng và dòng xe. Cần tách thành Biển số | Hãng xe | Dòng xe.
2. Ô "Khách hàng" đang hiện tên, tên trên phiếu, mã và badge tài khoản. Cần chỉ hiện tên, thêm cột riêng "Tên in trên phiếu"; lọc khách vẫn tìm được theo tên hoặc mã.
3. Doanh thu, Chi phí, Lợi nhuận, Biên LN chuyển khỏi "Đối soát" sang view mới "Hiệu quả kinh doanh".

Anh đã chốt: Tổng quan dùng Biển số | Hãng xe | Dòng xe (số khung ẩn, bỏ cột gộp "Loại xe"); "Tên in trên phiếu" hiện ngay sau Khách hàng; view mới gồm cột nhận diện + Tổng phải thu + 4 cột lãi.

## 💡 Giải thích dễ hiểu

```
Tổng quan:
Trạng thái | Số chứng từ | Ngày tiếp nhận | Biển số | Hãng xe | Dòng xe | Ngày kết thúc | Khách hàng | Tên in trên phiếu | Phân loại
| Tiền phụ tùng | Tiền dịch vụ | Chiết khấu | Tiền chưa thuế | Tiền thuế GTGT | Tổng phải thu | Cảnh báo

Hiệu quả kinh doanh (mới):
Trạng thái | Số chứng từ | Ngày tiếp nhận | Biển số | Hãng xe | Dòng xe | Ngày kết thúc | Khách hàng | Phân loại
| Tổng phải thu | Doanh thu | Chi phí | Lợi nhuận | Biên LN | Cảnh báo

Chọn view: [Tổng quan] [Đối soát] [Hiệu quả kinh doanh] [Tất cả cột]
```

Ô Biển số chỉ còn biển số, nhưng lọc biển số vẫn tìm theo cả số khung (SQL API đã gộp sẵn). Ô Khách hàng chỉ còn tên; danh sách lọc vẫn hiện "Tên (Mã)" và ô tìm khớp cả tên lẫn mã.

## Task Breakdown (Phase 3: UI, `erp-web`)

Thư mục gốc: `src/v2/core/cases-garage/components/garage-cases-table/`.

- [ ] **3.1.1 Tách cột xe** (P0)
  - `garage-case-license-plate-cell/GarageCaseLicensePlateCell.tsx`: bỏ dòng số khung (props bỏ `chassisNumber`), sửa story.
  - `GarageCasesTable.info-columns.tsx`: bỏ cột `VEHICLE_INFO`. Hãng xe, Dòng xe dùng lại cột có sẵn ở `GarageCasesTable.vehicle-columns.tsx` (`VEHICLE_BRAND`, `VEHICLE_MODEL`, nhãn `v2.garageCases.vehicle.hangXe/dongXe`).
  - `GarageCaseColumns.type.ts`: xóa `VEHICLE_INFO`. Locale `columns.vehicleInfo` giữ lại (không dùng nữa thì xóa nếu không còn tham chiếu).
  - Test: `GarageCasesTable.columns.test.tsx`, test của license plate cell (nếu có).
- [ ] **3.1.2 Tách khách hàng** (P0)
  - `garage-case-customer-cell/GarageCaseCustomerCell.tsx`: chỉ hiện tên kèm nút sao chép; bỏ tên trên phiếu, mã và badge tài khoản. Sửa story/test.
  - Cột mới `VOUCHER_CUSTOMER = "voucherCustomerName"` ("Tên in trên phiếu" / "Name on voucher") trong `GarageCasesTable.info-columns.tsx`, `headerFilter` có ô trống, rộng ~200, cell chữ thường cắt dòng, mobile ẩn.
  - Cột `customer` giữ khóa và bộ lọc cũ (SQL API `tên (mã)` nên tìm được theo tên hoặc mã); dòng "Tổng cộng:" vẫn nằm ở cột này.
  - Locale `garageCases.locale.ts` VI/EN.
- [ ] **3.1.3 View "Hiệu quả kinh doanh"** (P0)
  - `garageCaseViews.config.ts`: thêm `GarageCaseViewKey.BUSINESS = "business"`, đặt giữa Đối soát và Tất cả cột. Danh sách hiện theo thứ tự như sơ đồ trên (giống cách `OVERVIEW_VISIBLE`), mọi cột khác ẩn.
  - Tổng quan: thay `LICENSE_PLATE, VEHICLE_INFO` bằng `LICENSE_PLATE, VEHICLE_BRAND, VEHICLE_MODEL`; thêm `VOUCHER_CUSTOMER` sau `CUSTOMER`.
  - Đối soát: ẩn thêm `REVENUE, COST, PROFIT` (Biên LN đã ẩn), ẩn `VOUCHER_CUSTOMER`; hiện Hãng xe, Dòng xe thay cho cột gộp vừa bỏ.
  - Tất cả cột: thêm `VOUCHER_CUSTOMER`, bỏ `VEHICLE_INFO`.
  - `useGarageCaseTableViews.ts`: nhãn `v2.garageCases.views.business` ("Hiệu quả kinh doanh" / "Business performance"); `GARAGE_CASE_COLUMNS_SCHEMA_KEY` đổi sang `VOUCHER_CUSTOMER` để cấu hình cột đã lưu theo bố cục hôm nay cũng reset một lần (giữ độ rộng, view tùy chỉnh giữ nguyên).
  - Test `garageCaseViews.test.tsx`: thứ tự Tổng quan, view mới, Đối soát không còn Doanh thu/Chi phí/Lợi nhuận, danh sách nhãn 4 view, reset theo khóa mới.
  - Verify 3.1.x: `bunx vitest run src/v2/core/cases-garage src/v2/modules/cases-garage/pages`, `bun run type:check`.

## Phase 4: QC

- [ ] **4.1.1 E2E** `e2e/garage-cases-oj-tab.e2e.mjs`: sửa `OVERVIEW_HEADERS` theo bố cục mới; kiểm ô Biển số không có số khung và ô Khách hàng không có mã; chọn view "Hiệu quả kinh doanh" rồi kiểm thứ tự cột; chọn "Đối soát" và kiểm không có Doanh thu/Chi phí/Lợi nhuận. Chụp ảnh từng view. Khởi động lại API 10002 và web 5172 trước khi chạy (đang tắt).
- [ ] **4.1.2 Knowledge-sync**: skill `garage-cases` và `erp-e2e-playwright` (web), thêm mục vào note AFFiNE "[ERP] Garage KGara".
- [ ] **4.1.3 Cổng cuối**: eslint, prettier, `type:check`, vitest phạm vi cases-garage; kiểm kích thước file. Commit/push chờ anh (sẽ đi chung với phần KINDU-5774 chưa commit).

## AC → Task → Verify

| AC | Nội dung | Task | Verify |
|---|---|---|---|
| AC-1 | Tổng quan có Biển số, Hãng xe, Dòng xe riêng; ô biển số không kèm số khung | 3.1.1, 3.1.3 | vitest, E2E |
| AC-2 | Ô Khách hàng chỉ hiện tên; cột Tên in trên phiếu ngay sau; lọc khách tìm theo tên hoặc mã | 3.1.2 | vitest, E2E |
| AC-3 | Có view Hiệu quả kinh doanh đúng thứ tự; Đối soát không còn Doanh thu, Chi phí, Lợi nhuận, Biên LN | 3.1.3 | vitest, E2E |
| AC-4 | Cấu hình cột đã lưu reset một lần sang bố cục mới, view tùy chỉnh giữ nguyên | 3.1.3 | vitest |

## Rủi ro

- View tùy chỉnh anh đã tạo có cột "Loại xe" sẽ mất cột đó (khóa không còn); cần tự bật Hãng xe, Dòng xe.
- Bỏ mã và badge tài khoản khỏi ô Khách hàng: muốn xem mã thì dùng bộ lọc hoặc mở phiếu.
- Rollback: revert commit `erp-web`. Không có migration, không đổi API.
