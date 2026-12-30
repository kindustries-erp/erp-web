# Bảng kê HHDV mua vào, bán ra trên `/invoices-finance` (erp-api + erp-web)

Track: V2 (module V2 có sẵn) · Structure: `/erp-api-structure` + `/erp-ui-structure` + `/standardize-table` · Branch: `erp-master`
DB: không đổi schema, không migration
Demo: chưa có trang HTML vì plan mode chặn ghi file; bố cục xem hình chữ bên dưới. Anh muốn xem trang trước thì từ chối plan và báo em dựng.
Trang E2E: `e2e/.artifacts/invoice-lines-guide/index.html` (trang mới)
Plane: KINDU-6770

## Context

V1 (`/erp-invoices`) có hai tab "Bảng kê HHDV mua vào" và "Bảng kê HHDV bán ra": mọi dòng hàng của mọi hóa đơn, lọc, sắp xếp và xuất Excel được. V2 chỉ có bảng kê này trong drawer, giới hạn theo một đối tác. Người dùng muốn tra một mặt hàng trên toàn bộ hóa đơn phải quay lại V1.

Phần lớn đã có sẵn:
- API `/api/v2/invoices/lines`, `/lines/items`, `/lines/export` chạy được khi không gửi MST đối tác. Đo trên `erp_demo`: mua vào 7.298 dòng khoảng 0,15 giây, bán ra 19.874 dòng khoảng 0,7 giây.
- Web có sẵn cột, query, ghi chú và nút xuất Excel của drawer.

Phần thiếu: dòng trả về chưa có đối tác, MST, trạng thái hóa đơn (có số, chưa lọc được) và chi nhánh; trang chưa có chỗ xem.

## Tiền lệ trên Plane

KINDU-5317 (Done, bảng kê trong drawer), KINDU-5351 (Done, theo mặt hàng và xuất Excel). Quyết định: tạo Story mới, ghi liên kết tới hai Story này.

## Anh đã chọn

- Nút chuyển đặt trong tab Hóa đơn mua vào, Hóa đơn bán ra; giữ 4 tab.
- Có cả hai cách xem, theo dòng và theo mặt hàng.

Em gộp thành **một nút ba nấc** để từ danh sách hóa đơn tới cách xem nào cũng chỉ bấm một lần.

## Sau khi làm

```
[Tổng quan] [Hóa đơn mua vào] [Hóa đơn bán ra] [Hóa đơn nháp]

( Theo hóa đơn | Theo dòng hàng | Theo mặt hàng )              [Xuất Excel]
Đã loại 707 dòng của 43 hóa đơn bị thay thế, hủy khỏi tổng
[Bộ lọc: Tất cả ▾]  [Tìm số HĐ, đối tác, mã hàng, diễn giải…]  [Lọc] [⟳]
┌───┬────────┬──────────┬───────────┬──────┬────────┬──────────┬────┬───┬─────
│STT│Ngày HĐ │Số/Ký hiệu│Đối tác    │MST   │Mã hàng │Diễn giải │ĐVT │SL │ …
├───┼────────┼──────────┼───────────┼──────┼────────┼──────────┼────┼───┼─────
│Tổng (mọi dòng khớp bộ lọc, tính ở server)                       │ … │ …
```

Ví dụ: muốn biết tháng 12 đã mua bao nhiêu "Lọc dầu". Vào Hóa đơn mua vào, bấm Theo mặt hàng, lọc ngày 01/12 đến 31/12, gõ "lọc dầu": thấy tổng số lượng, đơn giá bình quân, thành tiền. Muốn xem từng hóa đơn thì bấm Theo dòng hàng, bấm số hóa đơn để mở drawer.

## Tiêu chí chấp nhận

| AC | Nội dung | Task |
| :-- | :-- | :-- |
| AC-1 | Tab mua vào, bán ra có nút ba nấc; URL `tab=in-lines`, `in-items`, `out-lines`, `out-items` mở thẳng đúng chỗ, chip tab chính vẫn sáng | 3.1.3, 3.2.1 |
| AC-2 | Theo dòng hàng đủ cột V1, thêm Đối tác, MST, Trạng thái HĐ, Chi nhánh; cột nào cũng lọc và sắp xếp ở server (chi nhánh chỉ lọc) | 2.1.1, 2.1.2, 3.1.2 |
| AC-3 | Bộ lọc nhanh Tất cả, Hàng hóa, Chiết khấu chạy đúng theo loại dòng | 2.1.1, 3.2.1 |
| AC-4 | Theo mặt hàng lọc được theo ngày hóa đơn, số cộng khớp bảng theo dòng cùng khoảng ngày | 2.1.3, 3.1.2 |
| AC-5 | Xuất Excel theo đúng bộ lọc đang xem, file có thêm đối tác, MST, trạng thái, chi nhánh | 2.2.1, 3.2.1 |
| AC-6 | Bảng kê trong drawer theo đối tác không đổi cột, số liệu, bộ lọc | 3.1.1, 3.1.2, 4.1.2 |

