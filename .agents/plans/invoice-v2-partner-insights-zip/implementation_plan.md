# Hóa đơn V2: hoàn thiện bảng kê HHDV, phân tích công nợ theo đối tác, xuất ZIP

Track: T2 (module V2 có sẵn). Repo: `erp/erp-api`, `erp/erp-web`, nhánh `erp-master`.
Structure: UI ở `src/v2/core/invoices`, module `invoices-finance` cấp dữ liệu và ghép. Không thêm module, không import V1.
Consistency Check: đạt. Không có migration.
Plane: sau `OK` tạo Story và Task trên KINDU (Module `invoices-finance`, Cycle hiện tại) trước khi sửa file.
Bản chốt lưu tại: `erp-web/.agents/plans/invoice-v2-partner-insights-zip/implementation_plan.md`.

## Context

Drawer hóa đơn V2 đã có bảng kê HHDV theo đối tác (KINDU-5317, đã push) nhưng chưa có phần tổng hợp theo mặt hàng và xuất Excel như V1. V2 cũng chưa có phần phân tích công nợ theo đối tác. Nút xuất ZIP trên V2 vẫn gọi route V1. Đợt này làm nốt ba phần đó.

### Số liệu khảo sát (`erp_demo`, chỉ đọc)

| Phát hiện | Quyết định |
| :-- | :-- |
| Đối tác lớn nhất có 6.027 dòng hàng, gom còn 2.856 mặt hàng | Gom nhóm và phân trang ở server. Excel giới hạn 20.000 dòng mỗi sheet |
| 1.382/1.971 lần cấn trừ có tháng thu chi khác tháng hóa đơn. V1 xếp tiền thu vào tháng của hóa đơn | "Đã thu trong tháng" tính theo ngày dòng tiền |
| 30 HĐ điều chỉnh bán ra chưa ghép với HĐ gốc, còn âm tổng cộng 8.232.060đ. Mua vào có 37 HĐ | Không trộn số âm vào nhóm tuổi nợ, hiện riêng "Giảm trừ chưa ghép" |
| 2 HĐ đã bị thay thế vẫn đang gắn 5.557.055đ tiền thu | Loại HĐ khỏi công nợ, có ghi chú số tiền này |
| V1 chỉ loại HĐ bị thay thế, không loại HĐ bị hủy | V2 loại cả hai, cùng quy tắc với bảng hóa đơn |
| Tháng nhiều nhất có 399 HĐ mỗi chiều. File có ghi dung lượng trung bình khoảng 300 KB | ZIP giới hạn 500 HĐ, gửi thẳng ra trình duyệt theo luồng |
| ZIP V1 theo kỳ lấy 500 HĐ đầu rồi bỏ phần còn lại, không báo. Route V1 không kiểm quyền hóa đơn | V2 báo lỗi khi vượt giới hạn và bắt buộc quyền INVOICES READ |
| Khoảng 4.786/4.937 file XML không còn trong kho của demo | ZIP trên demo sẽ có nhiều dòng trong `_FILE_LOI.txt` |

## 🔎 Tiền lệ trên Plane

- KINDU-5317: bảng kê HHDV, làm tiếp từ đây.
- KINDU-1112 và 1119: ZIP đính kèm của một hóa đơn. Đợt này là ZIP nhiều hóa đơn.
- KINDU-5132: giới hạn giải nén ZIP, áp dụng cùng mức.
- KINDU-2867: quy tắc nhóm tuổi nợ ở web, dùng lại.
- KINDU-4299: drawer xuất Excel V2, theo mẫu này.
- Tìm "phân tích công nợ": chưa có task nào.

## 📝 Spec

```
Chi tiết theo Khách hàng
[Hóa đơn cùng khách hàng] [Bảng kê HHDV] [Phân tích công nợ]

Bảng kê HHDV:        (Theo dòng | Theo mặt hàng)                    [Xuất Excel]
  Mã hàng | Tên hàng | ĐVT | Số lượng | Đơn giá BQ | Trước thuế | Thuế | Thành tiền | Số dòng

Phân tích công nợ:
  [Phải thu] [Đã thu] [Còn lại] [Tỷ lệ thu]
  ⚠ Ghi chú: giảm trừ chưa ghép, thu vượt, tiền gắn vào HĐ hết hiệu lực
  Tuổi nợ:            0–30 | 31–60 | 61–90 | trên 90 ngày
  Biến động theo tháng: (Biểu đồ | Bảng)   phát sinh, đã thu trong tháng, dư cuối tháng
  Tỷ lệ thu theo tháng hóa đơn
```

