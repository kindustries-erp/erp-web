# Chế độ xem và hàng bộ lọc cho Sao kê & sổ quỹ, hàng bộ lọc cho Hóa đơn V2

Track: N/A (hai module đã ở V2) · Structure: `/erp-ui-structure` + `/standardize-table`
Repo: chỉ `erp-web`, nhánh `erp-master`. Không sửa API, không migration, không ghi dữ liệu nghiệp vụ
Demo: Task 0.1.1 (plan mode chặn ghi file nên dựng ngay sau `OK`, dừng chờ anh duyệt hình)
Trang E2E: `e2e/.artifacts/statement-invoice-filter-row/index.html`
Consistency Check: đạt, trừ trang demo chưa có trước `OK`
Plane: tạo trên KINDU ngay sau `OK`, trước khi sửa file

## Context

Trang Phiếu dịch vụ garage đã có dropdown chế độ xem và hàng bộ lọc ghim ngay dưới tiêu đề. Hai trang kế toán chưa đồng bộ:

- **Sao kê & sổ quỹ** (`/cashflow-management`): bảng Sao kê hiện cả 17 cột cùng lúc, phải cuộn ngang. Chưa có chế độ xem. Ô chọn tài khoản nằm sâu trong ngăn Bộ lọc, nên đang lọc tài khoản nào thì nhìn bảng không biết.
- **Hóa đơn**: đã có ba chế độ xem ở "Theo hóa đơn", nhưng chưa có hàng bộ lọc.

Phần bảng dùng chung đã hỗ trợ sẵn cả hai tính năng, nên việc chính là khai báo cấu hình.

**Anh đã chốt**
1. Sao kê có 3 chế độ: Tổng quan, Đối soát hóa đơn, Tất cả cột.
2. Sao kê ghim sẵn: Tài khoản, Ngày, Mục đích, Cấn trừ. Không lọc sẵn tháng.
3. Hóa đơn: hàng bộ lọc có ở cả ba cách xem (Theo hóa đơn, Theo dòng hàng, Theo mặt hàng), cả Mua vào và Bán ra.

## 🔎 Tiền lệ trên Plane

Không có việc trùng. Tạo mới, liên kết KINDU-6578 (hàng bộ lọc ghim garage) và KINDU-6328 (ba chế độ xem của trang Hóa đơn). Liên quan: KINDU-6905 (chip từ khóa, thông báo 0 dòng) đã xong code nhưng **chưa commit**. Hai trang này sẽ có luôn chip từ khóa của việc đó.

## 💡 Sau khi làm thì khác gì

```
Sao kê     [Tìm kiếm…]                    [Tổng quan ▾] [Bộ lọc] …
[Tài khoản: Tất cả ▾] [Ngày: Tất cả ▾] [Mục đích: Tất cả ▾] [Cấn trừ: Tất cả ▾]

Hóa đơn    [Tìm kiếm…]                    [Tổng quan ▾] [Bộ lọc] …
[Theo hóa đơn | Theo dòng hàng | Theo mặt hàng] [Ngày lập ▾] [Trạng thái HĐ ▾] [Hạch toán ▾]
```

Ví dụ: kế toán cần tìm khoản thu tháng 12 chưa cấn hóa đơn của một tài khoản. Hiện nay phải mở ngăn Bộ lọc, chọn ba điều kiện rồi cuộn ngang tới cột Chưa cấn. Sau khi làm thì chọn ba nút trên hàng bộ lọc và chuyển sang "Đối soát hóa đơn", cột Hóa đơn, Cấn trừ, Chưa cấn nằm cạnh Số tiền.

### Cột của từng chế độ xem (Sao kê)

| Chế độ | Cột hiện, theo thứ tự |
| :--- | :--- |
| Tổng quan | Ngày, Ngân hàng, Số tài khoản, Số tham chiếu, Diễn giải, Số tiền, Số dư, Đối tác, Mục đích |
| Đối soát hóa đơn | Ngày, Số tài khoản, Số tham chiếu, Diễn giải, Đối tác, Số tiền, Trạng thái hóa đơn, Hóa đơn, Liên kết, Cấn trừ, Chưa cấn |
| Tất cả cột | 17 cột, thứ tự như hiện nay |

Sổ quỹ dùng cùng ba chế độ; cột Sổ quỹ thay cho Ngân hàng và Số tài khoản. Mỗi tab nhớ chế độ xem riêng.

## 📝 Spec

