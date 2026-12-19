# Thêm tab "Dòng hàng" vào drawer hóa đơn V2 (`/invoices-v2`)

Track: T2 (module V2 có sẵn). Repo: `erp/erp-api`, `erp/erp-web`, nhánh `erp-master`.
Structure: UI đặt ở `src/v2/core/invoices`, module `invoices-finance` chỉ cấp dữ liệu. Không thêm module.
Consistency Check: đạt.
Plane: sau `OK` tạo Story + Task trên KINDU, module `invoices-finance`, Cycle hiện tại.
Bản chốt lưu tại: `erp-web/.agents/plans/invoice-v2-line-items/implementation_plan.md`.

## Context

Drawer V2 chỉ có tab Thông tin, Đối tượng, Tài liệu, Cấn trừ. Muốn xem hóa đơn gồm những hàng gì, anh phải quay về V1 hoặc mở PDF. API `GET /api/v2/invoices/:id` đã trả `items`, nhưng web bỏ đi khi đổi dữ liệu (`invoiceRowAdapter.ts`).

Em đọc dữ liệu trên `erp_demo` và thấy ba điểm ảnh hưởng thiết kế:

| Phát hiện | Cách xử lý |
| :-- | :-- |
| API sắp dòng theo `created_at`, nhưng 3.183/3.186 HĐ nhiều dòng có mọi dòng cùng một `created_at`. Thứ tự vì thế không được bảo đảm và có thể khác hóa đơn gốc. | Thêm cột số thứ tự `line_no`. Đây là lý do plan có phần DB và API. |
| 16.815 dòng có thuế suất trên 0% nhưng tiền thuế lưu bằng 0. Cộng tiền các dòng lệch tổng HĐ ở 3.895/5.081 HĐ. | Không hiện tiền thuế và tổng sau thuế theo dòng. Phần tổng lấy từ đầu hóa đơn. |
| Trung vị 2 dòng/HĐ, nhiều nhất 488 dòng; 19 HĐ không có dòng nào. | Một vùng cuộn, header dính; có trạng thái trống. Không phân trang. |

## 🔎 Tiền lệ trên Plane

Chưa có task cho dòng hàng ở drawer hóa đơn V2. Liên quan: KINDU-5270 (Done, sửa HĐ mất dòng hàng), KINDU-4374 (Done, bảng dòng trong drawer garage).

## Spec

Tab **Dòng hàng** đứng ngay sau "Thông tin", nhãn kèm số dòng, chỉ xem:

```
#  | Tên hàng                        | ĐVT   | SL | Đơn giá | Thành tiền | Thuế suất
1  | Combo 3 chuốt bút chì S222      | COMBO | 1  | 13.284  | 13.284     | 8%
   | PT-COMBO 3 CHUỐT BÚT CHÌ...     (mã hàng, chữ nhỏ màu nhạt)
-----------------------------------------------------------------------------
Tiền trước thuế · Chiết khấu (nếu có) · Tiền thuế · Tổng tiền   (từ đầu hóa đơn)
```

- "Thành tiền" là tiền trước thuế của dòng.
- Cột "Chiết khấu" chỉ hiện khi HĐ có ít nhất một dòng chiết khấu khác 0 (cả DB có 22 dòng).
- Dòng chỉ là ghi chú (số lượng, đơn giá, thành tiền đều 0, ví dụ "SỬA XE 51H21959 QT…") hiện `—` ở các cột số.

**Ngoài phạm vi:** sửa dòng hàng, xuất Excel, trang bảng kê mọi dòng hàng, tính lại tiền thuế dòng cũ, màn V1.

- **AC-1:** Mở HĐ 97216 thấy tab "Dòng hàng (11)" với đủ 11 dòng và tổng khớp tab Thông tin.
- **AC-2:** Thứ tự dòng giống XML gốc, mở lại nhiều lần không đổi.
- **AC-3:** HĐ không có dòng hiện thông báo trống. Đang tải hoặc lỗi thì báo đúng trạng thái, không báo nhầm là trống.
- **AC-4:** HĐ 488 dòng cuộn được, header đứng yên. Trên mobile bảng cuộn ngang trong khung, không vỡ drawer.
- **AC-5:** Mọi đường mở drawer (danh sách, theo id, mini view) đều có tab này. Đủ VI và EN.

