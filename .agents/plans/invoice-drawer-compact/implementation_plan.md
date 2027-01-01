# Drawer hóa đơn V2: khối hai bên gọn, giữ cột phải, bớt cuộn tab Chứng từ liên kết (erp-web)

Track: V2 (đã là module V2) · Structure: `/erp-ui-structure` + `/standardize-drawer` · Branch: `erp-master` · Không đổi DB, API
Demo: chưa có trang HTML, vì plan mode chặn ghi file. Bố cục xem ở hình chữ bên dưới; anh muốn xem trang trước khi duyệt thì từ chối plan và báo em dựng.
Trang E2E: `e2e/.artifacts/invoice-drawer-guide/index.html` (cập nhật trang đang có)
Plane: KINDU-6758 (task KINDU-6759 → KINDU-6768)

## Context

Drawer hóa đơn ở `/invoices-finance` có ba điểm khó dùng:

1. **Bên bán, Bên mua**: tab Chi tiết dùng `InvoicePartiesSection`, tab "Chi tiết theo Khách hàng/Nhà cung cấp" dùng `InvoicePartnerInfoView`. Hai giao diện khác nhau cho cùng dữ liệu; tên và địa chỉ dài thì xuống hàng, khối theo đối tác tốn chỗ vì hiện cả dòng `—`.
2. **Tài liệu & PDF mất cột phải**: không phải lỗi ngẫu nhiên. `InvoiceShapeDetailDrawer.hook.ts` có state riêng `documentsSideCollapsed`, mặc định thu gọn (chốt ở KINDU-6496). Lần này đổi lại quyết định đó.
3. **Chứng từ liên kết cuộn nhiều**: xếp dọc sơ đồ (`h-[calc(100vh-275px)] min-h-[500px]`), Cấn trừ, rồi Liên kết tra cứu.

## Tiền lệ trên Plane

KINDU-6496 (Done, bố cục hiện tại), KINDU-5288 (Done, khung drawer), KINDU-5305 (tab con Chứng từ liên kết). Quyết định: tạo Story mới, ghi liên kết tới KINDU-6496.

## Anh đã chọn

- Chứng từ liên kết: nút chuyển 3 phần.
- Cột phải: luôn mở như tab khác, trạng thái thu gọn dùng chung giữa các tab con.
- Dòng không có dữ liệu: ẩn.

## Sau khi làm

```
[Chi tiết] [Chi tiết theo KH] [Lịch sử]
┌ BÊN BÁN & BÊN MUA ───────────────────────────┐ ┌ Giá trị & công nợ ┐
│ Bên bán    [Công ty mình]│ Bên mua [Khách hàng]│ │ ...               │
│ CÔNG TY CP ABC - CHI N…  │ CÔNG TY TNHH XYZ …  │ │                   │
│ MST 0101010101 ⧉         │ MST 0303030303 ⧉    │ ├ HĐ liên quan ─────┤
│ Địa chỉ 12 Phố Mẫu, Q…   │ Địa chỉ 34 Đường …  │ ├ Thông tin chung ──┤
└──────────────────────────────────────────────┘ │ (có ở mọi tab con)│
Dòng hàng | Hạch toán | Chứng từ liên kết | Tài liệu & PDF           │
( Sơ đồ ) ( Cấn trừ 2 ) ( Liên kết tra cứu 1 )   │                   │
[ chỉ một phần, sơ đồ cao vừa màn hình ]         └───────────────────┘
```

Ví dụ: mở hóa đơn có 2 khoản cấn. Hiện nay phải cuộn qua sơ đồ 600px mới tới Cấn trừ; sau khi làm chỉ bấm "Cấn trừ 2".

## Tiêu chí chấp nhận

