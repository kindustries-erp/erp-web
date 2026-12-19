# Hóa đơn V2: drawer theo khung V1, số liệu dòng hàng, quan hệ điều chỉnh/thay thế và chiết khấu

Track: T2 (module V2 có sẵn). Repo: `erp/erp-api`, `erp/erp-web`, nhánh `erp-master`.
Structure: UI ở `src/v2/core/invoices`, module `invoices-finance` chỉ cấp dữ liệu và ghép. Không thêm module, không import V1.
Consistency Check: đạt.
Plane: sau `OK` tạo Story + Task trên KINDU (Module `invoices-finance`, Cycle hiện tại) trước khi sửa file.
Bản chốt lưu tại: `erp-web/.agents/plans/invoice-v2-drawer-parity/implementation_plan.md`.

## Context

Drawer V2 đang là 1 cột, 5 tab ngang hàng, bảng dòng hàng thiếu tiền thuế và thành tiền sau thuế. Anh muốn giống drawer V1: 2 cột, 3 tab chính, 3 tab con, menu "Thao tác". Anh cũng yêu cầu rà lại đồng bộ và upload XML: ưu tiên số lấy từ dữ liệu gốc, số nào tự tính phải có icon cảnh báo và ghi chú.

### Kết quả rà soát (chỉ đọc, `erp_demo`)

Trên 26.928 dòng: 16.815 dòng có thuế suất trên 0 nhưng tiền thuế và thành tiền bằng 0; thêm 2.452 dòng chỉ thiếu thành tiền. Với 151 HĐ còn đọc được file XML (1.469 dòng):

| Phát hiện | Hệ quả | Cách sửa |
| :-- | :-- | :-- |
| 1.421 dòng có sẵn tiền thuế trong XML; khoảng 300 dòng chỉ nằm ở phần mở rộng `TTKhac`. Code không đọc phần này. | Tự tính dù có số gốc. 13 dòng có số gốc khác số tự tính. | Đọc thẻ chuẩn, rồi `TTKhac`, cuối cùng mới tính |
| Nhãn `Amount` lúc là trước thuế (78 dòng), lúc là sau thuế (11 dòng); `Total` là trước thuế. | Đọc theo tên nhãn sẽ sai. | Chỉ nhận khi khớp trước thuế + thuế (lệch tối đa 2đ) |
| Thành tiền = trước thuế + thuế − chiết khấu, nhưng 3/4 dòng có chiết khấu đã trừ sẵn trong `ThTien`. | Trừ chiết khấu hai lần. | So SL × đơn giá với `ThTien` để biết đã trừ chưa |
| Dòng loại chiết khấu (`TChat=3`, 31 dòng) ghi số dương, nhưng tổng HĐ trừ đi ở cả 31 trường hợp. | Cộng các dòng lệch tổng HĐ. | Lưu loại dòng, hiển thị số âm |
| Thuế suất chữ (`KCT`, `KKKNT`) thành 0. | Không phân biệt được với 0%. | Giữ nhãn gốc để hiển thị |
| Upload XML cho HĐ đã có dòng hàng thì bỏ qua dòng hàng. | Upload lại không sửa được số thiếu. | Bù số còn thiếu từ XML |
| Không có dấu nào phân biệt số gốc và số tự tính. | Không cảnh báo được. | Lưu danh sách trường tự tính |

Đơn giá bằng 0 phần lớn là dòng ghi chú. Riêng 157 dòng của HĐ mua vào không có XML thì đều thiếu đơn giá.
4.786/4.937 file XML không còn trong kho của demo, nên phần lớn dữ liệu cũ **không bù được từ XML**.

### Vì sao nhìn bảng hóa đơn mà cộng trừ nhanh thì sai (`erp_demo`, 5.100 HĐ)

