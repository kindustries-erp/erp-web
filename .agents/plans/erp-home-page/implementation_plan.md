# Trang chủ ERP: sơ đồ quy trình toàn hệ thống, bấm là đi tới trang (erp-web)

Track: V2, module mới · Structure: `/erp-ui-structure` (page chuẩn, tách desktop/mobile) · Nhánh: `erp-master`
Plane: không theo dõi (phiên này không có công cụ Plane) · API và DB: không đổi

## Context
Hiện đăng nhập xong, người dùng vào thẳng trang đầu tiên được phân quyền (mỗi người một trang), không có chỗ nào cho thấy các phân hệ nối với nhau ra sao. Trang chủ mới hiện một sơ đồ quy trình của toàn bộ ERP; bấm vào thẻ nào thì mở trang đó.

Bạn đã chọn:
- **Phạm vi:** toàn bộ menu. Chỗ có hai bản thì admin tới bản v2, người khác tới bản đang dùng.
- **Trang mặc định:** tất cả người dùng (đăng nhập, địa chỉ gốc, bấm logo). Tab đang mở dở vẫn mở lại như cũ.
- **Không có quyền:** thẻ hiện mờ, có khóa, không bấm được.

## Spec

| AC | Nội dung | Task | Kiểm chứng |
|---|---|---|---|
| AC-1 | Sơ đồ có đủ mọi mục menu, mỗi mục đúng một thẻ (cặp v1/v2 gộp một thẻ) | 2.1.1 | spec đối chiếu `V2_SHELL_SECTIONS` |
| AC-2 | Bấm thẻ mở đúng trang; Ctrl+bấm mở tab trình duyệt mới; Tab + Enter dùng được | 1.2.1, 2.2.1 | spec, trình duyệt |
| AC-3 | Admin tới bản v2, người khác tới bản đang dùng | 2.1.2 | spec hook |
| AC-4 | Không đủ quyền: mờ, có khóa, không bấm được, trình đọc màn hình đọc được lý do | 1.2.1, 2.1.2 | spec |
| AC-5 | Đăng nhập, `/`, logo đều vào `/home`; tab cũ và `?redirect=` giữ nguyên | 1.1.2, 3.1.1 | spec landing, trình duyệt |
| AC-6 | Tài khoản chưa có quyền nào vẫn thấy 403 như hiện nay | 1.1.2 | spec |
| AC-7 | Chữ đọc được ngay khi mở trên laptop, không phải phóng to | 1.2.2 | ảnh chụp 1366, 1920 |
| AC-8 | Mobile: danh sách theo phân hệ, vùng chạm ≥ 44px | 2.2.2 | spec, ảnh chụp 390 |
| AC-9 | VI/EN, sáng/tối; sơ đồ garage và mua hàng không đổi hành vi | 1.2.1, 3.2.1 | spec cũ, ảnh chụp |

Ngoài phạm vi: số liệu (KPI) trên thẻ, xuất PNG/PDF trang chủ, ẩn/hiện thẻ theo người dùng, `/v2` (V2WelcomePage).

## Thiết kế

### Bố cục sơ đồ
Hàng là phân hệ (đúng tên và thứ tự trong menu), cột là giai đoạn. Garage, Kế toán và Hệ thống mỗi phân hệ chiếm hai hàng. `→` là trang dành cho admin.

