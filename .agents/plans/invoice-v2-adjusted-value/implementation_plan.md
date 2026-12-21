# Hóa đơn V2: theo dõi công nợ trên hóa đơn gốc, cộng trừ điều chỉnh và thay thế

Track: T2 (module V2 có sẵn). Repo: `erp/erp-api`, `erp/erp-web`, nhánh `erp-master`.
Structure: /erp-api-structure + /erp-ui-structure + /standardize-table + /standardize-drawer. Không import V1.
Consistency Check: đạt.
Plane: sau `OK` tạo Story và Task trên KINDU (Module `invoices-finance`, Cycle 2026-12-22) trước khi sửa file.
Bản chốt lưu tại: `erp-web/.agents/plans/invoice-v2-adjusted-value/implementation_plan.md`.

## Context

Anh góp ý: điều chỉnh tăng hay giảm đều là điều chỉnh vào hóa đơn gốc, nên phải cộng trừ và cấn trừ ở hóa đơn gốc. Plan trước cho gắn tiền thẳng vào HĐ điều chỉnh tăng là chưa đúng. Bản này đổi sang **hóa đơn gốc là chỗ duy nhất theo dõi công nợ**.

Hiện V2 đọc phần bù ở 8 chỗ SQL, chỉ hiểu điều chỉnh giảm, không có chỗ nào để ghép, và bảng hóa đơn không có cột giá trị điều chỉnh.

## Cách tính

```
Giá trị sau điều chỉnh = Tổng HĐ gốc + tổng các HĐ điều chỉnh đã ghép (tăng là +, giảm là −)
Còn lại                = Giá trị sau điều chỉnh − Đã thu/chi   (không âm)
Thu/chi vượt           = Đã thu/chi − Giá trị sau điều chỉnh   (nếu dương)
```

| Loại hóa đơn | Giá trị tính công nợ | Cấn tiền vào đây? |
| :-- | :-- | :-- |
| Gốc, có hoặc không có điều chỉnh | Giá trị sau điều chỉnh | Có |
| Điều chỉnh, đã ghép | 0, ghi "đã tính vào HĐ 1827" | Không, dẫn sang HĐ gốc |
| Điều chỉnh, chưa ghép | Giữ số của nó và cảnh báo | Không, yêu cầu ghép trước |
| Điều chỉnh tăng mà HĐ gốc **không có trong hệ thống** | Số của nó | Có, vì không còn chỗ nào khác |
| Bị thay thế | 0 | Không, dẫn sang HĐ thay thế |
| Thay thế | Toàn bộ giá trị của nó | Có |

**Vì sao thay thế không cộng trừ vào HĐ gốc:** HĐ thay thế ghi lại toàn bộ giá trị, không phải phần chênh. Cộng vào HĐ gốc sẽ bị tính hai lần. HĐ cũ về 0, tiền đã thu chuyển sang HĐ mới. Màn hình vẫn hiện giá trị cũ và phần chênh, ví dụ 134 → 21: 1.157.055đ → 1.171.122đ, chênh +14.067đ.

### Ví dụ trên `erp_demo`

| HĐ gốc | Tổng gốc | Điều chỉnh | Sau điều chỉnh | Đã thu | Còn lại | Thu vượt |
| :-- | --: | --: | --: | --: | --: | --: |
| 999 | 1.667.700 | −6.480 | 1.661.220 | 1.661.220 | 0 | 0 |
| 1827 | 527.214 | −527.214 | 0 | 0 | 0 | 0 |
| 1156 | 2.268.902 | −2.268.902 | 0 | 2.268.902 | 0 | 2.268.902 |

## Số liệu khảo sát (`erp_demo`, chỉ đọc)

