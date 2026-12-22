---
name: home
description: Module tri thức Trang chủ ERP (/) trong erp-web V2 gồm bản đồ phân hệ kiểu MISA AMIS nâng tầm (HomeEcosystemChart), quy trình 5 giai đoạn hòa vào trang (HomeFlowStepper, HomeLaneList), tìm kiếm không dấu, bấm thẻ mở trang, menu chuột phải, drawer hướng dẫn 47 thẻ, tải PDF, thẻ khóa theo quyền, bản v2 cho admin, danh sách mobile và cách chọn trang đích sau đăng nhập (resolveLandingPage).
---

# Trang chủ ERP (`src/v2/modules/home`)

## 1. Vai trò

- PageKey `home`, URL mặc định `/` (giữ alias `/home` cũ tự chuẩn hóa về `/`). Đăng nhập và bấm nút Trang chủ đều về `/`.
- Desktop: giao diện **hòa vào trang (`page-native`)** bên trong `V2PageLayout`, hỗ trợ chuyển đổi 2 chế độ qua `useHomeViewMode` (`HomeViewMode.HUB` mặc định ↔ `HomeViewMode.CANVAS`, lưu `localStorage`):
  - **Bản đồ tổng quan (`HomePageDesktop`)**:
    - `HomeToolbar`: pill lọc luồng nghiệp vụ (`Tất cả phân hệ` + 5 luồng), ô tìm kiếm không dấu, nút **Sơ đồ Canvas**, nút tải PDF hướng dẫn.
    - `HomeEcosystemChart`: sơ đồ phân hệ + đường nối liên kết; bấm phân hệ để lọc quy trình từng bước bên dưới.
    - `HomeFlowStepper`: hiển thị 5 giai đoạn nối bước (`Danh mục & thiết lập` → `Yêu cầu & chứng từ` → `Xử lý` → `Kết quả` → `Theo dõi & báo cáo`) khi đang chọn phân hệ hoặc luồng.
    - `HomeLaneList`: danh sách các phân hệ xếp dọc khi tìm kiếm.
    - `HomeWorkflowCard`: bấm thẳng vào thẻ để mở trang, nút `?` và menu chuột phải mở `HomeGuideDrawer`.
  - **Sơ đồ Canvas (`HomePageDesktopCanvas`)**: dùng `WorkflowCanvas` với `WorkflowCanvasVariant.SEAMLESS` (bỏ viền hộp/nền đặc của khung và toolbar, nền ReactFlow trong suốt hòa trực tiếp vào bề mặt trang, `V2PageLayout` đặt `contentClassName="pb-0"`), giữ nguyên zoom/pan, vừa khung, toàn màn hình, chọn luồng làm nổi đường nối, chuột phải xem hướng dẫn, nút **Dạng bản đồ** quay lại Hub và **Tải PDF** xuất kèm ảnh sơ đồ (`exportCanvas`).
- Mobile: cùng các thẻ, xếp danh sách theo phân hệ, có ô tìm và nút hướng dẫn cạnh mỗi dòng.
- Không gọi API.

## 2. Cấu trúc

| File | Việc |
| :--- | :--- |
| `data/homeLayout.data.ts` | Phân hệ, vị trí cột giai đoạn, cặp bản đang dùng / bản v2 (`v2Id`) |
| `data/homeFlows.data.ts` | Luồng và cạnh liên kết nghiệp vụ, kèm căn cứ trong `erp-api` |
| `data/homeWorkflowView.ts` | Gom thẻ theo phân hệ/luồng và 5 giai đoạn, lọc tìm kiếm không dấu |
| `data/resolveHomeCards.ts` | Chọn trang đích và lý do khóa theo người xem |
| `hooks/useHomeCards.ts` | Thẻ kèm hành động bấm (`WorkflowCardActions`) |
| `guide/<phân hệ>.vi.data.ts`, `.en.data.ts` | Nội dung hướng dẫn theo id thẻ; gộp ở `homeGuide.data.ts` |
| `guide/buildHomeGuide.ts` | Ghép hướng dẫn với tên trang, bước trước, bước sau, luồng |
| `guide/homeGuideDocument.ts` | Đổi sang `GuideDocument` để xuất PDF |
| `hooks/useHomeGuide.ts`, `useHomeCardMenu.ts`, `useHomeExport.ts`, `useHomeViewMode.ts` | Drawer đang mở, menu chuột phải, xuất PDF hướng dẫn/Canvas, lưu chế độ xem `HomeViewMode` |
| `components/home-ecosystem-chart` | Sơ đồ phân hệ SVG + CSS hòa vào trang |
| `components/home-toolbar`, `home-flow-stepper`, `home-lane-list`, `home-workflow-card` | Thanh điều khiển, quy trình từng bước, danh sách phân hệ, thẻ nghiệp vụ |
| `components/home-guide-drawer` | Drawer hướng dẫn, dùng cho cả desktop và mobile |
| `pages/HomePage(.desktop/.desktop.canvas/.mobile).tsx` | Giao diện Desktop (Hub & Canvas `SEAMLESS`) và Mobile |
| `src/v2/app/composition/Home.tsx` | Ghép menu thật và người đăng nhập |

## 3. Quy tắc

- **Thêm, bỏ hoặc đổi tên mục trong `V2_SHELL_SECTIONS` thì phải sửa `HOME_LANES`.**
- Tên, icon, đường dẫn và quyền chỉ lấy từ menu, không khai báo lại ở module.
- Chức năng có hai bản thì một thẻ: mục v2 có `adminOnly` thì chỉ admin (`isAdminEmail`) tới `v2Id`, người khác tới `id`; mục v2 không có `adminOnly` thì mọi người tới `v2Id`.
- Chỉ vẽ mũi tên / liên kết khi quan hệ có thật trong `erp-api`.
- Hướng dẫn chỉ ghi điều đọc được từ màn hình thật; đủ VI và EN (`buildHomeGuide.spec.ts` kiểm tra).
- Thẻ khóa vẫn xem được hướng dẫn.
- Xuất PDF hướng dẫn dùng `jsPDF` vector (`guidePdfVector.ts` + font subset `DejaVuSans` tải lazy từ `/fonts/` trong `guidePdfFonts.ts`, không dựng DOM ẩn / không chụp 47 ảnh PNG); khi xuất kèm sơ đồ Canvas, `captureGraph` bật `skipFonts: true` và `pixelRatio: 1.5`.

## 4. Trang đích

- `resolveLandingPage` (`navigation/defaultPermittedPage.ts`) trả `home` khi có ít nhất một trang được phép, ngược lại trả `"dashboard"`.
- Người không có trang nào mở `/` cũng thấy 403 (`Home.tsx`).

## 5. Kiểm tra

- `bunx vitest run src/v2/modules/home src/v2/app/composition/Home.test.tsx`
- `VITEST_ALL=1 bunx vitest run src/shared/utils/pageUrl.test.ts`
- `bun run e2e:home`: API giả lập trong trình duyệt, không cần `E2E_PASSWORD`.
