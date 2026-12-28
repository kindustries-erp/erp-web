# Drawer hóa đơn V2, đợt 2: một khung hai bên, mở lại cột phải, bỏ phần hạch toán trùng

Track: sửa module V2 sẵn có. Structure: `/erp-ui-structure` + `/standardize-drawer` (V2).
Repo: `erp-web`, nhánh `erp-master`. Không đổi API, không đổi dữ liệu.
Demo: chế độ plan không cho ghi file nên em mô tả bằng hình chữ bên dưới. Trang hướng dẫn có ảnh thật cập nhật ở bước QC.

## Context

Anh xem bản vừa làm (KINDU-6496, chưa commit) và nêu ba điểm:

1. **Bên bán, Bên mua là hai khung riêng.** Mỗi khung có nút thu gọn của nó, nên gập một bên thì bên kia vẫn mở, hai bên lệch nhau.
2. **Mất nút ẩn/hiện cột phải ở Tài liệu & PDF.** Do em làm ở đợt trước: em khóa hẳn cột phải ở tab này để PDF rộng hơn (`hideRightPanel`), và drawer chuẩn thấy cột bị khóa thì bỏ luôn nút. Cách đúng là chỉ thu gọn sẵn, nút vẫn còn.
3. **Hạch toán hiện hai chỗ.** Cột phải, mục "Thuộc tính mặc định", ghi tài khoản Nợ/Có *dự kiến* theo phân loại. Tab Hạch toán ghi bút toán *thật*. Hóa đơn đã có bút toán thì tài khoản hiện hai lần; chưa có thì tab báo trống trong khi dự kiến lại nằm bên kia.

## Sau khi làm

```
┌ ⌄ BÊN BÁN & BÊN MUA ──────────────────────────────┐
│ Bên bán  [Nhà cung cấp]  │ Bên mua  [Công ty mình] │
│ Công ty Minh Phát        │ Công ty Sao Mai         │
│ MST 0100000001 ⧉         │ MST 0100000002 ⧉        │
│ Số 1 đường Mẫu           │ Số 2 đường Mẫu          │
└───────────────────────────────────────────────────┘
```

- **Hai bên:** một khung, một nút thu gọn, đường kẻ dọc ở giữa. Điện thoại xếp trên dưới, kẻ ngang.
- **Tài liệu & PDF:** cột phải thu gọn sẵn, nút `›` vẫn ở đầu drawer, bấm là mở. Tab này nhớ lựa chọn riêng khi drawer còn mở, không ảnh hưởng tab khác. Bấm Chỉnh sửa thì cột phải tự mở vì form nằm ở đó. Điện thoại giữ như hiện nay: tab này không xếp cột phải bên dưới.
- **Hạch toán chỉ còn ở tab Hạch toán:**

| Hóa đơn | Tab Hạch toán | Cột phải |
| :--- | :--- | :--- |
| Chưa có bút toán | Báo chưa có, kèm tài khoản dự kiến Nợ/Có và nút Cấu hình tài khoản | Dòng "Phân loại" trong Thông tin chung |
| Đã có bút toán | Chỉ bút toán thật | Như trên |
| Đang chỉnh sửa | Như trên | Form giữ tài khoản dự kiến, để thấy ngay khi đổi phân loại |

Mục "Thuộc tính mặc định" ở cột phải bỏ hẳn. Ví dụ hóa đơn 207 chưa hạch toán: mở tab Hạch toán thấy "Hóa đơn chưa có bút toán", ngay dưới là tài khoản sẽ dùng khi hạch toán.

## Tiền lệ trên Plane

| Item | State | Liên quan |
| :--- | :--- | :--- |
| KINDU-6496 | Done | Đợt 1, việc này sửa tiếp |
| KINDU-5304 | Done | Tab con Hạch toán |

Đề xuất: tạo Story mới `[invoices-finance] 12. …`, mô tả dẫn về KINDU-6496, cùng module và cycle "2026-12-29".

## Task

Trước khi sửa file: tạo Story và 6 Task trên Plane, lưu plan vào `.agents/plans/invoice-drawer-layout-2/implementation_plan.md`.

**Phase 3: UI**