- 40 HĐ giảm chưa ghép: bán ra 4 (−8.232.060đ), mua vào 36 (−14.603.800đ). Chạy thử: 4 HĐ có ghi số gốc, 5 HĐ khớp duy nhất, 28 HĐ cùng số tiền theo đợt, 3 HĐ chưa có gợi ý.
- 3 HĐ điều chỉnh tăng (Bách Hóa Xanh, 579.644đ): cả 3 HĐ gốc đều không có trong hệ thống.
- 2 HĐ bị thay thế còn gắn 5.557.055đ. 12 HĐ có ghi số gốc trong nội dung nhưng trường HĐ gốc còn trống.
- 27 cặp đã ghép từ V1: số ghép đều bằng đúng tổng HĐ điều chỉnh, nên chuyển sang cách tính mới không lệch.
- Dòng hàng: thử trên các HĐ điều chỉnh có tiền ở dòng hàng, 30/31 dòng tìm được dòng gốc theo tên hàng. "Điều chỉnh giảm **đơn giá**" vẫn ghi số lượng dương (64 dòng); chỉ "giảm **số lượng**" mới ghi số âm (43 dòng). Cộng thẳng cột số lượng sẽ sai.

## 🔎 Tiền lệ trên Plane

- KINDU-5297, 5298 (Story 5288): quan hệ điều chỉnh/thay thế, loại HĐ hết hiệu lực. Làm tiếp từ đây.
- KINDU-4037: chặn cấn trừ vào HĐ bị thay thế/hủy. Giữ nguyên.
- Chưa có task nào về giá trị sau điều chỉnh, nên tạo Story mới liên kết về 5288.

## 📝 Spec

**1. Cột và trường mới ở bảng hóa đơn** (lọc, sắp xếp, dòng tổng ở server):
`Tổng tiền | (±) Điều chỉnh | Sau điều chỉnh | Đã thu/chi | Còn lại | Thu/chi vượt`
- HĐ điều chỉnh đã ghép hiện "→ HĐ 1827" và không cộng lần hai vào dòng tổng.
- HĐ thay thế hiện thêm "thay HĐ 134, chênh +14.067".

**2. Drawer hóa đơn gốc**
- Khối số tiền: tổng gốc, từng HĐ điều chỉnh, sau điều chỉnh, đã thu/chi, còn lại hoặc thu vượt.
- Bảng dòng hàng thêm: ± số lượng, số lượng sau điều chỉnh, ± tiền, tiền sau điều chỉnh. Điều chỉnh đơn giá chỉ đổi tiền, không đổi số lượng. Dòng không khớp được liệt kê riêng.

**3. Ghép HĐ điều chỉnh vào HĐ gốc**
- Hệ thống gợi ý, kế toán xác nhận (anh đã chọn). Mức "có số gốc" và "khớp duy nhất" được chọn sẵn; nhóm cùng số tiền thì không.
- Mỗi HĐ điều chỉnh thuộc một HĐ gốc; một HĐ gốc có nhiều HĐ điều chỉnh.
- HĐ gốc phải cùng chiều, cùng người bán, không bị thay thế/hủy. Giảm vượt giá trị gốc thì chặn.
- Bỏ ghép được, phải có lý do, dòng cũ được giữ lại.

**4. Chuyển tiền sang HĐ thay thế:** nút ở tab Cấn trừ của HĐ bị thay thế. Gỡ khoản cũ và cấn khoản mới trong một lệnh; phần vượt số còn lại của HĐ mới trở về dòng tiền.

| AC | Nội dung | Task | Verification |
| :-- | :-- | :-- | :-- |
| AC-1 | "Còn lại" của một HĐ giống nhau ở bảng, cấn trừ, đối chiếu và công nợ | 2.1.1 – 2.1.3 | jest, đối chiếu SQL |
| AC-2 | Cột mới lọc, sắp xếp, cộng tổng đúng; tổng "Sau điều chỉnh" bằng tổng "Tổng tiền" của các HĐ còn hiệu lực | 2.1.2, 3.1.2 | jest, SQL, E2E |
| AC-3 | Tăng và giảm đều vào HĐ gốc; HĐ điều chỉnh đã ghép không nhận tiền | 2.1.3 | jest |
| AC-4 | Số lượng chỉ đổi khi điều chỉnh số lượng | 2.2.1, 3.2.1 | jest, vitest |
| AC-5 | Gợi ý trên demo ra 4 / 5 / 28 / 3 | 2.3.1, 2.3.2 | jest, chạy trên demo |
| AC-6 | Ghép cả lô hoặc không ghép gì, không ghi trùng; bỏ ghép thì số trở về như trước | 1.1.1, 2.3.3, 2.3.4 | jest, E2E |
| AC-7 | Chuyển tiền không làm đổi tổng của dòng tiền | 3.4.1 | vitest, E2E |
| AC-8 | 12 HĐ có trường HĐ gốc | 2.4.1, 4.1.1 | chạy xem, rồi ghi trên demo |
| AC-9 | Đúng quyền, đủ VI/EN, dùng được trên mobile | 2.3.4, 3.1.1, 3.3.1, 3.3.2 | jest, vitest, E2E |