| Phân hệ | Danh mục & thiết lập | Yêu cầu & chứng từ | Xử lý | Kết quả | Theo dõi & báo cáo |
|---|---|---|---|---|---|
| Bán hàng | Khách hàng → v2 | Đơn bán hàng | | Sau bán hàng | Báo cáo bán hàng |
| Mua hàng | Nhà cung cấp → v2 | Mua hàng | | | Báo cáo mua hàng |
| Kho | | | Chứng từ kho | Tồn kho, Theo dõi hàng hóa (một thẻ sang ô trống nếu chật) | Tổng quan kho |
| Sản xuất | Định mức BOM | | Lệnh sản xuất | Thành phẩm | |
| Garage 1 | Khách hàng garage | Hoạt động garage → v2 | Thu chi garage → v2 | Công nợ garage | Chăm sóc khách Zalo (admin) |
| Garage 2 | Danh mục hàng | Mua hàng Garage | Chứng từ kho Garage | Tồn kho Garage | Chi phí vận hành → v2 |
| VinFast | | | | Phụ tùng VinFast | |
| Kế toán 1 | Hệ thống tài khoản | Hóa đơn → v2 | Dòng tiền → v2 | Công nợ theo đối tượng | Chi phí vận hành (admin) |
| Kế toán 2 | Quy tắc hạch toán | | | Nhật ký chung → v2 | |
| Quản trị | Nhân sự | Tệp đính kèm | | | Tổng quan Quản trị (admin) |
| Cá nhân | | Khoản vay & dòng tiền | Bảng tính cá nhân | | |
| Hệ thống | Hai hàng, 10 thẻ: người dùng, phân quyền, nhật ký hoạt động → v2, hộp thư (admin), chi nhánh, ngân hàng, quỹ, thẻ, trường tùy chỉnh, cấu hình tiếp nhận xe (admin) | | | | |

### Mũi tên
Chỉ vẽ quan hệ có thật trong mã `erp-api`, không vẽ theo suy đoán:

| Luồng | Mũi tên | Căn cứ |
|---|---|---|
| Bán hàng | Khách hàng → Đơn bán → Chứng từ kho; Đơn bán → Hóa đơn | `erp_goods_issue.sales_order_id`, `erp_invoice.sales_order_id` |
| Mua hàng | NCC → Mua hàng → Chứng từ kho; Mua hàng → Hóa đơn | `erp_goods_receipt.purchase_order_id`, `erp_invoice.purchase_order_id` |
| Sản xuất | BOM → Lệnh sản xuất → Chứng từ kho; Lệnh → Thành phẩm | `production_order_id` ở phiếu nhập, phiếu xuất, serial |
| Kho | Chứng từ kho → Tồn kho | `inventory-core` |
| Garage | Hoạt động → Công nợ → Thu chi; Mua hàng Garage → Chứng từ kho Garage → Tồn kho Garage; Hoạt động → Hóa đơn | sơ đồ garage và mua hàng đang chạy, `case-invoice-link-garage` |
| Tài chính | Hóa đơn → Công nợ đối tượng; Dòng tiền → Hóa đơn (đối trừ); Hóa đơn, Dòng tiền → Nhật ký chung; Quy tắc hạch toán → Nhật ký chung | `cashflow-invoice-link`, `posting-flow-finance` (hai adapter) |
| VinFast | Hóa đơn → Phụ tùng VinFast | `vinfast-parts-ledger.invoice_id` |

Mỗi luồng có màu riêng và chọn được ở ô "Luồng" trên thanh công cụ để làm nổi (tính năng sẵn có). Task 2.1.1 đọc lại luồng ghi dữ liệu của từng mũi tên trước khi chốt; mũi tên nào không xác minh được thì bỏ và báo lại.

### Điều hướng và quyền
```mermaid
graph LR
  Menu["V2_SHELL_SECTIONS: quyền, adminOnly, nhãn, icon"] --> Hook["useErpHomeCards"]
  Data["erpHomeCanvas.data: vị trí, mũi tên, pageKey, adminPageKey"] --> Hook
  Auth["Quyền + email + đăng nhập hộ"] --> Hook
  Hook --> D["Desktop: WorkflowCanvas"]
  Hook --> M["Mobile: danh sách theo phân hệ"]
  D & M -->|"onNavigate(pageKey)"| App["App.tsx → useAppStore.navigate"]
```

- **PageKey mới `home`, đường dẫn `/home`.** Không dùng lại `dashboard`: trong mã hiện nay nó là giá trị báo "không có trang nào được phép", bị loại khỏi tab và điều hướng.
- **Một hàm chọn trang đích `resolveLandingPage`**, đặt cạnh `resolveFirstPermittedPage`: còn ít nhất một trang được phép thì trả `home`, không thì trả `dashboard` để giữ nguyên màn 403 và lúc chờ tải quyền. `resolveFirstPermittedPage` phải bỏ qua mục `home`, vì mục này không yêu cầu quyền.
- **Quyền không khai báo lại.** Thẻ chỉ ghi `pageKey`; quyền, nhãn và icon đọc từ menu, nên đổi menu thì trang chủ đổi theo. Module nhận cấu hình menu qua lớp ghép `src/v2/app/composition`, không import ngược.
- Mục cá nhân bị khóa khi đang đăng nhập hộ, giống menu. Thẻ khóa chỉ là gợi ý giao diện; API vẫn kiểm tra quyền như cũ.