| AC | Task | Verification |
| :-- | :-- | :-- |
| AC-1 | 2.1.2, 3.1.1, 3.2.1 | vitest, E2E |
| AC-2 | 1.1.1, 2.1.1, 2.1.2 | jest, đối chiếu XML trên `erp_demo` |
| AC-3 | 3.2.1, 3.2.2 | vitest |
| AC-4 | 3.2.1 | E2E desktop và mobile |
| AC-5 | 3.2.2 | vitest, E2E |

## ⚠️ User Review Required

- **Có migration:** thêm cột `line_no` (cho phép rỗng) vào `finance_invoice_items` và điền cho dữ liệu cũ. Không đụng bảng V1.
- **Thứ tự của dữ liệu cũ là suy ra** từ vị trí lưu vật lý trong bảng. HĐ em xem thử ra thứ tự hợp lý, nhưng dòng từng được cập nhật có thể lệch. Đồng bộ lại HĐ sẽ ghi đúng thứ tự của Cổng.
- Migration chạy trên `erp_demo` khi QC, sau khi báo `current_database()`. Không chạy trên production.
- Em dừng ở bước chưa commit. Commit và push khi anh bảo.

## Open Questions

Không có câu nào chặn việc.

## Thiết kế

```mermaid
flowchart LR
  P[JSON Cổng / XML / tạo tay] -->|line_no = vị trí dòng| D[(finance_invoice_items)]
  D -->|ORDER BY line_no, created_at, id| A[GET /api/v2/invoices/:id]
  A --> R[invoiceRowAdapter: items] --> T[Tab Dòng hàng]
```

**DB.** `line_no integer NULL`. Điền dữ liệu cũ bằng `row_number() OVER (PARTITION BY invoice_id ORDER BY created_at, ctid)`. `down()` xóa cột.

**API.**
- `lineNo` khai ở `FinanceInvoiceItem`. Mapper Cổng, mapper XML và `buildInvoiceItems` gán vị trí từ 1; `insertFinanceInvoiceItems` ghi xuống.
- Thêm `lineNo` vào `PORTAL_OWNED_ITEM_FIELDS`, nên đồng bộ lại sẽ sửa thứ tự cho HĐ cũ.
- `findItems` sắp theo `lineNo` (rỗng xuống cuối), rồi `createdAt`, `id`. Response thêm `lineNo`, không bỏ trường nào.
- Mirror sang V1 chỉ chép cột có ở cả hai bảng, nên không đổi.

**Web.**
- `InvoiceRow.items` và `InvoiceDto.items`: `undefined` là chưa tải, `[]` là không có dòng. Thêm `"items"` vào `InvoiceDetailTabKey`.
- Component mới `core/invoices/components/organisms/invoice-items-section/`, dùng lại `V2DrawerLinesTable`, `DrawerSection`, `V2DrawerRowList`, `formatInvoiceMoney`, `formatInvoiceVatRate` (DB lưu `0.08`, phải quy về 8% trước khi gọi nếu hàm nhận phần trăm).
- Drawer mở bằng dòng danh sách chưa có `items`: `InvoiceDrawerWithNetoff` gọi `useInvoiceDetailQuery` khi mở tab, rồi truyền dữ liệu và trạng thái xuống core.
- `InvoiceShapeDetailDrawer.tsx` đang 188 dòng: tách `EMPTY_INVOICE` ra file riêng để về dưới 180.

## Task Breakdown

**Phase 1: DB**
- [x] **1.1.1** Migration `add-finance-invoice-item-line-no` + spec; khai cột ở `finance-invoice-item.entity.ts`.
  - DoD: `up`/`down` đúng, dòng cũ được đánh số 1..n theo từng HĐ.
  - Verification: `bunx jest src/migrations/<tên>.spec.ts`

**Phase 2: API**
- [x] **2.1.1** Ghi `lineNo` ở mọi đường tạo dòng hàng và khi đồng bộ lại.
  - Files: `portal-detail-payload.mapper.ts`, `xml-payload.mapper.ts`, `finance-invoice-item.writer.ts`, `invoice-items.helper.ts`, file chứa `matchPortalItems`, kèm spec.
  - DoD: HĐ mới có số 1..n; HĐ cũ sai thứ tự được sửa khi đồng bộ lại, giữ nguyên id dòng.
  - Verification: `bunx jest src/v2/modules/einvoice-sync-finance src/v2/modules/invoices-finance`