| AC | Nội dung | Task |
| :-- | :-- | :-- |
| AC-1 | Hai tab dùng cùng `InvoicePartiesSection`; desktop mỗi thông tin đúng 1 hàng, bị cắt thì có `…` và AppTooltip hiện đủ | 3.1.1, 3.1.2 |
| AC-2 | Dòng trống bị ẩn; số tài khoản bên bán vẫn hiện khi có | 3.1.1 |
| AC-3 | Mở Tài liệu & PDF từ bất kỳ đâu, cột phải vẫn hiện; thu gọn thì mọi tab con cùng thu gọn | 3.2.1 |
| AC-4 | PDF không bị bóp nhỏ khi cột phải mở | 3.2.2 |
| AC-5 | Chứng từ liên kết chỉ hiện một phần mỗi lần; ở 1440×900 sơ đồ nằm trọn trong vùng nhìn thấy | 3.3.1–3.3.3 |
| AC-6 | Link cũ `tab=netoff` mở thẳng Cấn trừ; phiếu cấn đang nhập không mất khi đổi phần | 3.3.2 |

## Thiết kế

**Khối hai bên** (`core/invoices/components/organisms/invoice-parties/`)
- `invoiceParties.rule.ts`: thêm `bankAccount` lấy từ `sellerBank`.
- `InvoicePartiesSection.tsx`: tên, MST, địa chỉ, người mua, CCCD, tài khoản đều là một dòng. Dùng lại `useEllipsisTooltip` + `AppTooltip` (`shared/components/atoms/v2-tooltip`), tooltip chỉ mở khi chữ thật sự bị cắt. Tách `InvoicePartyLine.tsx`. Địa chỉ có nhãn.
- `InvoicePartnerPane` dùng `InvoicePartiesSection`; xóa `InvoicePartnerInfoView.tsx` và key i18n không còn nơi dùng.

**Cột phải** (`core/invoices/drawers/`)
- Bỏ `documentsSideCollapsed`, chỉ còn `sideCollapsed`. Bấm Sửa vẫn tự mở cột.
- Mobile giữ nguyên: tab tài liệu không kèm cột phải, trừ khi đang sửa.
- `V2AttachmentsPanel` biến thể PREVIEW (chỉ hóa đơn dùng): danh sách tệp và khung xem tự xuống dòng bằng `flex-wrap` theo bề rộng thật của khung, thay cho `lg:flex-row` theo màn hình.

**Chứng từ liên kết**
- Component mới `core/invoices/drawers/InvoiceLinkedPane.tsx`, dùng `V2TabBar` biến thể `SUB` có `badgeCount`. Không cấp phần nào thì ẩn nút đó; chỉ còn sơ đồ (403 cấn trừ) thì bỏ cả hàng nút.
- State `linkedView` (`diagram | netoff | links`) nằm ở `InvoiceShapeDetailDrawer.hook.ts`. `initialTab = "netoff"` thì mở Cấn trừ, bấm tab con thì mở Sơ đồ, sau đó nhớ phần đang xem. Không thêm `InvoiceDetailTabKey`, link cũ không đổi.
- `netoffTab` tách `content` thành phần cấn trừ và `links`, kèm số đếm. `InvoiceDrawerNetoffTab` tách làm hai component.
- Nút "Cấn trừ" ở footer chỉ hiện khi đang ở phần Cấn trừ, vì hộp xác nhận nằm trong `NetoffPanel`. Đang có phiếu nháp thì nút phần Cấn trừ có chấm báo; cảnh báo khi đóng drawer giữ nguyên.
- `V2DocumentTraceability` thêm prop tùy chọn `heightClassName`, mặc định như cũ nên garage, sao kê, dòng tiền không đổi. Hóa đơn truyền chiều cao dạng `clamp(360px, 100vh − phần trên, 720px)`, chốt số khi đo trên trình duyệt. Bỏ khung `DrawerSection` quanh sơ đồ vì nút đã là tiêu đề.

## Cần anh lưu ý khi duyệt

- **Điện thoại**: AppTooltip tắt trên mobile, nếu cắt chữ thì không xem được phần còn lại. Em giữ cho xuống hàng ở mobile, chỉ ép 1 hàng từ tablet trở lên.
- Ở 1440px, mở cột phải làm khung PDF hẹp đi khoảng 320px so với hiện nay. Cần xem rộng thì bấm nút thu gọn.

## Ngoài phạm vi

Bố cục bên trong `NetoffPanel` (dùng chung với dòng tiền), drawer V1, API, các tab Dòng hàng, Hạch toán, Lịch sử.

## Task Breakdown

Thư mục gốc `erp/erp-web/src/v2/`. Ngày: 2026-12-30 → 2026-12-31. Runner: Main Agent.

