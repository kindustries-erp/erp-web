# Trang chủ ERP: nút mở trang, làm nổi khi chọn thẻ, hướng dẫn quy trình và tải PDF (erp-web)

Track: V2 · Structure: `/erp-ui-structure` + `/standardize-drawer` · Nhánh: `erp-master`
Plane: không theo dõi (phiên này không có công cụ, chưa quét được tiền lệ) · API và DB: không đổi
Consistency Check: đạt

## Context
Trang chủ `/home` vừa làm xong (chưa commit) đang cho bấm cả thẻ là mở trang. Cách này dễ bấm nhầm và không xem được thẻ liên quan tới thẻ nào. Anh muốn tách hai việc: bấm thẻ để xem quan hệ, bấm nút riêng để mở trang. Ngoài ra cần hướng dẫn chi tiết từng quy trình và tải được PDF.

Anh đã chốt:
- **PDF toàn bộ sơ đồ:** nút ở góc trên bên phải, cùng hàng thanh công cụ.
- **PDF của quy trình đang xem:** nút ở góc dưới bên trái drawer.
- **Hướng dẫn:** viết đủ 47 thẻ.
- **Phạm vi:** chỉ trang chủ. Sơ đồ garage và mua hàng giữ nguyên.

## Spec

| AC | Nội dung | Task | Kiểm chứng |
|---|---|---|---|
| AC-1 | Mỗi thẻ mở được có nút mũi tên; chỉ nút này mở trang. Ctrl+bấm mở tab trình duyệt mới | 1.1.1 | spec, E2E |
| AC-2 | Bấm thẻ (kể cả thẻ khóa): nổi thẻ đó, các thẻ nối trực tiếp và mũi tên giữa chúng, phần còn lại mờ. Bấm lại hoặc bấm nền thì bỏ | 1.1.1, 1.1.2 | spec, E2E |
| AC-3 | Chuột phải lên thẻ: làm nổi thẻ và hiện menu "Xem hướng dẫn", "Mở trang", "Mở trong tab mới". Thẻ khóa chỉ dùng được mục đầu | 1.2.1, 3.1.2 | spec, E2E |
| AC-4 | Drawer V2 hiện hướng dẫn của thẻ đang chọn và các luồng đi qua thẻ | 2.1.1, 3.1.1 | spec, ảnh chụp |
| AC-5 | Đủ hướng dẫn 47 thẻ, VI và EN | 2.2.x | spec chặn thiếu |
| AC-6 | Nút "Tải PDF" góc trên phải: sơ đồ A3 và hướng dẫn mọi quy trình, không phụ thuộc thẻ đang chọn hay quyền người tải | 1.3.1, 1.3.2, 3.1.2 | E2E tải file thật |
| AC-7 | Nút "Tải PDF" góc dưới trái drawer: hướng dẫn của đúng quy trình đang xem | 1.3.1, 3.1.1 | E2E tải file thật |
| AC-8 | Bàn phím: Tab tới thẻ, Enter để làm nổi; Tab tiếp tới nút mở trang; phím Menu mở menu | 1.1.1, 1.2.1 | spec, E2E |
| AC-9 | Mobile: chạm dòng vẫn mở trang, thêm nút hướng dẫn ≥ 44px vì không có chuột phải | 3.1.3 | spec, ảnh 390 |
| AC-10 | Sơ đồ garage và mua hàng không đổi, kể cả tên file PDF | mọi 1.x | spec cũ, E2E mở lại |

Ngoài phạm vi: sửa nội dung hướng dẫn ngay trên giao diện, tải PNG trang chủ, đổi nội dung hướng dẫn garage và mua hàng.

## Thiết kế

```mermaid
graph LR
  Card["Thẻ"] -->|bấm| Focus["Làm nổi thẻ và mũi tên liên quan"]
  Card -->|nút mũi tên| Page["Mở trang"]
  Card -->|chuột phải| Menu["V2ContextMenu"]
  Menu --> Page
  Menu --> Drawer["Drawer hướng dẫn"]
  Drawer -->|góc dưới trái| PDF1["PDF quy trình đang xem"]
  Bar["Thanh công cụ, góc trên phải"] --> PDF2["PDF toàn sơ đồ + hướng dẫn"]
  Guide["guide/*.data.ts"] --> Drawer & PDF1 & PDF2
```

### Thẻ
- Thân thẻ là một nút phủ kín (bàn phím dùng được), bấm thì dùng cơ chế làm nổi sẵn có (`computeFocus`). Hiện `useWorkflowGraph` đang bỏ qua thẻ có `cardActions`; bỏ điều kiện đó.
- Nút mở trang là liên kết thật, nằm bên phải thẻ, có nhãn "Mở <tên trang>" và tooltip. Bấm nút không làm nổi thẻ. Thẻ khóa giữ ổ khóa và lý do ở đúng chỗ này.