- [x] **3.1.1 Một khung cho hai bên.** `core/invoices/components/organisms/invoice-parties/InvoicePartiesSection.tsx` và test, thêm key tiêu đề vi/en ở `locales/invoices.{vi,en}.ts`.
  - Một `DrawerSection`; hai cột ngăn bằng `V2Divider` (dọc từ `sm`, ngang ở mobile). Giữ `resolveInvoiceParties` và testid `invoice-party-*`.
  - DoD: chỉ một nút thu gọn, bấm thì cả hai bên cùng ẩn.
- [x] **3.1.2 Cột phải thu gọn được ở Tài liệu & PDF.** `InvoiceShapeDetailDrawer.hook.ts`, `InvoiceShapeDetailDrawer.tsx`, `.tabs.tsx` và test.
  - Thêm trạng thái thu gọn riêng cho tab `documents` (mặc định thu gọn) cạnh `sideCollapsed`; `startEdit` mở cả hai. `hideRightPanel` của tab này chỉ còn áp cho mobile.
  - Không sửa `V2StandardDrawer` dùng chung. `InvoiceShapeDetailDrawer.tsx` đang 178 dòng nên phần chọn trạng thái đặt trong hook.
  - DoD: mở tab thì cột phải thu gọn và có nút; bấm thì mở; sang Dòng hàng rồi quay lại vẫn nhớ; đang sửa thì form hiện.
- [x] **3.1.3 Tài khoản dự kiến vào tab Hạch toán.** `modules/invoices-finance/drawers/panels/InvoiceAccountingPanel.tsx`, `buildInvoiceDrawerPanels.tsx`, test và stories.
  - Panel nhận `invoice` thay cho `invoiceId`; khi chưa có bút toán thì hiện `ClassificationAccounts` (`@/v2/core/posting-rules`, dùng lại nguyên). Thành phần này tự ẩn khi tài khoản không có quyền đọc quy tắc.
  - DoD: chưa có bút toán thì thấy dự kiến; có bút toán, hoặc không có quyền xem bút toán, thì không hiện dự kiến.
- [x] **3.1.4 Gọn cột phải.** `core/invoices/drawers/InvoiceDetailInfoView.tsx`, dọn key `defaultsSection`, test drawer.
  - Bỏ mục "Thuộc tính mặc định", đưa "Phân loại" vào Thông tin chung. Form sửa (`InvoiceCategoryField`) giữ nguyên.

**Phase 4: QC**

- [x] **4.1.1 Kiểm tra tự động và E2E.** Sửa các kịch bản dựa vào chỗ cũ: `invoice-drawer-v2.e2e.mjs` (A2) cùng `.guide.mjs`/`.flows.mjs` (cột phải thu gọn, khung hai bên, thêm bước Hạch toán) và `classification-accounts-v2.e2e.mjs` (D4 phải mở tab Hạch toán trước khi tìm tài khoản).
- [x] **4.1.2 Tài liệu.** Skill `erp-invoice`, `erp-e2e-playwright`, chạy `/sync-agents`. AFFiNE không có note về drawer này.

## Kiểm tra

Chạy song song các phần không phụ thuộc nhau:

- `bunx vitest run src/v2/core/invoices src/v2/modules/invoices-finance`
- `bunx tsc --noEmit`, eslint và prettier trên file đổi, rồi `/erp-local-changes-audit`
- `invoice-drawer-v2.e2e.mjs` trên `erp_demo`, web 5172 và API 10002 đang chạy của anh. Kiểm thêm: gập khung thì cả hai bên ẩn; nút cột phải có ở Tài liệu & PDF và bấm mở được; hóa đơn chưa hạch toán có tài khoản dự kiến ở tab Hạch toán, không còn ở cột phải; điện thoại không tràn ngang.
- `classification-accounts-v2.e2e.mjs` có ghi dữ liệu: xác nhận lại tên DB và đọc phần tự dọn trước khi chạy.
- Nhìn từng ảnh rồi gửi lại link trang `invoice-drawer-guide`.

## Ngoài phạm vi

- Cách hạch toán, quy tắc tài khoản, API; màn V1; khối tài khoản dự kiến ở drawer dòng tiền.
- Commit, push và xóa trang demo cũ `plan-invoice-drawer-layout`: anh chưa trả lời nên em chưa làm. Duyệt plan này không tính là đồng ý ba việc đó; làm xong em hỏi lại để commit gộp cả hai đợt.

Plane: KINDU-6507 (task 6508 đến 6513), cycle 2026-12-29. Duyệt: anh duyệt plan ngày 2026-12-27.