| Phát hiện | Vì sao dễ sai |
| :-- | :-- |
| 47 HĐ **bị thay thế** vẫn nằm trong dòng tổng của bảng: bán ra thừa 720.508.823đ, mua vào thừa 61.911.200đ. | Cộng cả HĐ cũ lẫn HĐ thay thế. Đây là chỗ sai lớn nhất. |
| **Chiết khấu** ghi số dương, trong khi ở 488/489 HĐ tiền trước thuế đã trừ sẵn chiết khấu. | Người xem trừ thêm lần nữa, hoặc cộng nhầm. |
| HĐ **điều chỉnh giảm** ở cấp hóa đơn đã lưu số âm (67 HĐ). 29 HĐ chỉ sửa thông tin nên bằng 0; 3 HĐ mua vào là số dương. | Số đúng nhưng bảng không nói rõ đang điều chỉnh HĐ nào. 2 HĐ bán ra có tổng âm mà dòng hàng lại dương. |
| Liên kết chỉ nằm trong tooltip và chỉ có chiều từ HĐ mới về HĐ gốc. | HĐ gốc không cho biết đã bị HĐ nào điều chỉnh, còn lại bao nhiêu. |
| 49/147 HĐ điều chỉnh hoặc thay thế chưa có số HĐ gốc, nhiều nhất là HĐ điều chỉnh mua vào (37/43). | Không nối được, cần báo rõ. |

## 🔎 Tiền lệ trên Plane

KINDU-5277 (tab Dòng hàng, xong code, chưa push), 4750 (footer theo tab, size MD), 4749/4743/4729 (tab cấn trừ), 1083 (tab Tài liệu). Chưa có task nào cho khung kiểu V1. Plan này thay size MD của 4750 bằng XL.

## Spec

```
Thông tin nội bộ: 23279  [Mới]                        [Chỉnh sửa] [>] [–] [⛶] [×]
Chi tiết | Chi tiết theo Nhà cung cấp | Lịch sử & Kiểm duyệt (n)
---------------------------------------------------------+------------------------
Chi tiết hóa đơn | Hạch toán | Chứng từ liên kết          | HÓA ĐƠN GỐC (PDF)
                 [Xem trước HĐ thuần | Tài liệu & PDF (n)]| THÔNG TIN CHUNG
# Diễn giải ĐVT SL Đơn giá CK Thuế suất Thuế GTGT        | THUỘC TÍNH MẶC ĐỊNH
  Trước GTGT  Thành tiền                                 |
Tổng cộng                             (từ đầu hóa đơn)   |
[Thao tác v]
```

- **Tab 1 Chi tiết.**
  - Chi tiết hóa đơn: bảng 10 cột, nút chuyển sang "Tài liệu & PDF".
  - Hạch toán: bút toán của HĐ, chỉ xem; chưa có thì báo trống.
  - Chứng từ liên kết: sơ đồ chứng từ và bảng cấn trừ hiện có.
- **Tab 2 Chi tiết theo Nhà cung cấp** (HĐ bán ra là "Khách hàng"): thông tin đối tác và danh sách HĐ cùng MST, phân trang ở server (có đối tác 1.395 HĐ).
- **Tab 3 Lịch sử & Kiểm duyệt.** Gồm mốc tạo, cập nhật, hạch toán và thao tác từ nhật ký. Thao tác trước đợt này không có trong nhật ký nên không hiện.
- **Thao tác:** Đồng bộ từ GĐT, Xuất Excel hóa đơn.
- **Cảnh báo tự tính:** ô tự tính có icon ⚠ màu warning. Rê chuột hoặc chạm để xem ghi chú nêu công thức và lý do. Dưới bảng có chú thích tổng số ô tự tính.

| Loại ghi chú | Nội dung |
| :-- | :-- |
| Thuế GTGT | Hóa đơn gốc không ghi tiền thuế theo dòng. Số này = trước GTGT × thuế suất. |
| Thành tiền | Hóa đơn gốc không ghi. Số này = trước GTGT + thuế GTGT. |
| Đơn giá | Hóa đơn gốc không ghi. Số này = trước GTGT ÷ số lượng. |
| Lệch tổng | Cộng các dòng lệch tổng hóa đơn X đồng. Tổng cộng lấy theo hóa đơn. |