| AC | Nội dung | Task |
| :--- | :--- | :--- |
| AC-1 | Tab Sao kê và Sổ quỹ có dropdown 3 chế độ, đúng cột ở bảng trên; tải lại trang vẫn nhớ; tạo được chế độ riêng | 1.1.1, 1.1.2 |
| AC-2 | Người chưa chỉnh cột mở ra thấy Tổng quan. Người đã tự ẩn hoặc sắp cột thì mở ở "Tất cả cột" và giữ nguyên phần đã chỉnh | 1.1.2 |
| AC-3 | "Đặt lại cột" đưa bảng về đúng cột của chế độ đang chọn | 1.1.1 |
| AC-4 | Sao kê ghim sẵn Tài khoản (hoặc Sổ quỹ), Ngày, Mục đích, Cấn trừ. Ô tài khoản luôn ở đầu hàng, không còn trong ngăn Bộ lọc; link `?bankAccount=`, `?cashBook=` vẫn chạy | 1.2.1 |
| AC-5 | Đổi tài khoản khi ở trang 2 trở đi thì về trang 1, giữ bộ lọc cột và từ khóa | 1.2.1 |
| AC-6 | Theo hóa đơn ghim Ngày lập, Trạng thái HĐ, Hạch toán; Theo dòng hàng ghim Ngày lập, Trạng thái HĐ; Theo mặt hàng ghim Ngày HĐ gần nhất | 2.1.1 |
| AC-7 | Nút ba cách xem, nút xuất Excel, ghi chú hóa đơn đã loại vẫn hiện đủ, không đẩy vỡ hàng ở 1440px và 390px | 2.1.2 |
| AC-8 | Ghim, bỏ ghim được nhớ theo người dùng; nền sáng, tối, VI, EN đều đúng | 1.2.1, 2.1.1, 3.1.1 |

**Ngoài phạm vi**
- Trang Thu chi garage, Công nợ, tab Hóa đơn nháp.
- Chế độ xem cho Theo dòng hàng, Theo mặt hàng.
- Gợi ý trong popup lọc theo tài khoản đang chọn: API chưa nhận tham số này.
- Dropdown chế độ xem trên điện thoại: bảng V2 vốn bỏ ở mobile; thẻ mobile giữ nguyên nội dung hiện nay.

## 🏛️ Thiết kế

- **Chế độ xem Sao kê** theo mẫu có sẵn của Hóa đơn (`invoiceColumns.views.ts`): hàm `applyCashflowViewLayout(columns, view)` sắp thứ tự và đặt `defaultHidden`, còn item của dropdown mang `columns: { visibility: {}, order: [] }`. Cách này giúp "Đặt lại cột" về đúng chế độ, điều mẫu của garage không làm được. Không đổi `mobileSlot`.
- **Chế độ ban đầu**: hook mới `useCashflowManagementViews` đọc `readV2ViewState(tableId, v2ViewPresetStorage)` (chế độ tự tạo thì lấy `baseKey`). Chưa từng chọn mà đã lưu `order` hoặc `visibility` thì là `ALL_COLUMNS`, còn lại là `OVERVIEW`.
- **Ô tài khoản** không phải cột nên không ghim được như bộ lọc cột. Chuyển từ `filterPanel.extraContent` sang `table.toolbarExtra`, đứng đầu hàng. `CashflowManagementAccountFilter` đổi sang bố cục ngang, vẫn dùng `V2Combobox`, giữ `aria-label`.
- **Hàng bộ lọc**: `filterPanel: { pinnable: true, defaultPinnedKeys: [...] }`, giống `garageCasesTab.toolbar.ts`. Bảng tự lưu qua `viewPresetStorage`; hai tab dòng hàng và mặt hàng khai thêm trường này cho rõ.
- **Trang Hóa đơn**: `InvoiceViewSwitch` đi qua `note`, nên tự thành phần đầu hàng. Class `w-full` của nó nằm trong khung `shrink-0` cần chỉnh ở mobile. Ghi chú dài có thể đẩy bộ lọc xuống dòng hai ở 1440px; trang demo sẽ cho thấy, nếu xấu thì ghi chú xuống sau bộ lọc.
- **Rollback**: revert commit. Tùy chỉnh đã lưu của người dùng không bị sửa.

## 📋 Task (31/12/2026)

`S` = `erp/erp-web/src/v2/modules/cashflow-vouchers-management` · `I` = `erp/erp-web/src/v2/modules/invoices-finance`