**Bảng kê HHDV**
- Nhóm mặt hàng = mã hàng + tên hàng + ĐVT, không phân biệt hoa thường và khoảng trắng đầu cuối, giống V1.
- Đơn giá bình quân = tổng (số lượng × đơn giá) ÷ tổng số lượng. Số lượng bằng 0 thì hiện "—".
- Bỏ HĐ bị thay thế và bị hủy; dòng chiết khấu tính số âm.
- Tìm kiếm, lọc, sắp xếp, phân trang và dòng tổng đều ở server.
- File Excel có hai sheet, "Tổng quan HHDV" và "Bảng kê HHDV". File lấy theo tìm kiếm và bộ lọc của chế độ "Theo dòng".

**Phân tích công nợ**
- HĐ mua vào đổi nhãn thành Phải trả, Đã trả, Tỷ lệ trả.
- Tuổi nợ tính từ ngày hóa đơn đến hôm nay, vì hóa đơn chưa có hạn thanh toán.
- Dư cuối tháng = lũy kế phát sinh − lũy kế tiền đã thu đến cuối tháng đó.
- Tỷ lệ thu theo tháng hóa đơn = phần đã thu của các HĐ xuất trong tháng ÷ giá trị các HĐ đó.

**Xuất ZIP**
- Giữ nguyên giao diện hiện tại và cách đặt tên của V1: thư mục `{MST} - {Tên đối tác}/`, file `{YYYYMMDD}_{Ký hiệu}_{Số HĐ}_{Số tiền}`.
- Trước khi tải, drawer hiện số HĐ và số HĐ có file. Vượt 500 HĐ thì khóa nút và nhắc chọn kỳ ngắn hơn.
- File thiếu hoặc lỗi được liệt kê trong `_FILE_LOI.txt`, không làm hỏng cả file ZIP.

**Tiêu chí nghiệm thu**

| AC | Nội dung | Task | Verification |
| :-- | :-- | :-- | :-- |
| AC-1 | Tổng của "Theo mặt hàng" bằng tổng của "Theo dòng" khi cùng phạm vi | 2.1.1, 3.1.1 | jest, đối chiếu SQL, E2E |
| AC-2 | Excel đúng số trên màn hình; quá giới hạn thì báo rõ | 2.1.2, 2.1.3, 3.1.2 | jest đọc lại file, E2E |
| AC-3 | Nhóm tuổi nợ + giảm trừ chưa ghép = Còn lại | 2.2.1 | jest, đối chiếu SQL |
| AC-4 | Phải thu − Đã thu + thu vượt = Còn lại | 2.2.1 | jest, đối chiếu SQL |
| AC-5 | ZIP V2 không gọi V1, có kiểm quyền, không cắt bớt âm thầm | 2.3.1 – 2.3.3, 3.3.1 | jest, E2E bắt request |
| AC-6 | Đối tác không có MST hiện thông báo; đủ VI/EN, desktop và mobile | 3.1.1, 3.2.1, 3.2.2 | vitest, E2E |

## ⚠️ User Review Required

1. **Số "Đã thu" theo tháng sẽ khác V1**, vì V2 tính theo ngày tiền về. Tổng cộng cũng có thể khác nhẹ do V2 loại cả HĐ bị hủy.
2. **Chỉ đọc dữ liệu.** Đợt này không ghép HĐ điều chỉnh với HĐ gốc và không sửa cấn trừ cũ. Các ghi chú trên màn hình chỉ ra chỗ cần kế toán xem lại.
3. **ZIP không chạy nền.** Engine job nền hiện giữ file trong RAM 24 giờ, không hợp với ZIP hàng trăm MB. Đóng drawer thì vẫn tải tiếp, nhưng tải lại trang thì phải bấm tải lại.
4. **Route ZIP của V1 giữ nguyên** vì màn V1 còn dùng.

## ❓ Open Questions

Không có câu nào chặn việc.

## Thiết kế

```mermaid
flowchart LR
  L[invoiceLineSourceSql] --> G[Gom theo mặt hàng] --> UI1[Bảng Theo mặt hàng]
  L --> X[Job xuất Excel 2 sheet]
  I[finance_invoices] --> A[Phân tích công nợ]
  N[finance_netoff_allocations + ngày dòng tiền] --> A
  J[finance_invoice_adjustments] --> A
  A --> UI2[Tab Phân tích công nợ]
  F[file_attachments + pdf/xml_file_key] --> Z[Luồng ZIP] --> UI3[Drawer xuất file]
```