### Bảng hóa đơn: nhìn là cộng trừ được

```
Số HĐ                          | Tiền hàng  | Chiết khấu | Trước thuế | Thuế    | Tổng tiền
1474  [Bị điều chỉnh]          | 12.000.000 | −2.000.000 | 10.000.000 | 800.000 | 10.800.000
  ↳ ĐC bởi 1830: −946.980      |            |            |            |         | Còn 9.853.020
1830  [Điều chỉnh giảm]        |            |            |   −876.833 | −70.147 |   −946.980
  ↳ cho HĐ 1474                |            |            |            |         |
1739  [Bị thay thế]            |  (số gạch ngang, màu nhạt, không tính vào tổng)
  ↳ thay bởi HĐ 1745           |
Tổng cộng                      | đã loại n HĐ bị thay thế/hủy: X đồng
```
(Số liệu HĐ gốc trong khung là ví dụ minh họa.)

- **Đọc ngang luôn đúng:** Tiền hàng − Chiết khấu = Trước thuế; Trước thuế + Thuế = Tổng tiền. Cột Tiền hàng là mới (trước thuế + chiết khấu). Chiết khấu hiện số âm; ở HĐ điều chỉnh giảm thì đảo dấu theo.
- **Đọc dọc luôn đúng:** HĐ bị thay thế (4) và bị hủy (6) gạch ngang, không vào dòng tổng. HĐ điều chỉnh vẫn cộng theo dấu đang lưu.
- **Quan hệ hai chiều** ngay dưới số HĐ, bấm là mở HĐ kia. HĐ bị điều chỉnh hiện thêm "Còn lại sau điều chỉnh"; số này chỉ để xem, không cộng vào tổng vì HĐ điều chỉnh đã là một dòng riêng.
- Nhãn trạng thái có màu: điều chỉnh giảm, điều chỉnh tăng, điều chỉnh thông tin, thay thế, bị thay thế, bị hủy. Tăng/giảm xét theo dấu tổng tiền.
- Chưa có số HĐ gốc thì hiện ⚠ "Chưa rõ hóa đơn gốc, hãy đồng bộ lại".
- **Trong drawer:** khối "Hóa đơn liên quan" ở cột phải gồm giá trị gốc, từng lần điều chỉnh, giá trị sau cùng. Bảng dòng hàng cũng hiện dòng chiết khấu số âm.

**Ngoài phạm vi (đợt sau):** bảng kê HHDV theo đối tác, phân tích công nợ, đối soát HĐ điều chỉnh/thay thế, sửa dòng hàng, thẻ nhãn (V2 chưa có API, demo có 0 nhãn), màn V1.

- **AC-1:** Khung, tab, tab con, cột phải và menu đúng Spec. Cột phải thu gọn được; trên mobile xếp thành một cột.
- **AC-2:** Đồng bộ và upload XML lấy số gốc khi có, không trừ chiết khấu hai lần.
- **AC-3:** Ô tự tính có ⚠ và ghi chú đúng loại; ô lấy từ dữ liệu gốc không có.
- **AC-4:** HĐ cũ thiếu tiền thuế hiển thị số tự tính kèm ⚠. DB không bị ghi số tự tính.
- **AC-5:** Hạch toán, chứng từ liên kết, HĐ theo đối tác và lịch sử đọc từ API V2, đúng quyền và chi nhánh.
- **AC-6:** Link và mini view dùng tab key cũ (`info`, `items`, `partner`, `documents`, `netoff`) vẫn mở đúng chỗ. Đủ VI và EN.
- **AC-7:** Trên bảng, mỗi dòng đọc ngang khớp; dòng tổng không gồm HĐ bị thay thế/hủy và ghi rõ đã loại bao nhiêu.
- **AC-8:** HĐ điều chỉnh, bị điều chỉnh, thay thế, bị thay thế hiện liên kết hai chiều, bấm mở được; thiếu liên kết thì có ⚠.