## ⚠️ User Review Required

1. **Cột mới được tính khi đọc, không lưu số vào bảng hóa đơn.** Anh vẫn thấy, lọc và sắp xếp như cột thường. Nếu lưu cứng, số dễ sai khi đồng bộ lại hóa đơn hoặc thêm khoản thu. DB chỉ lưu việc HĐ nào điều chỉnh cho HĐ nào.
2. **Ngoại lệ duy nhất được cấn vào HĐ điều chỉnh** là điều chỉnh tăng mà HĐ gốc không có trong hệ thống. Khi HĐ gốc được nhập và ghép, tiền đã cấn tự tính vào HĐ gốc.
3. **Có một migration** trên bảng `finance_invoice_adjustments`. Em chỉ chạy trên `erp_demo`.
4. **Em sẽ ghi dữ liệu trên `erp_demo`:** migration, điền HĐ gốc cho 12 HĐ, ghép và chuyển tiền thử. Em lưu bản sao trước khi ghi; E2E tự trả lại dữ liệu nó tạo.
5. **Màn V1 không thấy phần ghép và chuyển tiền mới**, giống cấn trừ V2 hiện nay.

## ❓ Open Questions

Không có câu nào chặn việc.

## Thiết kế

```mermaid
flowchart LR
  J[HĐ điều chỉnh ±] -->|kế toán ghép| A[(finance_invoice_adjustments)]
  G[HĐ gốc] --> V[SQL giá trị sau điều chỉnh, dùng chung]
  A --> V
  N[(finance_netoff_allocations)] --> V
  V --> B[Bảng HĐ]
  V --> C[Cấn trừ và đối chiếu]
  V --> D[Phân tích công nợ]
  R[HĐ bị thay thế] -->|chuyển tiền| N
```

**DB:** `finance_invoice_adjustments` thêm `is_deleted`, `match_basis`, `actor_id`, `deleted_at`, `deleted_by`, `delete_reason`; unique `adjusting_invoice_id` khi chưa xóa. Số điều chỉnh lấy trực tiếp từ tổng có dấu của HĐ điều chỉnh. `offset_amount` giữ làm số lúc ghép để đối chiếu.

**Trường mới ở API hóa đơn:** `adjustmentAmount`, `adjustmentCount`, `effectiveAmount`, `overpaidAmount`, `adjustsInvoice`, `replacedAmount`. `remainingAmount` giữ tên, đổi cách tính. `adjustedTotalAmount` được thay bằng `effectiveAmount`.

**Route mới** (`invoices-finance`, đăng ký trước `FinanceInvoiceController`):

| Route | Quyền |
| :-- | :-- |
| `GET /api/v2/invoices/adjustment-matches/suggestions`, `/candidates` | INVOICES READ |
| `GET /api/v2/invoices/:id/adjusted-lines` | INVOICES READ |
| `POST /api/v2/invoices/adjustment-matches` (tối đa 200 cặp, `dryRun`, `Idempotency-Key`) | INVOICES UPDATE |
| `POST /api/v2/invoices/adjustment-matches/:id/cancel` | INVOICES UPDATE |

