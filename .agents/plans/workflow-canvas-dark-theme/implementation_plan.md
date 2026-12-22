# Dark theme cho sơ đồ quy trình (erp-web)

Track: V2 có sẵn, sửa tại chỗ · Structure: /erp-ui-structure (không tạo màn mới) · Nhánh: `erp-master` (local đang chậm 2 commit, pull trước khi sửa)
Plane: không theo dõi (phiên thực thi không có công cụ Plane) · Consistency Check: đạt, trừ bước quét tiền lệ Plane (xem cuối file)

## Context
Mở "Sơ đồ quy trình" ở dark theme thì drawer tối nhưng khung sơ đồ trắng xóa, chữ và icon trên các nút (Vừa khung, Toàn màn hình, −/+, Luồng đọc dữ liệu) gần như không đọc được.

Nguyên nhân: `src/v2/core/workflow` ghi cứng màu sáng (`bg-white`, `text-slate-*`, hex trong thẻ, lane, cột, mũi tên). Nút V2 có nền theo theme, nhưng chữ kế thừa `text-slate-700` của toolbar nên thành chữ tối trên nền tối.

Màu hex được cố ý dùng để PNG/PDF ổn định, nên giữ hex, chỉ thêm một bộ màu tối.

## Spec
Phạm vi: lớp dùng chung `src/v2/core/workflow`. Sơ đồ mua hàng (`ProcurementWorkflowDrawer`) dùng chung nên cũng được sửa.
Ngoài phạm vi: bố cục, định tuyến mũi tên, nội dung sơ đồ, tài liệu hướng dẫn trong PDF, API và DB.

| AC | Nội dung | Task | Kiểm chứng |
|---|---|---|---|
| AC-1 | Dark: khung, toolbar, chú giải, nút đều đọc rõ | 1.2.1, 1.2.2 | spec toolbar, ảnh chụp |
| AC-2 | Dark: thẻ, lane, cột, mũi tên, nhãn dùng bảng tối; chữ đạt tương phản ≥ 4.5:1 | 1.1.1, 1.2.3, 1.2.4 | spec tính tương phản, ảnh chụp |
| AC-3 | Light giữ nguyên màu hiện tại | 1.1.1 | spec so giá trị hex cũ |
| AC-4 | Đổi theme khi drawer đang mở thì sơ đồ đổi theo | 1.1.2 | spec hook |
| AC-5 | PNG/PDF luôn nền sáng dù đang ở dark | 1.1.2, 1.2.2 | spec hook, xuất file thật |

## Quyết định cần duyệt
- **PNG/PDF luôn xuất bản sáng**, để in và gửi được. Khi bấm tải ở dark, phần sơ đồ chuyển sáng trong lúc chụp rồi trở lại.

## Thiết kế
```mermaid
graph LR
  Cls["class .dark trên html"] --> Hook["useV2ChartTheme().mode"]
  Exp["exportMode"] --> R["useWorkflowTheme"]
  Hook --> R
  R -->|"đang xuất: light"| Ctx["WorkflowThemeContext"]
  Ctx --> N["Thẻ, lane, cột, nhãn"]
  R --> E["buildCanvasEdges: màu mũi tên + đầu mũi tên"]
```

- Dùng lại `useV2ChartTheme` (`src/v2/shared/hooks/useV2ChartTheme.ts`), đã theo dõi class `dark` qua MutationObserver. Không viết hook dò theme mới.
- Không dùng biến CSS cho node và mũi tên: hex rõ ràng giúp ảnh xuất và id đầu mũi tên của xyflow ổn định.
- Toolbar, chú giải và khung là HTML thường, không nằm trong ảnh xuất: dùng token (`bg-card`, `text-foreground`, `text-muted-foreground`, `border-border`).

Bảng màu tối (tinh chỉnh theo ảnh chụp):

| Vai trò | Light (giữ nguyên) | Dark |
|---|---|---|
| Nền canvas / chấm lưới | `#ffffff` / `#e2e8f0` | `#17181a` / `#2c2e31` |
| Thẻ: nền / viền / chữ / chữ phụ | `#ffffff` / `#cbd5e1` / `#0f172a` / `#475569` | `#242628` / `#44484d` / `#f1f3f4` / `#b4bac2` |
| Cột và ô góc: nền / chữ | `#f1f5f9` / `#334155` | `#242628` / `#d5d9de` |
| Vòng số: nền / chữ | `#0f172a` / `#ffffff` | `#e8eaed` / `#17181a` |
| Mũi tên chính / chỉ đọc | `#334155` / `#94a3b8` | `#aeb6c0` / `#7d858f` |
| Viền Kết thúc / Hủy | `#15803d` / `#b91c1c` | `#4ade80` / `#f87171` |

- Lane tối: trộn màu gốc vào nền canvas (header khoảng 22%, thân 7%, viền 40%), chữ dùng sắc sáng của cùng màu.
- Màu luồng và tone: green `#34d399`, orange `#fb923c`, rose `#fb7185`, violet `#a78bfa`, teal `#2dd4bf`, gold `#fbbf24`, slate `#94a3b8`. Dữ liệu sơ đồ giữ hex gốc, đổi lúc vẽ qua một hàm tra bảng; màu lạ thì trộn sáng lên. Chữ trong nhãn A1, M1… ở dark là chữ tối.
- Vạch trái theo loại thẻ (`KIND_ACCENT`) cũng có bản sáng hơn cho dark.

