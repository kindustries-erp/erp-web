# Phiếu tiếp nhận trên bảng Tiến độ xưởng: Kế Hoạch Triển Khai (erp-api + erp-web)

Phiếu tiếp nhận chưa gắn phiếu dịch vụ hiện ở cột Tiếp nhận; tạo phiếu dịch vụ từ phiếu tiếp nhận thì xe sang cột Báo giá.

Track: N/A (module V2)
Structure: /erp-api-structure + /erp-ui-structure
Consistency Check: đạt
Plane: không theo dõi (MCP Plane lỗi 401 lúc lập plan)
DB: erp_greenway_staging (theo erp-api/.env), không đổi schema

## Quyết định (user OK mặc định, 2026-12-14)
1. Chi nhánh: thẻ tiếp nhận hiện ở mọi chi nhánh (phiếu chưa có cột chi nhánh).
2. Đang lọc phân loại: ẩn thẻ tiếp nhận.
3. Gắn phiếu tiếp nhận vào phiếu dịch vụ có sẵn: đưa phiếu đó lên bảng, giữ trạng thái.

## Spec
| AC | Nội dung | Task |
| :--- | :--- | :--- |
| AC-1 | Phiếu DRAFT/RECEIVED, chưa gắn RO, chưa xóa hiện ở cột Tiếp nhận | 1.1.1, 1.1.2, 2.1.1, 2.2.1 |
| AC-2 | Phiếu giao/hủy/đã gắn RO không hiện | 1.1.2 |
| AC-3 | Tạo RO từ phiếu tiếp nhận: RO QUOTED + workshop_tracked_at | 1.2.1 |
| AC-4 | Bấm thẻ tiếp nhận mở drawer phiếu tiếp nhận, không kéo được | 2.2.1, 2.2.2, 2.3.1 |
| AC-5 | Lưu phiếu / tạo RO thì board tải lại | 2.4.1 |
| AC-6 | Tìm kiếm khớp số phiếu, biển số, tên khách | 1.1.2, 2.1.2 |

## Task Breakdown
### Phase 1 — API
- [x] 1.1.1 DTO board thêm `receptions`
- [x] 1.1.2 Query phiếu tiếp nhận chưa gắn RO trong board
- [x] 1.1.3 Spec board
- [x] 1.2.1 createCase từ phiếu tiếp nhận: QUOTED + tracked
- [x] 1.2.2 Gắn RO có sẵn: tracked, giữ status
- [x] 1.3.1 Module Skill API
### Phase 2 — Web
- [x] 2.1.1 Type board
- [x] 2.1.2 Map reception → thẻ, gộp vào board, mở drawer tiếp nhận
- [x] 2.2.1 GarageWorkshopCard hiển thị thẻ tiếp nhận
- [x] 2.2.2 Khóa kéo thẻ tiếp nhận (V2KanbanBoard isItemDragDisabled)
- [x] 2.3.1 Danh sách mobile
- [x] 2.4.1 Invalidate board sau mutation phiếu tiếp nhận / tạo RO
- [x] 2.5.1 Module Skill web
### Phase 3 — QC
- [/] 3.1.1 E2E Playwright luồng tiếp nhận → báo giá
- [ ] 3.1.2 Final Gate (commit/push khi user yêu cầu)

## ⏸️ Session Checkpoint
- **Active Task**: 3.1.1 E2E (`[/]`)
- **Tiến độ chi tiết**: API jest 860 pass (cases-garage + vehicle-receptions-garage), tsc/eslint/prettier sạch. Web vitest 803 pass (176 file), tsc/eslint sạch. Script E2E `e2e/garage-workshop-reception.e2e.mjs` đã viết, chưa chạy.
- **Việc chưa xong**: chưa xác nhận được DB bằng `SELECT current_database()` (kết nối cần tắt kiểm chứng chỉ SSL, bị chặn); chưa khởi động lại API/web; chưa chạy E2E.
- **Git Status**: chưa commit cả hai repo.
- **Hành động tiếp theo khi Resume**: xác nhận DB, restart API (3000) + web (5173), chạy `bun run e2e:garage-workshop-reception`.