| AC | Task | Verification |
| :-- | :-- | :-- |
| AC-1 | 3.2.1, 3.2.2, 3.3.1 | vitest, E2E desktop + mobile |
| AC-2 | 2.1.1 – 2.1.4 | jest, so 151 XML đọc được |
| AC-3, AC-4 | 2.1.3, 2.1.5, 3.1.1, 3.1.2 | jest, vitest, E2E |
| AC-5 | 2.2.1 – 2.2.3, 3.2.3 – 3.2.6 | jest, E2E |
| AC-6 | 3.3.1 | vitest, E2E cũ |
| AC-7 | 2.3.2, 3.4.1 | jest, vitest, đối chiếu SQL |
| AC-8 | 2.3.1, 2.3.3, 3.4.2, 3.4.3 | jest, vitest, E2E |

## ⚠️ User Review Required

1. **Việc trước còn chưa commit** (tab Dòng hàng + cột `line_no`) ở cả hai repo. Plan này sửa tiếp đúng các file đó. Em đề nghị commit phần cũ thành commit riêng trước; `OK` plan này là đồng ý commit local phần đó. Push vẫn chờ anh bảo.
2. **Dữ liệu cũ:** số tự tính chỉ hiện trên màn hình, không ghi vào DB. Muốn có số gốc thì đồng bộ lại HĐ hoặc upload XML. Em chưa thử đồng bộ lại có lấp đủ không, sẽ thử ở 4.1.2.
3. **Số thuế đã lưu khác 0 từ trước** không biết là gốc hay tự tính, nên không có ⚠ cho đến khi đồng bộ lại.
4. **Không có migration.** Nguồn số liệu lưu vào cột `extra_data` (jsonb) đang trống của `finance_invoice_items`.
5. QC đồng bộ lại tối đa 10 HĐ trên `erp_demo` bằng phiên Cổng thuế. Hết phiên thì cần anh đăng nhập. Không đụng production.
6. **Dòng tổng của bảng V2 sẽ nhỏ đi** vì loại HĐ bị thay thế/hủy. Trên demo: bán ra giảm 720.508.823đ, mua vào giảm 61.911.200đ. Vì vậy tổng này sẽ lệch với bảng V1 nếu V1 vẫn cộng các HĐ đó.
7. **Chỉ đổi cách hiển thị và cộng tổng.** Số chiết khấu, số tiền trong DB và logic cấn trừ giữ nguyên.

## Open Questions

Không có câu nào chặn việc.

## Thiết kế

```mermaid
flowchart LR
  P[JSON Cổng thuế] --> R[resolveInvoiceLineAmounts]
  X[XML đồng bộ hoặc upload] --> R
  R -->|số + computedFields| D[(finance_invoice_items + extra_data)]
  D --> M[invoice.mapper: bù số thiếu khi đọc]
  M -->|items + computedFields| T[Bảng 10 cột + icon cảnh báo]
```

**Quy tắc số liệu** nằm ở một hàm thuần `resolveInvoiceLineAmounts` trong `v2/core/engines/einvoice-gdt/helpers/`; mapper Cổng, parser XML và mapper đọc cùng dùng:
1. Tiền thuế: thẻ chuẩn → `TTKhac`/`ttkhac` theo danh sách nhãn đã thấy (`VATAmount`, `Hilo-TienThue`, `Tiền thuế`, `TaxAmount`, …) → tính. Số 0 do nguồn ghi vẫn là số gốc.
2. Thành tiền: thẻ chuẩn → `TTKhac` nếu khớp trước thuế + thuế → tính.
3. Đơn giá: nguồn → tính khi có số lượng và tiền trước thuế. Dòng ghi chú không tính.
4. Kết quả kèm `computedFields: ('unitPrice'|'vatAmount'|'totalAmount')[]`, `lineKind` (từ `TChat`/`tchat`) và `vatRateLabel`.

Khi đọc HĐ cũ, "tiền thuế 0 nhưng thuế suất trên 0 và có tiền trước thuế" được coi là thiếu. Web chỉ hiển thị `computedFields`, không tự tính lại.