### Mở rộng khung sơ đồ dùng chung (`src/v2/core/workflow`)
Các phần thêm đều tùy chọn; drawer garage và mua hàng không truyền thì chạy y như cũ (bấm thẻ là làm nổi).
- `cardActions`: theo id thẻ, gồm `href`, `onActivate`, hoặc `locked` + lý do. Thẻ mở được là liên kết thật; thẻ khóa mờ và có icon khóa.
- `fit="width"`: sơ đồ cao 13 hàng nên nếu co vừa khung thì chữ quá nhỏ. Chế độ này vừa theo chiều ngang, có mức phóng tối thiểu, bắt đầu từ trên cùng, cuộn dọc như trang bình thường. Nút "Vừa khung" vẫn xem được toàn cảnh.

## User Review Required
- **Mọi người sẽ đổi trang đầu tiên sau đăng nhập**, ví dụ nhân viên garage trước vào thẳng Hoạt động garage, nay vào Trang chủ rồi bấm thêm một lần.
- **Bắt đầu hoặc thoát đăng nhập hộ cũng về Trang chủ**, vì dùng chung cách chọn trang.

## Open Questions
Không còn câu hỏi chặn.

## Task Breakdown
Main Agent làm tuần tự trong `erp-web`. Mỗi task chạy spec của mình; tsc và eslint chạy ở cuối mỗi nhóm.

### 0. Việc còn chờ từ lượt trước
- [x] **0.1.1 Push `4d1bba71` (giảm dung lượng PDF)**: chỉ khi CI của `c906f485` xanh. Remote đã có thêm 1 commit nên `git pull --rebase` trước, rồi push và theo dõi CI. CI đỏ thì không push, báo lỗi. Commit trang chủ tách riêng.

### 1. Nền tảng
#### 1.1 Trang và điều hướng
- [x] **1.1.1 PageKey `home`** (P0)
  - Files: `src/shared/types/index.ts`, `src/shared/utils/pageUrl.ts` (kèm spec)
  - DoD: `/home` ↔ `home` hai chiều.
- [x] **1.1.2 Chọn trang đích** (P0)
  - Files: `navigation/defaultPermittedPage.ts`, `defaultPermittedPage.test.ts`
  - DoD: có quyền → `home`; không quyền → `dashboard`; các test cũ vẫn đạt.
- [x] **1.1.3 Mục "Trang chủ" đầu menu** (P0)
  - Files: `v2ShellNavigation.config.ts`, hai danh sách song song `useV2AdaptedNavSections.ts` và `useNavItems.tsx`; locale nav, breadcrumb VI/EN và tiêu đề tab (`appStore/constants.ts`, `useV2AdaptedTabs.ts`)
  - DoD: menu, tìm kiếm nhanh, breadcrumb, tab đều hiện "Trang chủ"/"Home"; menu mobile không mất mục ghim sẵn có.

#### 1.2 Khung sơ đồ
- [x] **1.2.1 Thẻ điều hướng và thẻ khóa** (P0)
  - Files: `[NEW] WorkflowCardAction.tsx` (+ spec, stories), `WorkflowNodeCard.tsx`, `canvasNodes.ts`, truyền qua `useWorkflowGraph.ts` và `WorkflowCanvas.tsx`
  - DoD: AC-2, AC-4; toàn bộ spec cũ của `core/workflow` đạt mà không phải sửa.
- [x] **1.2.2 Vừa theo chiều ngang** (P0)
  - Files: `WorkflowCanvasFit.tsx`, `WorkflowCanvas.tsx`
  - DoD: AC-7; kéo, phóng to, toàn màn hình vẫn chạy.