**API mới** (module `src/v2/modules/invoices-finance`, quyền INVOICES READ):

| Route | Việc |
| :-- | :-- |
| `GET /api/v2/invoices/lines/items` và `/items/column-options` | Gom mặt hàng, phân trang, tổng |
| `POST /api/v2/invoices/lines/export`, `GET .../history`, `GET .../:jobId/download`, SSE `.../progress` | Job Excel |
| `GET /api/v2/invoices/partner-debt-analytics?direction&partner_tax_code` | Thẻ tổng, tuổi nợ, theo tháng, ghi chú |
| `POST /api/v2/invoices/files/zip/preview` và `POST /api/v2/invoices/files/zip` | Đếm trước, rồi gửi ZIP theo luồng |

Route cố định phải đăng ký trước `FinanceInvoiceController`, vì controller này có `:id`.

**Dùng lại ở API**
- `invoiceLineSourceSql`, `applyTableFilters`, `applyListSummaries` (theo mẫu `invoice-lines-query.service.ts`).
- `ExportJobRunner`, `sendReadyExportFile`, `exportProgressStream`. Mẫu là `cashflow-garage/services/debts-export-jobs.service.ts`: tái dùng file trong 10 phút, đặt `ttlMs` 1 giờ.
- `invoice-netoff.helper.ts` (`applyNetOffJoin`, `REMAINING_AMOUNT_SQL`) và `countedTaxStatusSql`, để số còn lại khớp bảng hóa đơn.
- Mốc tuổi nợ `DEFAULT_AGING_BUCKETS` ở `core/flows/debts`.
- `FileStorageGateway` và quy tắc chọn file của `FileAttachmentsModule`.

**ZIP**
- Dùng `archiver` (đã có trong `package.json`), không nén lại. Mỗi lúc tải tối đa 5 file từ kho.
- Kiểm tra giới hạn trước khi gửi byte đầu tiên, để lỗi vẫn trả về dạng JSON.
- Người dùng ngắt tải thì dừng đọc kho.
- Mỗi người chỉ chạy một lượt ZIP tại một thời điểm.
- PDF lấy từ file đính kèm, không có thì lấy `pdf_file_key`; bỏ file trùng khóa.
- XML lấy từ `xml_file_key`. Nếu là `.zip` của nhà cung cấp thì lấy file `.xml` bên trong, giới hạn 50 MB và 500 file.
- Tên thư mục và file phải loại ký tự đường dẫn.

**Dùng lại ở web**
- `V2TabBar`, `V2StandardTable`, `V2StatCard`, `V2BarChart`, `V2LineChart`, `DrawerSection`.
- `DebtAgingBuckets` của `core/debts`.
- `createExportJobApi`, `useExportJobProgress`, `saveBlob` của `core/export-jobs`.
- Thêm tab key `partnerDebt`, thuộc tab chính "Chi tiết theo đối tác". Key cũ giữ nguyên.

## Task Breakdown

**Phase 0: Chuẩn bị**
- [x] **0.1.1** Tạo Story và Task trên Plane, lưu bản chốt của plan.

**Phase 1: DB**: không thay đổi schema.

**Phase 2: API**
- [x] **2.1.1** `InvoiceLineItemsQueryService`, DTO, cột và hai route `items`.
  - DoD: AC-1 đúng trên đối tác 6.027 dòng; ghi lại thời gian truy vấn.
  - Verification: `bunx jest invoice-line-items`
- [x] **2.1.2** `invoice-lines-workbook.builder.ts`: hai sheet, tiêu đề, mô tả bộ lọc, dòng tổng.
  - DoD: ô bắt đầu bằng `=`, `+`, `-`, `@` ghi dạng chữ, không thành công thức.
  - Verification: `bunx jest invoice-lines-workbook`, đọc lại file bằng ExcelJS.
- [x] **2.1.3** `InvoiceLinesExportJobsService` và controller.
  - DoD: người khác không tải được file; quá 20.000 dòng báo lỗi.
  - Verification: `bunx jest invoice-lines-export`
- [x] **2.2.1** `InvoicePartnerDebtAnalyticsService`: SQL theo tháng, tuổi nợ, ghi chú.
  - DoD: AC-3 và AC-4 đúng; có ca HĐ điều chỉnh chưa ghép, đã ghép, thu vượt, bị thay thế, bị hủy, cấn trừ đã đảo.
  - Verification: `bunx jest invoice-partner-debt`