## Thiết kế

**API** (`erp-api/src/v2/modules/invoices-finance/`)
- `helpers/invoice-line-source.sql.ts`: thêm `partner`, `partner_tax_code`, `branch_ids` vào nguồn dòng. Tên đối tác theo đúng quy tắc KINDU-6703: bán ra lấy `COALESCE(NULLIF(TRIM(buyer_name), ''), buyer_personal_name)`.
- `helpers/invoice-line-columns.ts`: thêm khóa `partner`, `taxCode`, `taxInvoiceStatus`, `lineGroup` (`DISCOUNT` hoặc `GOODS`, tính từ `line_kind`). Ô tìm kiếm tìm thêm tên đối tác và MST.
- `services/invoice-lines-query.service.ts`: lọc chi nhánh bằng `takeInvoiceBranchFilter` + `applyBranchIdsFilter` có sẵn; áp cho danh sách, gợi ý cột và Excel. Phạm vi chi nhánh của người dùng (`scopeBranchId`) giữ nguyên.
- `services/invoice-line-items-query.service.ts`: lọc ngày áp **trước khi gom**. Cột `invoiceDate` của mặt hàng là ngày hóa đơn gần nhất.
- `export/`: thêm bốn cột vào sheet dòng hàng. Nâng giới hạn từ 20.000 lên 30.000 dòng. Đo thật: 30.000 dòng cần 895 MB, 50.000 dòng cần 1.498 MB trong khi heap API là 1 GB, nên không lên 50.000.
- DTO chỉ thêm trường, không đổi hay bỏ trường cũ.

**Web** (`erp-web/src/v2/`)
- `core/invoices/components/organisms/invoice-partner-lines/`: hai hàm dựng cột nhận thêm tùy chọn để bật cột Đối tác, MST, Trạng thái, Chi nhánh, Ngày gần nhất. Không truyền thì drawer giữ nguyên. Dùng lại `InvoiceCopyCell`, `getTaxStatusOptions`, `resolveInvoiceBranchLabels`.
- `modules/invoices-finance/api/`: `InvoicePartnerScope.taxCode` thành tùy chọn. Không có MST nghĩa là mọi đối tác; chuỗi rỗng vẫn không gọi API như hiện nay.
- File mới `modules/invoices-finance/pages/InvoiceShapePage.lines.tabs.tsx`: dựng bốn tab `list` có `groupWith: "in" | "out"`, theo mẫu Garage | OJ. Không viết vào `InvoiceShapePage.tabs.tsx` vì file đó đã 200 dòng.
- Component mới `components/organisms/invoice-view-switch/`: nút ba nấc (`V2TabBar` biến thể `SUB` + `useV2PageTabs`, theo `GarageCaseSourceSwitch`) và nút Xuất Excel (`useInvoiceLinesExport` có sẵn).
- `V2ModuleListTab` lấy `note` đè lên `toolbarExtra`, nên nút chuyển phải nằm chung trong `note` với ghi chú loại trừ. Không sửa khung dùng chung.
- `useInvoiceHeaderOverlays.ts`: `directionOfTab` nhận cả các tab mới, nếu không thì Đồng bộ và Xuất file mở nhầm chiều mua vào.
- i18n đủ VI và EN.

## Cần anh lưu ý khi duyệt

- **Tổng có thể khác V1**: V2 không cộng hóa đơn bị thay thế hoặc hủy (bán ra đang có 707 dòng, khoảng 720 triệu). Trên bảng có ghi chú số đã loại.
- **"Chiết khấu" lọc được thật**: trong dữ liệu hiện tại mọi dòng đều lưu loại `NORMAL`, nên nút Chiết khấu của V1 không ra dòng nào. V2 nhận theo loại dòng đã xác định.
- **Mặc định mở toàn bộ thời gian** như V1, hóa đơn mới nhất trước.
- **Excel ở Theo mặt hàng** chỉ theo khoảng ngày và chiều hóa đơn, không theo tìm kiếm hay bộ lọc cột của bảng mặt hàng. File luôn có cả hai sheet.