### 2. Module `src/v2/modules/erp-home/`
#### 2.1 Dữ liệu
- [x] **2.1.1 Dữ liệu sơ đồ** (P0)
  - Files: `[NEW] data/erpHomeCanvas.data.ts`, `erpHomeCanvas.spec.ts`, locale VI/EN
  - DoD: spec chặn các lỗi: mục menu thiếu thẻ, thẻ trỏ trang không có, hai thẻ chồng nhau, mũi tên trỏ thẻ không có, thiếu khóa dịch.
- [x] **2.1.2 `useErpHomeCards`** (P0)
  - Files: `[NEW] hooks/useErpHomeCards.ts`, spec
  - DoD: đúng trang đích và trạng thái khóa cho admin, nhân viên, đăng nhập hộ. Dùng lại `hasV2Permission`, `isAdminEmail`.

#### 2.2 Giao diện
- [x] **2.2.1 Page và bản desktop** (P0)
  - Files: `[NEW] pages/ErpHomePage.tsx`, `.desktop.tsx`, `.type.ts`, spec, stories
  - DoD: bọc `V2PageLayout`, sơ đồ chiếm hết phần còn lại của trang.
- [x] **2.2.2 Bản mobile** (P0)
  - Files: `[NEW] pages/ErpHomePage.mobile.tsx`, spec
  - DoD: nhóm theo phân hệ, có ô tìm, thẻ khóa giống desktop. Dùng lại `V2SearchInput`, `V2EmptyState`.

### 3. Ghép và kiểm tra
- [x] **3.1.1 Ghép vào app** (P0)
  - Files: `src/App.tsx` (trang, preload, logo, các chỗ chọn trang mặc định), `authStore.ts` (3 chỗ), `getFirstPermittedPage.ts`, `[NEW]` lớp ghép trong `src/v2/app/composition`
  - DoD: AC-5, AC-6; spec `appStore`, `shellFallback`, `useEnsureActiveTab`, `V2ShellLayout` đạt.
- [x] **3.2.1 Kiểm tra trên trình duyệt** (P0): E2E 19/19 với API giả lập. Chưa thử: API thật, bắt đầu và thoát đăng nhập hộ, Ctrl+bấm, sơ đồ mua hàng (ba mục sau chỉ có unit test).
- [x] **3.2.2 Module Skill** (P1): skill `erp-home` (thêm mục menu thì phải thêm thẻ). Chưa chạy `/sync-agents` vì không tìm thấy script trên máy, nên `module-map.md` chưa có mục này.
- [ ] **3.2.3 Final Gate** (P0): `/erp-local-changes-audit`; chỉ commit và push khi bạn yêu cầu, sau đó xác nhận CI xanh.

## Kiểm thử cuối
1. `bunx vitest run` cho `src/v2/modules/erp-home`, `src/v2/core`, `src/v2/modules/garage-workflow`, `src/core`, `src/modules/auth`, `src/v2/app`, `src/shared/utils`; `bunx tsc --noEmit`; eslint trên các file đã sửa.
2. Trình duyệt, ba vai: admin, nhân viên một phân hệ, tài khoản không có quyền. Nếu API cổng 3000 không chạy thì giả lập phản hồi ở trình duyệt và ghi rõ phần nào chưa thử với API thật.
3. Đăng nhập mới, đăng nhập với `?redirect=`, tải lại khi còn tab cũ, bấm logo, thoát đăng nhập hộ.
4. Bấm từng thẻ: đúng trang, không 404, quay lại được bằng nút Back.
5. Ảnh chụp 1366, 1920 và 390; sáng và tối; VI và EN.
6. Mở lại sơ đồ garage và mua hàng: bấm thẻ vẫn là làm nổi, xuất PDF vẫn được.

Rollback: revert commit. Tab `home` còn lưu trong trình duyệt sẽ trỏ tới trang không có; người dùng đóng tab đó là xong.

## Tiền lệ và nhất quán
- Plane: chưa quét được tiền lệ vì không có công cụ.
- Dùng lại khung sơ đồ và dark theme vừa làm, cách tách page giống `admin-dashboard`, cách chia lưới giống `garage-workflow/endUserCanvas.data.ts`.

## Session Checkpoint
- Active Task: 3.2.3, đã audit và sửa 2 lỗi, chưa commit
- Tiếp theo: chờ người dùng yêu cầu commit và push, sau đó xác nhận CI