- [x] **2.1.2** Sắp xếp trong `findItems`, trả `lineNo` ở DTO và mapper, kèm spec.
  - Verification: `bunx jest finance-invoice-query invoice.mapper`

**Phase 3: Web** (pull rebase `erp-web` trước vì đang sau remote)
- [x] **3.1.1** Kiểu dữ liệu và adapter: giữ `items`, đổi số dạng chuỗi sang number.
  - Files: `invoice.types.ts`, `invoiceRowAdapter.ts` + test.
  - Verification: `bunx vitest run src/v2/modules/invoices-finance/api`
- [x] **3.2.1** `InvoiceItemsSection`: cột, ô, phần tổng, trạng thái trống/tải/lỗi; locale VI + EN, test, stories (thường, có chiết khấu, trống, 488 dòng).
  - DoD: đúng Spec, không import V1, file dưới 180 dòng.
  - Verification: `bunx vitest run src/v2/core/invoices`
- [x] **3.2.2** Gắn tab vào drawer, tải dòng hàng khi mở từ danh sách, cho mini view nhận `tabKey=items`.
  - Files: `InvoiceShapeDetailDrawer.tabs.tsx`, `InvoiceShapeDetailDrawer.tsx`, `InvoiceDrawerWithNetoff.tsx`, `V2GlobalDocumentDrawers.tsx`, kèm test.
  - Verification: `bunx vitest run src/v2/core/invoices src/v2/modules/invoices-finance src/v2/app`

**Phase 4: QC và knowledge**
- [x] **4.1.1** Trên `erp_demo`, API build riêng ở cổng 10992, cron tắt: chạy migration; đối chiếu thứ tự dòng với XML của 20 HĐ; đồng bộ lại HĐ 97216; chạy `verify-invoice-mirror.ts`.
  - DoD: báo số HĐ khớp và lệch; mirror lệch 0.
- [x] **4.1.2** E2E mới `e2e/invoice-items-v2.e2e.mjs`, thêm script `e2e:invoice-items`: HĐ 97216, HĐ 488 dòng, HĐ không có dòng; desktop và mobile.
- [x] **4.1.3** Kiểm cuối: API `type:check`, jest phần liên quan, scanner `--strict`; web `check:ci`, `test`, `build-storybook`.
- [x] **4.2.1** Cập nhật skill `erp-invoice` (web), skill hóa đơn phía API, `erp-e2e-playwright`, note AFFiNE liên quan; chạy `/sync-agents`.

## Verification end-to-end

1. `SELECT current_database()` trả `erp_demo` trước khi migrate.
2. Web dev 5992 nối API 10992: mở HĐ 97216, tab Dòng hàng có 11 dòng, thứ tự khớp XML.
3. Mở HĐ 488 dòng: cuộn tới dòng cuối, header vẫn thấy. Lặp lại ở khung mobile.
4. Đổi sang EN: không còn chữ tiếng Việt trong tab, trừ dữ liệu hóa đơn.

## Rủi ro

- **Điền `line_no`** cập nhật khoảng 27.000 dòng trên demo, khóa bảng trong lúc chạy. Production cũng sẽ chạy khi anh sync xuống, nên chọn giờ ít người dùng.
- **Deploy lệch nhịp:** web mới vẫn chạy với API cũ, chỉ là thứ tự dòng chưa chắc đúng.
- **Rollback:** revert commit và `migration:revert`. Cột mới không ảnh hưởng dữ liệu khác.

## ⏸️ Session Checkpoint
- **Active Task**: `None`, đã xong code và QC, chưa commit.
- **Tiến độ chi tiết** (2026-12-19, `erp_demo`):
  - Migration đã chạy, 26.928 dòng có `line_no`.
  - Thứ tự dòng: 84 HĐ còn đọc được XML trong kho, 80 khớp, 4 lệch (489 IN; 2285, 2291, 2302 OUT). Đồng bộ lại chi tiết các HĐ này để sửa.
  - HĐ 97216 đồng bộ lại giữ nguyên thứ tự và id; mirror lệch 0.
  - API: type-check, 501 test liên quan, scanner `--strict` đạt. Web: `check:ci`, test, Storybook, E2E 12/12 đạt.
- **Hành động tiếp theo khi Resume**: chờ lệnh commit và push.