**Đồng bộ lại** ghi đè số và metadata cùng lúc, giữ các key khác trong `extra_data`. **Upload XML** cho HĐ đã có dòng: chỉ bù trường thiếu hoặc tự tính, khi số dòng và diễn giải khớp; không khớp thì giữ nguyên và báo trong kết quả.

**API đọc mới** (quyền INVOICES READ, kiểm chi nhánh như `GET :id`):
- `GET /api/v2/invoices/:id/journal-entry`: dùng `JournalEntryQueryService.findLiveBySource`; cần thêm quyền đọc bút toán.
- `GET /api/v2/invoices/:id/traceability`: dùng `getInvoiceTraceabilityGraph` ở `common/services`.
- `POST /api/v2/invoices/:id/sync-detail` (INVOICES UPDATE): gọi `EinvoiceGdtSyncService.syncDetail`, đặt ở module `einvoice-sync-finance` để tránh phụ thuộc vòng. Không có phiên thì báo lỗi rõ, không trả thành công giả như hiện nay.
- Lịch sử: gắn `@AuditLog` (có `entityType`) cho các route ghi HĐ; đọc qua `/api/v2/audit-logs/:entityType/:entityId/timeline`.
- HĐ theo đối tác: dùng `GET /api/v2/invoices?partner_tax_code=`.

**Quan hệ hóa đơn** tính khi đọc, không thêm cột DB:
- `InvoiceRelationQueryService` nạp một lượt cho cả trang. Khóa ghép: chiều, MST bán, số HĐ chuẩn hóa, ký hiệu. Trả `relations[]` gồm `role`, `id`, số, ký hiệu, ngày, tổng tiền.
- `adjustedTotalAmount` = tổng HĐ gốc + các HĐ điều chỉnh còn hiệu lực. Không dùng `effective_data` vì do V1 ghi và chỉ có ở 94 HĐ.
- `grossAmount` = trước thuế + chiết khấu, `isCounted` = trạng thái khác 4 và 6. Quy tắc đặt cạnh `TAX_INVOICE_STATUS` ở `invoice-tax-status.helper.ts`.
- `INVOICE_SUMMARY_COLUMNS` chỉ cộng HĐ `isCounted` ở mọi cột tiền, trả thêm số lượng và số tiền đã loại. `getStats` hiện chỉ loại trạng thái 4, sửa cho cùng quy tắc.
- Bù liên kết thiếu: đọc câu "thay thế/điều chỉnh ... ký hiệu ... số ..." trong diễn giải dòng hàng khi XML và Cổng không có. Chỉ nhận khi đủ cả ký hiệu và số.

**Xuất Excel:** chỉ có route V1 `erp-invoices/export/excel`. Web V2 gọi qua `invoiceExportApi` hiện có, không viết engine mới.

**Web:** `V2StandardDrawer` (`size=XL`, `TWO_COLUMNS`, `collapsibleRightPanel`), theo mẫu `garage-case-drawer`. Dùng lại `V2TabBar`, `V2DrawerLinesTable`, `V2DrawerHistoryTab`, `V2DocumentTraceability` + `openErpDocument`, `V2InfoHint`, `InvoiceOriginalPdfSection`, `InvoiceEditForm`. Panel cần API truyền từ module xuống core qua props, như `netoffTab` đang làm.

## Task Breakdown

**Phase 0: Chuẩn bị**
- [x] **0.1.1** Commit local phần KINDU-5277 ở từng repo; tạo Story/Task trên Plane; lưu bản plan.
  - DoD: `git status` sạch trước khi bắt đầu 2.1.1.

**Phase 1: DB**: không có thay đổi schema.

**Phase 2: API**
- [x] **2.1.1** `resolve-invoice-line-amounts.helper.ts` + spec: đủ các trường hợp trong bảng rà soát.
  - Verification: `bunx jest resolve-invoice-line-amounts`