**Phase 0: Demo**
- [ ] **0.1.1** `e2e/.artifacts/plan-statement-invoice-filter-row/index.html`: ảnh hiện tại cạnh mô phỏng bấm được của hai trang, 1440px và 390px, sáng và tối, số liệu thật làm mờ. DoD: tự soát đạt, gửi link `http://100.75.67.115:5173/...`. **Dừng chờ anh duyệt hình.**

**Phase 1: Sao kê & sổ quỹ**
- [ ] **1.1.1** `S/components/organisms/cashflow-management-table/cashflowManagement.views.ts` (kèm test): enum chế độ, thứ tự và cột ẩn cho BANK, CASH. DoD: test đủ hai nguồn và ba chế độ, không rơi cột nào. Verify: `bunx vitest run cashflowManagement.views`
- [ ] **1.1.2** `S/pages/cashflow-management-list/useCashflowManagementViews.ts` (kèm test), nối vào `useCashflowManagementTableConfig.ts`; nhãn VI và EN trong `S/locales/`. DoD: test ba trường hợp mở lần đầu của AC-2 và chế độ tự tạo. Verify: `bunx vitest run useCashflowManagementViews`
- [ ] **1.2.1** `CashflowManagementListPage.tabs.tsx` (thêm `viewModes`, `filterPanel`, `toolbarExtra`), `CashflowManagementListPage.hook.ts`, `CashflowManagementAccountFilter.tsx` kèm test và story. Hai file trang đang 156 và 173 dòng, tách phần toolbar ra `cashflowManagementList.toolbar.tsx` để không quá 180. Verify: `bunx vitest run src/v2/modules/cashflow-vouchers-management`

**Phase 2: Hóa đơn**
- [ ] **2.1.1** Khai ghim ở `I/pages/InvoiceShapePage.tabs.tsx`, `useInvoiceLinesTabs.tsx`, `invoiceItemsTab.tsx`; khóa ghim đặt ở `InvoiceShapePage.constants.ts`. DoD: test kiểm mỗi khóa ghim có cột lọc tương ứng ở cả IN và OUT. Verify: `bunx vitest run src/v2/modules/invoices-finance/pages`
- [ ] **2.1.2** Bố cục `I/components/organisms/invoice-view-switch/InvoiceViewSwitch.tsx` theo hình đã duyệt. Verify: test của component, `bunx tsc --noEmit`

**Phase 3: QC**
- [ ] **3.1.1** E2E mới `e2e/statement-invoice-filter-row.e2e.mjs` dùng `flow-page.mjs`, tài khoản `ai-test-*`, trên `erp_demo` (kiểm `current_database()` trước). Chạy lại `cashflow-management-v2`, `invoices-finance-table`, `invoice-lines`, `invoice-items`, `garage-cases-pinned-filters`; script nào có ghi dữ liệu thì em báo trước khi chạy.
- [ ] **3.1.2** Cập nhật skill `cashflow-vouchers-management`, `erp-invoice`, `erp-e2e-playwright`, `v2-table.md` mục 16; note AFFiNE nếu có; chạy `/sync-agents`.
- [ ] **3.1.3** `/erp-local-changes-audit`, sửa hết FAIL. **Commit và push chỉ khi anh yêu cầu**, tách riêng commit của KINDU-6905 và việc này. Greenway, Klotus không nằm trong đợt này.

## Kiểm tra cuối

1. Mở Sao kê bằng tài khoản chưa chỉnh cột: thấy Tổng quan, 9 cột, bốn bộ lọc dưới tiêu đề.
2. Chọn tài khoản, Ngày tháng 12, Cấn trừ "Chưa cấn", đổi sang Đối soát hóa đơn, tải lại: chế độ xem và điều kiện còn nguyên.
3. Từ biểu đồ ở Tổng quan bấm vào một tài khoản: bảng mở ra, ô tài khoản hiện đúng tên.
4. Hóa đơn mua vào: lọc Trạng thái HĐ trên hàng bộ lọc, đổi qua ba cách xem, sang Bán ra; hàng bộ lọc luôn có.
5. Bỏ ghim một bộ lọc rồi tải lại: vẫn bỏ ghim.

## Cần anh lưu ý

Người chưa từng chỉnh cột sẽ thấy bảng Sao kê còn 9 cột thay vì 17. Muốn xem đủ thì chọn "Tất cả cột", hệ thống nhớ cho lần sau.

## ⏸️ Session Checkpoint
- **Active Task**: chưa bắt đầu. Sau `OK`: lưu plan vào `.agents/plans/statement-invoice-filter-row/implementation_plan.md`, tạo Plane, rồi làm 0.1.1.