**Dùng lại:** `AbstractFlow`, `FlowIdempotencyStore`, `findRelatedInvoiceInTexts`, `normalizeInvoiceNo`, `EinvoiceInvoiceStore.linkOriginal`. `POST /netoff-flow-finance/allocations` đã nhận `reversalIds` cùng `lines`, nên chuyển tiền không cần API mới. Web dùng `V2StandardDrawer`, `V2StandardTable`, `V2ConfirmModal`, `moneyColumn`, `invalidateInvoiceCash`.

**Đồng thời:** ghép và cấn trừ cùng khóa hóa đơn theo thứ tự id. Cấn vào HĐ gốc phải khóa xong rồi mới đọc phần điều chỉnh, để không vượt số khi có người ghép cùng lúc.

## Task Breakdown

**Phase 0**
- [x] **0.1.1** Tạo Story và Task trên Plane, lưu bản chốt của plan.

**Phase 1: DB**
- [x] **1.1.1** Migration `20261220110000-add-finance-invoice-adjustment-audit.ts` và spec.
  - DoD: chạy lại không lỗi, `down` trả về schema cũ, 27 dòng không đổi; có câu SQL kiểm trùng trước khi chạy.
  - Verification: `bunx jest add-finance-invoice-adjustment-audit`

**Phase 2: API**
- [x] **2.1.1** `core/data/invoices/helpers/invoice-effective-amount.sql.ts`: giá trị điều chỉnh, sau điều chỉnh, còn lại, thu vượt.
  - DoD: đủ ca ở bảng "Cách tính"; spec chặn đọc thẳng bảng ghép ngoài helper và flow ghép.
  - Verification: `bunx jest invoice-effective-amount`
- [x] **2.1.2** Bảng hóa đơn: thay `REMAINING_AMOUNT_SQL`, thêm trường, cột lọc và dòng tổng.
  - Verification: `bunx jest finance-invoice-query invoice-table-columns`; ghi thời gian truy vấn trước và sau.
- [x] **2.1.3** Cấn trừ, gợi ý cấn trừ, đối chiếu và phân tích công nợ dùng helper chung; đổi thông báo chặn để dẫn sang HĐ gốc.
  - Verification: `bunx jest netoff-flow-finance invoice-partner-debt`
- [x] **2.2.1** `invoice-adjusted-lines.helper.ts` và route `adjusted-lines`: khớp dòng theo tên hàng, tách điều chỉnh số lượng và đơn giá.
  - Verification: `bunx jest invoice-adjusted-lines`
- [x] **2.3.1** `invoice-adjustment-match.engine.ts`: hàm thuần chia mức gợi ý.
  - Verification: `bunx jest invoice-adjustment-match.engine`
- [x] **2.3.2** Query service: gợi ý, tìm HĐ gốc; quan hệ hóa đơn đọc thêm các cặp đã ghép.
- [x] **2.3.3** Flow ghép và bỏ ghép: chạy thử, chống ghi trùng, khóa hóa đơn.
  - Verification: `bunx jest invoice-adjustment-match-flow`
- [x] **2.3.4** Controller, DTO, audit log, spec quyền.
- [x] **2.4.1** Script `backfill-related-invoice-from-text.ts`: mặc định chỉ xem, `--apply` mới ghi, bắt buộc truyền file env và in tên DB.

**Phase 3: Web**
- [x] **3.1.1** API, DTO, adapter, query, mutation, locale VI/EN.
- [x] **3.1.2** Cột mới ở bảng hóa đơn và cột tương ứng ở xem đối soát.
- [x] **3.2.1** Drawer HĐ gốc: khối số tiền và bảng dòng hàng sau điều chỉnh.
- [x] **3.3.1** Drawer "Ghép hóa đơn điều chỉnh", mở từ menu trang và từ ghi chú ở tab Phân tích công nợ.
- [x] **3.3.2** Khối "Hóa đơn liên quan": ghép nhanh, bỏ ghép có lý do.
- [x] **3.4.1** Tab Cấn trừ: nút chuyển tiền sang HĐ thay thế; HĐ điều chỉnh có nút mở HĐ gốc.
  - Verification chung Phase 3: `bunx vitest run src/v2/core/invoices src/v2/modules/invoices-finance`. File dưới 180 dòng, có test và story, không dùng màu xanh dương.

