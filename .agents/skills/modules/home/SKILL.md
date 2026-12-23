---
name: home
description: Module tri thức Trang chủ ERP (/) trong erp-web V2 gồm bản đồ phân hệ kiểu MISA AMIS nâng tầm (HomeEcosystemChart), quy trình 5 giai đoạn hòa vào trang (HomeFlowStepper, HomeLaneList), tìm kiếm không dấu, bấm thẻ mở trang, menu chuột phải, drawer hướng dẫn 47 thẻ, tải PDF, thẻ khóa theo quyền, bản v2 cho admin, danh sách mobile cách chọn trang đích sau đăng nhập (resolveLandingPage), và trang quy trình theo phân hệ `/workflow?group=<phân hệ>` (SectionProcessPage, đợt 1 là Kế toán) kèm mục "Tôi muốn…" tìm được bằng Ctrl+K.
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

## 5. Trang quy trình theo phân hệ (`/workflow?group=<phân hệ>`)

- PageKey `workflow`. Tham số `group` chọn phân hệ, `intent` bung sẵn một câu "Tôi muốn…". Đợt 1 chỉ có `accounting` (KINDU-5999). Không gọi API.
- Trang gồm: mục **Tôi muốn…** (hiện trước 6 câu, có nút xem tất cả và ô tìm không dấu), **Các bước**, **Thiết lập**, **Bản cũ**. Nhóm lạ hiện trạng thái trống có nút về Trang chủ; người không có trang nào trong nhóm thấy 403.
- Lối vào: bấm chữ tên nhóm trên sidebar hoặc top-nav (mũi tên bên cạnh mới mở/thu menu con), dòng "Quy trình" đầu nhóm trong danh mục mobile, ô phân hệ trên bản đồ Trang chủ, và Ctrl+K. Nhóm chưa có quy trình giữ cách bấm cũ. Phần shell: skill `v2-layout` mục 4.3a.

| File | Việc |
| :--- | :--- |
| `data/process/<phân hệ>.process.data.ts` | Bước, thẻ (`id` mục menu, `tab` tùy chọn), Thiết lập, Bản cũ |
| `data/process/sectionProcesses.data.ts` | Danh sách phân hệ có trang quy trình (`findSectionProcess`) |
| `data/process/buildSectionProcess.ts` | Dựng trang theo người xem: trang đích, tab, khóa quyền, câu hỏi |
| `intents/homeIntents.def.ts` | Mỗi câu: `id`, `groups`, `status` (`available` / `partial` / `missing`), `targets` |
| `intents/<phân hệ>.vi.data.ts`, `.en.data.ts` | Câu hỏi, từ khóa tìm, các bước, phần chưa làm được |
| `intents/listHomeIntents.ts` | Câu theo phân hệ người xem vào được, cấp cho Ctrl+K |
| `components/home-process-stepper`, `home-intent-list` | Các bước và danh sách "Tôi muốn…" |
| `pages/SectionProcessPage(.hook).tsx`, `src/v2/app/composition/SectionProcess.tsx` | Trang và chỗ ghép menu, người đăng nhập, URL |

Quy tắc:

- **Thêm, bỏ hoặc đổi mục menu của `sec-accounting` thì sửa `accounting.process.data.ts`**: mỗi mục phải nằm ở một bước, Thiết lập hoặc Bản cũ (`accountingProcess.spec.ts` chặn nếu thiếu). Đổi key tab của trang đích cũng phải sửa ở đây.
- **Thêm phân hệ mới**: tạo `data/process/<phân hệ>.process.data.ts`, thêm vào `SECTION_PROCESSES`, đặt `processGroup` cho section trong `v2ShellNavigation.config.ts`, thêm khóa locale `v2.home.process.<phân hệ>.steps.*` đủ VI và EN. Không sửa component.
- **Thêm câu "Tôi muốn…"**: thêm vào `homeIntents.def.ts` và cả hai file nội dung VI, EN. Câu `missing` không có `targets` và phải ghi cách làm tạm; câu `partial` ghi rõ phần chưa làm được. Nhãn nút, tên tab chép đúng chữ trên màn hình thật.
- Bước chưa có chức năng đặt `status: "missing"`, không gắn thẻ mở trang giả.
- Mở trang kèm tab hoặc tham số dùng `openAppPath` (`src/core/config/appStore/openAppPath.ts`), vì `navigate` của app store không nhận tab.

## 6. Kiểm tra

- `bunx vitest run src/v2/modules/home src/v2/app/composition/Home.test.tsx`
- `VITEST_ALL=1 bunx vitest run src/shared/utils/pageUrl.test.ts`
- `bun run e2e:home`, `bun run e2e:workflow`: API giả lập trong trình duyệt, không cần `E2E_PASSWORD`.
- `VITEST_ALL=1 bunx vitest run src/core/components/layout`: điều hướng shell và Ctrl+K.