### Menu chuột phải và drawer
- Khung sơ đồ chung chỉ thêm prop tùy chọn `onCardContextMenu(id, vị trí)`. Menu và drawer do module `erp-home` giữ, dùng `V2ContextMenu` và `V2StandardDrawer` (size `md`, chế độ xem).
- Khi sơ đồ đang toàn màn hình, trình duyệt không hiện phần nằm ngoài khung sơ đồ. Vì vậy menu được vẽ bên trong khung (thêm `portalContainer` tùy chọn cho `V2ContextMenu`), còn mở hướng dẫn thì thoát toàn màn hình.
- Drawer gồm:
  1. **Dùng để làm gì**: mục đích.
  2. **Các bước thao tác**, đánh số.
  3. **Lưu ý**.
  4. **Bước trước / bước sau**: sinh từ mũi tên; bấm một mục thì drawer chuyển sang thẻ đó.
  5. **Luồng đi qua thẻ**: mỗi luồng có mô tả và chuỗi bước. Thẻ không thuộc luồng nào thì ẩn mục 4 và 5.
- Chân drawer: góc trái "Tải PDF"; góc phải "Mở trang" (tắt khi thẻ khóa).

### Nội dung hướng dẫn
- `guide/<phân hệ>.vi.data.ts` và `.en.data.ts`, khóa theo id thẻ: `{ purpose, steps[], notes[] }`. Kiểu dữ liệu bắt buộc VI và EN có cùng thẻ, spec kiểm tra cùng số bước.
- **Chỉ viết điều đọc được từ mã đang chạy**: màn hình, nhãn nút, trạng thái, quyền, module skill, và `erp-api` khi cần. Tên nút trong hướng dẫn phải khớp nhãn thật. Chỗ nào không xác minh được thì không viết, và em liệt kê lại cho anh.
- Chức năng có hai bản: viết theo bản đang dùng của người dùng thường; khác biệt của bản v2 ghi ở Lưu ý, chỉ hiện với admin.

### PDF
- Tách phần dựng trang hướng dẫn và xuất file khỏi `V2WorkflowDrawer.tsx` (200 dòng) thành hook dùng chung `useWorkflowPdf`. Garage, mua hàng và trang chủ cùng dùng, giữ mức nén vừa làm.
- Trang chủ đổi dữ liệu hướng dẫn thành `GuideDocument` sẵn có, nên dùng lại được mục lục, đánh số và chia trang A4. Thêm kiểu xuất chỉ gồm trang A4 cho drawer.
- Khi xuất toàn sơ đồ: nền sáng, bỏ làm nổi, ẩn nút mũi tên và ổ khóa. PDF tải từ tài khoản nào cũng giống nhau, trừ tên thẻ và ghi chú của bản v2 dành cho admin.
- `buildWorkflowFileName` đang ghi cứng `garage-workflow-`; thêm tiền tố tùy chọn để file trang chủ tên `erp-workflow-…`, mặc định giữ như cũ.
- Đang tạo file thì nút hiện trạng thái chờ và không bấm lại được; lỗi thì báo toast.

## User Review Required
- **Người chưa có quyền vẫn đọc được hướng dẫn của thẻ bị khóa.** Hướng dẫn chỉ mô tả thao tác, không chứa dữ liệu.
- **Anh nên duyệt nội dung 47 thẻ** trước khi dùng làm tài liệu chính thức: mã cho biết màn hình làm gì, không cho biết quy định nội bộ của công ty.

## Open Questions
Không còn câu hỏi chặn.

## Task Breakdown
Main Agent làm tuần tự, mỗi task chạy spec của mình trước khi tick.

### 1. Khung dùng chung `src/v2/core/workflow`
#### 1.1 Thẻ
- [x] **1.1.1 Nút mở trang và thân thẻ** (P0)
  - Files: `WorkflowCardAction.tsx` (+ spec, stories), `WorkflowNodeCard.tsx`
  - DoD: AC-1, AC-8; danh sách mobile đang dùng chung lớp phủ này (`WorkflowCardOverlay`) vẫn chạm cả dòng để mở trang.
- [x] **1.1.2 Làm nổi thẻ có hành động** (P0)
  - Files: `useWorkflowGraph.ts`, `useRevealFocusedCard.ts`
  - DoD: AC-2; focus bằng phím vẫn kéo sơ đồ tới thẻ ngoài khung.

#### 1.2 Menu
- [x] **1.2.1 `onCardContextMenu` và `portalContainer`** (P0)
  - Files: `WorkflowCanvas.tsx`, `V2ContextMenu.tsx` (+ type, test)
  - DoD: không truyền prop thì như cũ. `WorkflowCanvas.tsx` đang 228 dòng nên tách bớt để dưới 250.