## Task Breakdown
Phân hệ Web, chạy tuần tự bởi Main Agent. Đường dẫn tính từ `erp-web/src/v2/core/workflow/`.

### 1.1 Bảng màu và theme
- [x] **1.1.1 Bảng màu hai chế độ** (P0)
  - Files: `[NEW] workflowTheme.ts`, `[NEW] workflowTheme.spec.ts`. Dùng lại `tonePalette`, `TONE_BASE` trong `workflowPalette.ts`.
  - DoD: `WORKFLOW_THEMES.light/dark` và hàm đổi màu luồng; light trùng hex hiện tại; các cặp chữ/nền ở dark ≥ 4.5:1.
  - Verification: `bunx vitest run src/v2/core/workflow/workflowTheme.spec.ts`
- [x] **1.1.2 Context và hook** (P0)
  - Files: `[NEW] useWorkflowTheme.ts`, `[NEW] useWorkflowTheme.spec.ts`
  - DoD: trả theme theo class `dark`; `exportMode` luôn trả light; đổi class thì cập nhật.
  - Verification: `bunx vitest run src/v2/core/workflow/useWorkflowTheme.spec.ts`

### 1.2 Áp vào giao diện
- [x] **1.2.1 Toolbar và chú giải** (P0)
  - Files: `[MODIFY] WorkflowCanvasToolbar.tsx`, `WorkflowCanvasLegend.tsx`; sửa thêm một hằng `LABEL` trong `WorkflowToolbarSelects.tsx`
  - DoD: hết `bg-white` và `slate-*`; màu kết thúc/hủy có biến thể `dark:`.
  - Verification: `bunx vitest run src/v2/core/workflow/WorkflowCanvasToolbar.spec.tsx`
- [x] **1.2.2 Khung canvas** (P0)
  - Files: `[MODIFY] WorkflowCanvas.tsx`
  - DoD: cấp context; khung dùng token, cả khi toàn màn hình; `ReactFlow` nhận `colorMode` và nền theo theme; chấm lưới theo theme.
  - Verification: `bunx tsc --noEmit`
- [x] **1.2.3 Thẻ, lane, cột, ô góc, tiêu đề** (P0)
  - Files: `[MODIFY] WorkflowNodeCard.tsx`, `WorkflowChromeNodes.tsx`
  - DoD: đọc màu từ context, không còn hex ghi cứng. `WorkflowNodeCard.tsx` đang 201 dòng: chuyển các bảng màu sang `workflowTheme.ts` để giảm dòng.
  - Verification: `bunx tsc --noEmit`
- [x] **1.2.4 Mũi tên và nhãn** (P0)
  - Files: `[MODIFY] WorkflowEdge.tsx`, `canvasEdges.ts`; truyền theme qua `useWorkflowGraph.ts`
  - DoD: thân và đầu mũi tên cùng màu ở cả hai chế độ; đổi theme không tính lại định tuyến.
  - Verification: `bunx vitest related src/v2/core/workflow/canvasEdges.ts --run`

### 1.3 QC
- [x] **1.3.1 Kiểm tra trên trình duyệt** (P0): theo phần dưới.
- [x] **1.3.2 Đồng bộ skill** (P1): thêm ghi chú bảng màu và quy tắc xuất file sáng vào `erp-web/.agents/skills/modules/garage-cases/SKILL.md`.
- [ ] **1.3.3 Final Gate** (P0): khi bạn cho phép commit và push: commit → `git pull --rebase` → push → CI xanh.

## Kiểm thử cuối
1. `bunx vitest run src/v2/core/workflow src/v2/modules/garage-workflow src/v2/core/procurement/workflow` và `bunx tsc --noEmit`.
2. Chạy app, mở `garage-cases` → "Sơ đồ quy trình", chụp ảnh ở Modern Dark, Classic Dark, Midnight và một theme sáng.
3. Ở dark: đổi sơ đồ Người dùng cuối/Dev, đổi phiên bản cũ (dải báo), chọn một luồng, chọn một thẻ, bật luồng đọc, toàn màn hình.
4. Đổi theme khi drawer đang mở.
5. Từ dark, tải PNG và PDF: nền sáng, chữ rõ, đầu mũi tên đúng màu; xong thì màn hình trở lại dark.
6. Mở sơ đồ quy trình mua hàng ở dark.

Rollback: revert commit, không có thay đổi dữ liệu.

## Tiền lệ trên Plane
Chưa quét được: phiên này không thấy công cụ Plane. Sau `OK` sẽ hỏi có theo dõi trên Plane không; nếu có thì quét tiền lệ trước khi tạo Story và Task.

## Session Checkpoint
- Active Task: 1.3.3 Final Gate: đã được phép commit và push; còn chờ xác nhận CI xanh.
- Đã xong: 1.1.1 đến 1.3.2. 179 test, tsc, eslint đạt. Kiểm bằng trình duyệt trên trang tạm dựng drawer thật (API không chạy nên chưa mở qua trang garage-cases).
- Audit `erp-local-changes-audit`: đã đổi chú giải sang token và nhãn toolbar sang `V2Text`; code-review không có finding.