**3.1 Khối hai bên**
- [x] **3.1.1** Rule và `InvoicePartiesSection` một hàng, tooltip, ẩn dòng trống. DoD: AC-1, AC-2; có test cho tài khoản ngân hàng, dòng trống, chữ bị cắt; cập nhật story. Verify: `bunx vitest --run src/v2/core/invoices/components/organisms/invoice-parties`
- [x] **3.1.2** `InvoicePartnerPane` dùng chung khối, xóa `InvoicePartnerInfoView`. Verify: `bunx vitest --run src/v2/core/invoices/drawers/InvoiceShapeDetailDrawer.test.tsx`

**3.2 Tài liệu & PDF**
- [x] **3.2.1** Bỏ `documentsSideCollapsed`; viết lại test "cột phải thu gọn sẵn" theo AC-3. Verify: như 3.1.2
- [x] **3.2.2** Bố cục PREVIEW tự xuống dòng. Verify: `bunx vitest --run src/v2/shared/components/organisms/v2-attachments-panel`

**3.3 Chứng từ liên kết**
- [x] **3.3.1** Prop `heightClassName` cho sơ đồ, kèm test mặc định không đổi. Verify: `bunx vitest --run src/v2/shared/components/organisms/v2-document-traceability/components/document-traceability`
- [x] **3.3.2** `InvoiceLinkedPane` + `linkedView` + footer, i18n VI/EN, test và story. DoD: AC-5, AC-6. Verify: `bunx vitest --run src/v2/core/invoices/drawers`
- [x] **3.3.3** Module: tách `InvoiceDrawerNetoffTab`, nối `InvoiceDrawerWithNetoff`, `InvoiceTraceabilityPanel`. Verify: `bunx vitest --run src/v2/modules/invoices-finance/drawers`

**4.1 QC**
- [x] **4.1.1** Sửa kỳ vọng cũ trong E2E: `invoice-drawer-v2.e2e.mjs`, `invoice-drawer-v2.guide.mjs` (G5, G5b đang đòi cột phải thu gọn), `invoice-drawer-v2.flows.mjs`, và `invoice-adjusted-value-v2.e2e.mjs` (thêm bước bấm Cấn trừ).
- [x] **4.1.2** Chạy E2E, soát từng ảnh, xuất trang hướng dẫn.
- [x] **4.1.3** Cập nhật skill `modules/erp-invoice/SKILL.md` (mục Drawer, dòng về `documentsSideCollapsed`), chạy `/sync-agents`, chạy `/erp-local-changes-audit`. AFFiNE: tìm "invoice" không thấy note của module này, sẽ ghi rõ trong báo cáo.

Không commit hay push khi anh chưa yêu cầu.

## Kiểm chứng cuối

1. `bun run type:check`, eslint trên file đã sửa, các lệnh vitest ở trên.
2. Xác nhận tên DB bằng `SELECT current_database();` (E2E dùng dữ liệu mẫu trên `erp_demo`, không chạy trên production). Khởi động lại API 10002 và web 5172 theo skill `erp-e2e-playwright`, rồi chạy `bun run e2e:invoice-drawer` và `bun run e2e:invoice-adjusted-value` (script này có ghi dữ liệu cấn trừ thử).
3. Đo trên trình duyệt ở 1440×900, 1920×1080 và 390px, nền sáng và tối:
   - mỗi dòng của hai bên cao đúng một hàng, rê chuột vào chữ bị cắt thì hiện đủ;
   - cột phải còn nguyên khi chuyển qua cả bốn tab con;
   - sơ đồ không vượt vùng nhìn thấy, đổi phần không mất phiếu cấn đang nhập.
4. Mở sơ đồ ở drawer phiếu dịch vụ garage và drawer dòng tiền để chắc chiều cao không đổi.

Consistency Check: đạt, trừ trang demo HTML (lý do ở đầu plan).

## Session Checkpoint

- Xong toàn bộ task (2026-12-30). Vitest 885 đạt, type/eslint/prettier đạt, E2E invoice-drawer và invoice-adjusted-value đạt trên `erp_demo`.
- Chưa commit, chưa push: chờ anh yêu cầu.