#### 1.3 PDF
- [x] **1.3.1 Tách `useWorkflowPdf`** (P0)
  - Files: `[NEW] useWorkflowPdf.tsx` (+ spec), `V2WorkflowDrawer.tsx`, `useWorkflowExport.ts`
  - DoD: AC-10; spec cũ đạt mà không phải sửa.
- [x] **1.3.2 Chỗ đặt nút ở cuối thanh công cụ** (P0)
  - Files: `WorkflowCanvasToolbar.tsx` (220 dòng, tách nhóm nút zoom), `WorkflowCanvas.tsx`
  - DoD: nút nằm sát phải cùng hàng; hẹp thì xuống dòng, không tràn.

### 2. Dữ liệu hướng dẫn `src/v2/modules/erp-home/guide/`
- [x] **2.1.1 Kiểu dữ liệu, ghép thẻ với luồng, đổi sang `GuideDocument`** (P0)
  - Files: `[NEW] erpHomeGuide.type.ts`, `buildErpHomeGuide.ts` (+ spec)
  - DoD: spec báo lỗi khi thêm thẻ mà thiếu hướng dẫn VI hoặc EN.
- [x] **2.2.1 Bán hàng, Mua hàng, Kho, Sản xuất** (P0): 14 thẻ
- [x] **2.2.2 Garage, VinFast** (P0): 11 thẻ
- [x] **2.2.3 Kế toán, Quản trị, Cá nhân, Hệ thống** (P0): các thẻ còn lại
  - DoD chung: đọc màn hình thật của từng thẻ, nhãn nút khớp locale.

### 3. Giao diện trang chủ
- [x] **3.1.1 Drawer hướng dẫn** (P0)
  - Files: `[NEW] components/erp-home-guide-drawer/*` (tsx, hook, spec, stories)
  - DoD: AC-4, AC-7.
- [x] **3.1.2 Ghép menu, drawer và nút PDF vào bản desktop** (P0)
  - Files: `ErpHomePage.desktop.tsx`, `[NEW] hooks/useErpHomeCardMenu.ts`, `erpHome.locale.ts`
  - DoD: AC-3, AC-6; sửa câu mô tả trang cho đúng cách dùng mới (hiện ghi "Bấm vào một thẻ để mở trang").
- [x] **3.1.3 Nút hướng dẫn trên mobile** (P0)
  - Files: `erp-home-card-row/*`, `ErpHomePage.mobile.tsx`
  - DoD: AC-9.

### 4. QC
- [x] **4.1.1 E2E** (P0): sửa `e2e/erp-home.e2e.mjs` theo cách bấm mới và thêm: làm nổi, chuột phải, drawer, toàn màn hình, hai file PDF.
- [x] **4.1.2 Skill** (P1): cập nhật `modules/erp-home/SKILL.md`, `erp-e2e-playwright/SKILL.md`; lưu plan này vào `.agents/plans/erp-home-guide/implementation_plan.md` ngay khi bắt đầu.
- [ ] **4.1.3 Final Gate** (P0): `/erp-local-changes-audit`. Chỉ commit và push khi anh yêu cầu, gộp cùng trang chủ đang chờ, rồi xác nhận CI xanh.

## Kiểm thử cuối
1. `bunx vitest run` cho `src/v2/core/workflow`, `src/v2/core/procurement`, `src/v2/modules/erp-home`, `src/v2/modules/garage-workflow`, `v2-context-menu`, `src/v2/app/composition`; `bunx tsc --noEmit`; eslint các file đã sửa.
2. E2E trang chủ với API giả lập: admin, nhân viên garage, mobile. Nếu API thật đang chạy thì thử thêm với API thật, không thì ghi rõ là chưa.
3. Mở hai file PDF tải về: đủ trang, chữ không bị cắt, đúng quy trình, ghi lại dung lượng.
4. Ảnh chụp 1366, 1920, 390; sáng và tối; VI và EN.
5. Mở lại sơ đồ garage và mua hàng: làm nổi và tải PDF như trước.

Rollback: revert commit; không có dữ liệu hay schema thay đổi.

## Session Checkpoint
- Active Task: 4.1.3 (tạm ngưng 19/12/2026, chưa commit, chưa push)
- Đã xong: code, hướng dẫn 47 thẻ VI/EN, unit test, E2E, skill, audit
- Hiện trạng: toàn bộ thay đổi đã staged trên `erp-master`, gốc `570342c8`; nội dung commit ở `.git/ERP_HOME_COMMIT_MSG.txt`
- Lưu ý: hook pre-commit chạy quá 20 phút; có lượt `vitest related` báo FAILED, chưa rõ do test lỗi hay do máy quá tải hoặc bị dừng giữa chừng
- Tiếp theo: chạy riêng `vitest related` để xác định, commit, `git pull --rebase origin erp-master`; KHÔNG push tới khi được yêu cầu