- [x] **2.2.2** Route và DTO trả về, kèm spec quyền và thiếu MST.
- [x] **2.3.1** Helper đặt tên, chọn file và lấy XML trong `.zip`.
  - Verification: `bunx jest invoice-zip`
- [x] **2.3.2** `InvoiceFilesZipService`: đếm trước, tạo luồng, báo cáo file lỗi, dừng khi người dùng ngắt.
  - DoD: không giữ toàn bộ ZIP trong RAM; file thiếu không làm hỏng ZIP.
- [x] **2.3.3** Controller ZIP, kèm spec quyền, vượt 500, không có file và chạy trùng.

**Phase 3: Web**
- [x] **3.1.1** Nút chuyển "Theo dòng / Theo mặt hàng", cột, API, query và locale.
- [x] **3.1.2** Nút Xuất Excel có tiến độ; mở lại drawer vẫn theo dõi được job đang chạy.
- [x] **3.2.1** Tab key `partnerDebt`, tab trong `InvoicePartnerPane`, panel và query.
- [x] **3.2.2** Component phân tích ở core: thẻ tổng, ghi chú, tuổi nợ, biểu đồ và bảng theo tháng.
- [x] **3.3.1** Chuyển `invoiceFileExportApi` sang V2; drawer hiện số đếm trước và khóa khi vượt giới hạn.
  - Verification chung Phase 3: `bunx vitest run src/v2/core/invoices src/v2/modules/invoices-finance`. File dưới 180 dòng; component có test và story; không dùng màu xanh dương.

**Phase 4: QC và knowledge**
- [x] **4.1.1** Đối chiếu SQL trên `erp_demo` cho AC-1, AC-3, AC-4 với 4 đối tác: 2 bán ra, 2 mua vào.
- [x] **4.1.2** E2E mới cho ba phần; chạy lại `invoice-partner-lines-v2`, `invoice-drawer-v2`, `invoices-v2-header-actions`.
- [x] **4.1.3** API `type:check`, jest liên quan; web `check:ci`, vitest, Storybook. Sau đó `/erp-local-changes-audit`.
- [x] **4.2.1** Cập nhật skill `erp-invoice` (web, API), note AFFiNE, chạy `/sync-agents`.

## Verification end-to-end

1. `SELECT current_database()` trả `erp_demo`. API chạy từ bản build riêng ở cổng 10992, web ở cổng 5992. Không đụng 10002 và 5172 của anh.
2. Mở HĐ của đối tác `0110269067-001`: chuyển giữa hai chế độ, dòng tổng bằng nhau. Xuất Excel, đọc lại file và so tổng.
3. Mở tab Phân tích công nợ: cộng bốn nhóm tuổi nợ và giảm trừ chưa ghép, ra đúng "Còn lại".
4. Xuất ZIP cho vài HĐ có file và một HĐ thiếu file: tên đúng mẫu, có `_FILE_LOI.txt`, không có request nào tới `/api/v1/erp-invoices/bulk-download`.
5. Chọn kỳ hơn 500 HĐ: nút tải bị khóa, có thông báo. Gọi thẳng API thì nhận lỗi 400.

## Rủi ro và rollback

- **Mất kết nối giữa lúc tải ZIP:** file tải về bị hỏng. Web báo lỗi và không lưu file dở.
- **Bộ nhớ trình duyệt:** 500 HĐ có cả PDF và XML có thể khoảng 300 MB. Bước đếm trước hiện dung lượng ước tính khi có dữ liệu.
- **Deploy lệch nhịp:** web mới gặp API cũ thì phần mới báo lỗi riêng. Nên đưa API lên trước.
- **Rollback:** revert commit từng repo. Không có dữ liệu phải hoàn lại.

## Ngoài phạm vi

- Ghép HĐ điều chỉnh với HĐ gốc, sửa 2 HĐ bị thay thế còn gắn tiền.
- Chuyển tải một file PDF/XML lẻ và job xuất Excel danh sách hóa đơn khỏi V1.
- Đồng bộ staging hoặc production.

## ⏸️ Session Checkpoint
- **Active Task**: `None`
- **Tiến độ chi tiết**: Xong toàn bộ task (2026-12-20), chưa commit. Riêng E2E `invoices-v2-header-actions` (4.1.2) chưa chạy lại vì script đồng bộ cả tháng từ cổng thuế, vượt mức 10 hóa đơn mỗi lượt thử; phần ZIP đã có trong `invoice-partner-insights-v2`.
- **Hành động tiếp theo khi Resume**: Commit và push khi được yêu cầu, API trước web.