- [x] **2.1.2** Parser XML đọc `TTKhac`, `TChat`, thuế suất chữ; dùng helper cho cả nhánh TT78 và nhánh tổng quát.
  - Files: `vietnam-invoice-xml.parser.ts` + spec. File đang hơn 800 dòng: tách phần dòng hàng ra file riêng.
  - Verification: `bunx jest vietnam-invoice-xml`
- [x] **2.1.3** Mapper Cổng, mapper XML, writer và helper ghép dòng lưu số + `extra_data`.
  - DoD: đồng bộ lại không xóa key khác và giữ nguyên id dòng.
  - Verification: `bunx jest src/v2/modules/einvoice-sync-finance portal-detail-merge`
- [x] **2.1.4** Upload XML bù số thiếu cho HĐ đã có dòng: `einvoice-xml-invoice-store.service.ts` + spec.
  - DoD: không ghi đè số gốc; mirror V1 chạy trong cùng transaction.
- [x] **2.1.5** `invoice.mapper.ts` + DTO trả `computedFields`, `lineKind`, `vatRateLabel`; bù số khi đọc HĐ cũ.
  - Verification: `bunx jest invoice.mapper finance-invoice-query`
- [x] **2.2.1** Route `journal-entry` và `traceability` + spec quyền, chi nhánh, 404.
- [x] **2.2.2** Route `sync-detail` V2 + spec (hết phiên, không tìm thấy, thành công).
- [x] **2.2.3** `@AuditLog` cho route ghi của `finance-invoice.controller.ts` + spec; kiểm timeline trả đúng dữ liệu.
- [x] **2.3.1** `InvoiceRelationQueryService` + DTO cho danh sách và chi tiết + spec: hai chiều, nhiều lần điều chỉnh, thiếu HĐ gốc, HĐ gốc đã xóa.
  - DoD: một query cho mỗi trang, không N+1; kiểm `EXPLAIN` trên `erp_demo`.
- [x] **2.3.2** `grossAmount`, `isCounted`, tổng loại trạng thái 4 và 6, thống nhất `getStats` + spec.
  - DoD: tổng trên `erp_demo` bằng 22.476.564.110,56 (bán ra) và 22.998.580.007 (mua vào), nếu dữ liệu chưa đổi.
- [x] **2.3.3** Bù liên kết từ diễn giải khi đồng bộ và upload XML + spec với các mẫu câu thật.

**Phase 3: Web**
- [x] **3.1.1** Kiểu dữ liệu, adapter, rule: `vatAmount`, `totalAmount`, `computedFields`, `lineKind`, `vatRateLabel` + test.
- [x] **3.1.2** Bảng 10 cột, ô cảnh báo `InvoiceComputedAmount`, dòng tổng, ghi chú lệch tổng; locale VI/EN, test, stories.
- [x] **3.2.1** Khung XL 2 cột, 3 tab chính, tab con, nút chuyển nội dung; trạng thái tab ở `.hook.ts`.
- [x] **3.2.2** Cột phải: hóa đơn gốc, thông tin chung, thuộc tính mặc định; chế độ sửa dùng form hiện có.
- [x] **3.2.3** Tab con Hạch toán + query.
- [x] **3.2.4** Tab con Chứng từ liên kết: sơ đồ và bảng cấn trừ.
- [x] **3.2.5** Tab theo đối tác: danh sách HĐ phân trang, bấm mở HĐ khác.
- [x] **3.2.6** Tab Lịch sử và menu Thao tác (đồng bộ, xuất Excel), làm mới dữ liệu sau khi đồng bộ.
- [x] **3.3.1** Ánh xạ tab key cũ; cập nhật `V2GlobalDocumentDrawers`, `invoiceRowActions`, hai viewer garage/tệp + test.
- [x] **3.4.1** Bảng: cột Tiền hàng, chiết khấu có dấu, gạch ngang HĐ không tính, ghi chú ở dòng tổng.
  - Files: `invoiceColumns.base.tsx` (đang 200 dòng, tách bớt), `invoiceColumns.audit.tsx`, helper + test.
