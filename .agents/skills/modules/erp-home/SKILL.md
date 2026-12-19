---
name: erp-home
description: Module tri thức Trang chủ ERP (/home) trong erp-web V2 gồm sơ đồ quy trình toàn hệ thống, bấm thẻ làm nổi, nút mở trang, menu chuột phải, drawer hướng dẫn 47 thẻ, tải PDF, thẻ khóa theo quyền, bản v2 cho admin, danh sách mobile và cách chọn trang đích sau đăng nhập (resolveLandingPage).
---

# Trang chủ ERP (`src/v2/modules/erp-home`)

## 1. Vai trò

- PageKey `home`, URL `/home`, mục đầu menu. Đăng nhập, mở `/` (khi không còn tab cũ) và bấm logo đều về đây.
- Desktop: sơ đồ hàng phân hệ × cột giai đoạn, dùng khung chung `@/v2/core/workflow`. Mobile: cùng các thẻ, xếp danh sách theo phân hệ, có ô tìm.
- Bấm thân thẻ: làm nổi thẻ, thẻ nối trực tiếp và mũi tên. Chỉ nút mũi tên trên thẻ mới mở trang.
- Chuột phải (hoặc phím Menu): xem hướng dẫn, mở trang, mở trong tab mới. Chọn thẻ thì thanh công cụ có thêm nút "Xem hướng dẫn" (cho iPad, không có chuột phải). Mobile có nút hướng dẫn cạnh mỗi dòng.
- PDF toàn sơ đồ ở góc phải thanh công cụ; PDF một thẻ ở góc dưới trái drawer.
- Không gọi API.

## 2. Cấu trúc

| File | Việc |
| :--- | :--- |
| `data/erpHomeLayout.data.ts` | Phân hệ, vị trí thẻ, cặp bản đang dùng / bản v2 (`v2Id`) |
| `data/erpHomeFlows.data.ts` | Luồng và mũi tên, kèm căn cứ trong `erp-api` |
| `data/erpHomeCanvas.ts` | Tính tọa độ, dựng `WorkflowCanvasDefinition` |
| `data/resolveErpHomeCards.ts` | Chọn trang đích và lý do khóa theo người xem |
| `hooks/useErpHomeCards.ts` | Thẻ kèm hành động bấm (`WorkflowCardActions`) |
| `guide/<phân hệ>.vi.data.ts`, `.en.data.ts` | Nội dung hướng dẫn theo id thẻ; gộp ở `erpHomeGuide.data.ts` |
| `guide/buildErpHomeGuide.ts` | Ghép hướng dẫn với tên trang, bước trước, bước sau, luồng |
| `guide/erpHomeGuideDocument.ts` | Đổi sang `GuideDocument` để xuất PDF |
| `hooks/useErpHomeGuide.ts`, `useErpHomeCardMenu.ts`, `useErpHomeExport.ts` | Drawer đang mở, menu chuột phải, xuất PDF |
| `components/erp-home-guide-drawer` | Drawer hướng dẫn, dùng cho cả desktop và mobile |
| `pages/ErpHomePage(.desktop/.mobile).tsx` | Giao diện |
| `src/v2/app/composition/ErpHome.tsx` | Ghép menu thật và người đăng nhập |

## 3. Quy tắc

- **Thêm, bỏ hoặc đổi tên mục trong `V2_SHELL_SECTIONS` thì phải sửa `ERP_HOME_LANES`.** `erpHomeCanvas.spec.ts` báo lỗi khi lệch.
- Tên, icon, đường dẫn và quyền chỉ lấy từ menu, không khai báo lại ở module.
- Chức năng có hai bản thì một thẻ: mục v2 có `adminOnly` thì chỉ admin (`isAdminEmail`) tới `v2Id`, người khác tới `id`; mục v2 không có `adminOnly` thì mọi người tới `v2Id`. Khi bản v2 thay hẳn bản cũ thì bỏ `v2Id`.
- Chỉ vẽ mũi tên khi quan hệ có thật trong `erp-api` (khóa ngoại, flow, adapter) và ghi căn cứ cạnh mũi tên.
- Hướng dẫn chỉ ghi điều đọc được từ màn hình thật. Nhãn nút đặt trong “ ” phải trùng chữ trên giao diện; nhãn chưa có bản tiếng Anh thì bản EN mô tả bằng lời. Đổi nhãn hoặc luồng của một trang thì sửa hướng dẫn của trang đó.
- Thêm thẻ thì viết hướng dẫn VI và EN; `buildErpHomeGuide.spec.ts` báo lỗi khi thiếu hoặc lệch số bước. Khác biệt của bản v2 để ở `adminNotes` (chỉ admin thấy).
- Thẻ khóa vẫn xem được hướng dẫn.
- Thẻ khóa khi thiếu quyền, là trang riêng của admin, hoặc là mục cá nhân lúc đăng nhập hộ. Khóa chỉ là giao diện, API vẫn tự kiểm quyền.

## 4. Trang đích

- `resolveLandingPage` (`navigation/defaultPermittedPage.ts`) trả `home` khi có ít nhất một trang được phép, ngược lại trả `"dashboard"`.
- `"dashboard"` là giá trị báo "không có trang nào" (ra 403), không phải một trang. Không dùng nó cho trang chủ.
- Mục `home` có cờ `landing`: không tính là "trang được phép" và ẩn khỏi menu khi người dùng không có trang nào.
- Người không có trang nào mở thẳng `/home` cũng thấy 403 (`ErpHome.tsx`).
- `?redirect=` và tab đang mở dở được ưu tiên hơn trang chủ.

## 5. Phần mở rộng của khung sơ đồ chung

- `cardActions`: thẻ có nút mở trang (`href`, `onActivate`, `openLabel`) hoặc ổ khóa. Bấm thân thẻ luôn là làm nổi.
- `onCardContextMenu`, `toolbarActions`, `captureRef`, `exportMode`: menu chuột phải, nút riêng trên thanh công cụ, xuất file. Khi toàn màn hình, menu phải vẽ trong `event.container`.
- `useWorkflowPdf`: xuất sơ đồ kèm hướng dẫn hoặc chỉ hướng dẫn; nơi dùng phải render `guideLayer`.
- `fit="width"`: lấp đầy phần tử cha, vừa chiều ngang (70% đến 110%), cuộn để xem tiếp, Ctrl + cuộn để phóng.
- `cardMinHeight`, `lane.headerWidth`: thu gọn thẻ và thanh tiêu đề.

## 6. Kiểm tra

- `bunx vitest run src/v2/modules/erp-home src/v2/core/workflow`
- `bun run e2e:erp-home`: API giả lập trong trình duyệt, không cần `E2E_PASSWORD`.