**Phase 4: QC và knowledge**
- [x] **4.1.1** Trên `erp_demo`: kiểm tên DB, lưu bản sao, chạy migration và script; đối chiếu SQL cho AC-1, AC-2, AC-5, AC-8.
- [x] **4.1.2** E2E mới `invoice-adjusted-value-v2`; chạy lại `invoice-drawer-v2`, `invoice-partner-insights-v2`.
- [x] **4.1.3** API type check và jest; web `check:ci`, vitest, Storybook. Sau đó `/erp-local-changes-audit`.
- [x] **4.2.1** Cập nhật skill `erp-invoice` (hai repo), `erp-e2e-playwright`, note AFFiNE; chạy `/sync-agents`.

## Verification end-to-end

1. `SELECT current_database()` trả `erp_demo`. API bản build riêng ở cổng 10992, web ở 5992. Không đụng 10002 và 5172 của anh.
2. Ghép 4 cặp bán ra: 1827, 1826, 2118 còn lại 0đ; 1156 thu vượt 2.268.902đ; HĐ 1840 hiện "đã tính vào HĐ 1827".
3. Dữ liệu tạo riêng cho test: HĐ gốc 1.000.000đ, điều chỉnh tăng 200.000đ, đã thu 1.000.000đ → sau điều chỉnh 1.200.000đ, còn lại 200.000đ. Cấn 200.000đ vào HĐ gốc được; cấn vào HĐ điều chỉnh bị chặn.
4. Giảm đơn giá: số lượng giữ nguyên, tiền giảm. Giảm số lượng: cả hai cùng giảm.
5. Chuyển 980 → 1252: HĐ 1252 còn 0đ. Chuyển 134 → 21: HĐ 21 còn 14.067đ.
6. Ghép đủ theo gợi ý và chuyển tiền: "Còn lại" bán ra 14.662.835.812,56đ; mua vào 16.868.036.236đ, nếu dữ liệu demo chưa đổi so với lần chạy thử.

## Rủi ro và rollback

- **Bảng hóa đơn chậm hơn** do thêm phép tính: gom một lần rồi JOIN, đo trước và sau.
- **Tên hàng không khớp:** dòng được liệt kê riêng, tổng tiền HĐ vẫn đúng vì lấy từ tổng hóa đơn.
- **Ghép nhầm nhóm MobiFone:** cùng số tiền, cùng đợt nên tổng công nợ không đổi; vẫn bỏ ghép được.
- **Deploy:** migration → API → web. Chạy câu kiểm trùng trước khi sang staging.
- **Rollback:** bỏ ghép trên màn hình hoặc khôi phục từ bản sao, xóa các dòng đã bỏ ghép rồi chạy `down`, revert commit từng repo.

## Ngoài phạm vi

- Tự ghép khi đồng bộ; hoàn tiền hoặc lập phiếu cho khoản thu vượt.
- Trừ điều chỉnh vào tồn kho, giá vốn và bút toán.
- Commit, push, đồng bộ staging hoặc production.

## ⏸️ Session Checkpoint
- **Active Task**: `None` (Story KINDU-5414, Task KINDU-5415 đến 5434 đã xong)
- **Tiến độ chi tiết**: Xong cả 4 phase trên local ngày 2026-12-20, chưa commit. Trên `erp_demo`: đã chạy migration, điền HĐ gốc cho 12 HĐ, chuyển tiền 980 → 1252; 37 cặp ghép thử đã bỏ ghép. Cặp 134 → 21 mới chạy thử. Bản sao: `/home/lio/backups/erp_demo-KINDU-5414/`.
- **Hành động tiếp theo khi Resume**: Commit theo `/erp-git-workflow` khi anh yêu cầu; `scripts/backfill-related-invoice-from-text.ts` cần `git add -f`. Deploy: migration → API → web.