## Ngoài phạm vi

Trang V1, tab Tổng quan, drawer Xuất Excel ở đầu trang, gom theo đối tác, sửa dữ liệu dòng hàng, sync xuống greenway và klotus.

## Task Breakdown

Ngày: 2026-12-30 → 2027-01-02. Runner: Main Agent.

**2.1 API danh sách** (`erp-api`, gốc `src/v2/modules/invoices-finance/`)
- [x] **2.1.1** Nguồn dòng, danh sách cột, mapper, DTO: đối tác, MST, trạng thái, loại dòng. Verify: `bunx jest invoice-line-source invoice-line.mapper`
- [x] **2.1.2** Lọc chi nhánh cho danh sách và gợi ý cột. Verify: `bunx jest invoice-lines-query.service`
- [x] **2.1.3** Theo mặt hàng: lọc ngày trước khi gom, trả ngày gần nhất. Verify: `bunx jest invoice-line-items-query.service`

**2.2 API Excel**
- [x] **2.2.1** Thêm bốn cột, nâng giới hạn sau khi đo. Verify: `bunx jest invoice-lines-workbook invoice-lines-export`

**3.1 Web: dữ liệu và cột** (`erp-web`, gốc `src/v2/`)
- [x] **3.1.1** API client, query, adapter nhận phạm vi không có MST. Verify: `bunx vitest --run src/v2/modules/invoices-finance/api`
- [x] **3.1.2** Cột tùy chọn ở core, i18n VI/EN; test drawer giữ nguyên cột. Verify: `bunx vitest --run src/v2/core/invoices/components/organisms/invoice-partner-lines`
- [x] **3.1.3** Nút ba nấc kèm test và story. Verify: `bunx vitest --run src/v2/modules/invoices-finance/components`

**3.2 Web: trang**
- [x] **3.2.1** Bốn tab gộp, bộ lọc nhanh, Xuất Excel, mở drawer từ dòng, nối vào `InvoiceShapePage`. Verify: `bunx vitest --run src/v2/modules/invoices-finance/pages`
- [x] **3.2.2** `useInvoiceHeaderOverlays` hiểu tab mới. Verify: test cùng file

**4.1 QC**
- [x] **4.1.1** E2E mới `e2e/invoice-lines-v2.e2e.mjs` (chỉ đọc) và trang hướng dẫn, theo `e2e-flow-page`.
- [x] **4.1.2** Chạy E2E mới, chạy lại `e2e:invoice-partner-lines`, `e2e:invoices-finance-table`, `e2e:invoice-drawer`; nhìn từng ảnh.
- [x] **4.1.3** Cập nhật skill `erp-invoice` ở cả hai repo và `erp-e2e-playwright`, chạy `/sync-agents`, `/erp-local-changes-audit`. AFFiNE không có note cho module này, sẽ ghi trong báo cáo.

Không commit hay push khi anh chưa yêu cầu. Khi push thì `erp-api` trước, `erp-web` sau.

## Kiểm chứng cuối

1. `bun run type:check` và eslint ở hai repo, cùng các lệnh test ở trên, chạy song song theo nhóm.
2. `SELECT current_database();` phải là `erp_demo`. API 10002 phải chạy code mới; nếu tiến trình của anh không tự nạp lại thì em hỏi trước khi khởi động lại, và không mở `start:dev` thứ hai vì dùng chung `dist/`.
3. Đối chiếu số bằng SQL chỉ đọc: số dòng và thành tiền từng chiều khớp API; tổng theo mặt hàng bằng tổng theo dòng trong cùng khoảng ngày; tài khoản giới hạn chi nhánh chỉ thấy dòng của chi nhánh mình.
4. Đo lại tốc độ: bán ra không lọc vẫn dưới 1 giây.
5. Trình duyệt ở 1440×900, 1920×1080 và 390px, nền sáng và tối: chuyển ba nấc, tải lại trang giữ nguyên bộ lọc, mở drawer từ dòng, Xuất Excel tải được file và mở ra đúng cột.

Consistency Check: đạt, trừ trang demo HTML (lý do ở đầu plan).

## Session Checkpoint

- Active Task: None · Xong toàn bộ task, chưa commit · Tiếp theo: chờ người dùng yêu cầu commit (erp-api trước, erp-web sau)