- [x] **3.4.2** `InvoiceRelationLine` dưới số HĐ và nhãn trạng thái có màu; dùng cho desktop và card mobile.
- [x] **3.4.3** Khối "Hóa đơn liên quan" ở cột phải drawer, bấm mở HĐ kia.
  - Verification chung Phase 3: `bunx vitest run src/v2/core/invoices src/v2/modules/invoices-finance src/v2/app`. File dưới 180 dòng, mỗi component có test và story.

**Phase 4: QC và knowledge**
- [x] **4.1.1** So parser mới với 151 XML đọc được: số lấy từ nguồn, số tự tính, số lệch.
- [x] **4.1.2** `erp_demo`, API build riêng cổng 10992, cron tắt: đồng bộ lại tối đa 10 HĐ cũ đang thiếu tiền thuế, upload 1 XML; báo trước/sau; chạy `verify-invoice-mirror.ts`.
- [x] **4.1.3** E2E mới `invoice-drawer-v2.e2e.mjs`; sửa và chạy lại các script dựa vào tab cũ (`invoice-items-v2`, `invoice-attachments`, `cashflow-netoff-v2`, `invoices-v2-header-actions`); desktop và mobile.
- [x] **4.1.4** API `type:check`, jest liên quan, scanner `--strict`; web `check:ci`, `test`, `build-storybook`. Sau đó `/erp-local-changes-audit`.
- [x] **4.2.1** Cập nhật skill `erp-invoice` (web, API), `einvoice-sync-finance`, `erp-e2e-playwright`, note AFFiNE; `/sync-agents`.

## Verification end-to-end

1. `SELECT current_database()` trả `erp_demo`.
2. Web dev 5992 nối API 10992, mở HĐ 23279: khung đúng ảnh V1, đủ 10 cột, tổng khớp đầu hóa đơn.
3. Mở một HĐ cũ thiếu tiền thuế: có ⚠ và ghi chú. Đồng bộ lại: ô nào Cổng có số gốc thì hết ⚠.
4. Mở HĐ có dòng chiết khấu 91000709: dòng chiết khấu âm, cộng dòng khớp tổng.
5. Mở bằng từng tab key cũ, ở VI và EN, desktop và mobile.
6. Trên bảng, lọc HĐ 1474 và 1830: thấy liên kết hai chiều, số còn lại sau điều chỉnh đúng. Lọc trạng thái "bị thay thế": số gạch ngang, tổng bằng 0 kèm ghi chú đã loại.

## Rủi ro và rollback

- **Bù số khi đọc có thể sai với HĐ đặc biệt:** luôn kèm ⚠ và Tổng cộng vẫn lấy từ đầu hóa đơn.
- **Đồng bộ lại đổi thành tiền của dòng có chiết khấu** vì sửa lỗi trừ hai lần; tổng HĐ không đổi. Task 2.1.3 kiểm nơi khác đang dùng `total_amount` của dòng (báo cáo, xuất Excel, garage).
- **Thứ tự dòng cũ:** 4 HĐ (489, 2285, 2291, 2302) lệch XML. Bù từ XML ghép theo diễn giải và số tiền, không theo vị trí.
- **Deploy lệch nhịp:** web mới gặp API cũ thì tab cần API mới báo lỗi riêng, không hỏng drawer.
- **Rollback:** revert commit; `extra_data` thừa không ảnh hưởng.

## ⏸️ Session Checkpoint
- **Active Task**: `None`, đã xong toàn bộ (2026-12-19, KINDU-5288).
- **Khác plan**: (1) tiền thuế nguồn ghi 0 mà thuế suất trên 0 thì coi là thiếu, tự tính kèm ⚠; (2) cột Chiết khấu giữ số dương như XML, dấu (−) ở tên cột (KINDU-5315), dòng loại chiết khấu vẫn hiện số âm.
- **Chưa kiểm trên dữ liệu thật**: bù số thiếu bằng upload XML (demo không còn file XML phù hợp), chỉ có unit và integration spec.
- **Đợt sau**: bảng kê HHDV theo đối tác, phân tích công nợ, đối soát hóa đơn điều chỉnh/thay thế.
