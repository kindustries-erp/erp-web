# AI đọc tệp trong drawer Đề nghị mua Garage: Kế hoạch triển khai (erp-api + erp-web)

User chọn ảnh/PDF trong drawer đề nghị mua garage; AI đọc và điền dòng hàng vào phiếu đang mở; hàng mới hỏi có tạo không; file chỉ lưu vào phiếu khi user bật "Lưu file vào phiếu".

Track: T1
Structure: /erp-ui-structure + /erp-api-structure (+ /standardize-drawer)
Consistency Check: đạt
Plane: không theo dõi
RequestFeedback: false (đã OK 2026-12-03)

## 🔎 Tiền lệ trên Plane
- Không quét (phiên không có công cụ Plane). Tiền lệ code: chatbot `GarageInvoiceAssistant` → tạo mới, liên kết.

## 📝 Spec
- AC-1: Nút "Đọc bằng AI"/"Đọc tất cả" chỉ hiện khi drawer tạo/sửa, phiếu còn sửa được và có quyền `ai_hub_garage.create`.
- AC-2: JPG/PNG/WEBP/PDF ≤ 10MB, nhiều file; từ chối sai loại/quá cỡ.
- AC-3: Đọc từng file hoặc tất cả (gộp, trùng mã cộng số lượng); loading và lỗi theo file.
- AC-4: Bảng có dòng → hỏi Thêm cuối / Thay toàn bộ.
- AC-5: Có hàng NEW và quyền `garage_items.create` → modal tick (mặc định tick hết, sửa tên/mã/loại); xác nhận thì tạo ngay; không tick/không quyền thì điền dòng trống mã.
- AC-6: Điền loại, mã, tên, SL, đơn giá dự kiến; đơn vị vào Ghi chú; không tự lưu phiếu.
- AC-7: "Lưu file vào phiếu": phiếu có id tải ngay; phiếu mới tải sau khi lưu thành công.
- AC-8: Danh sách đính kèm hiện ở mọi trạng thái (kể cả chế độ xem, phiếu hủy/đóng); UPDATE tải lên/xóa, READ xem/tải.
- AC-9: API owner `GARAGE_PROCUREMENT_REQUEST` (READ/UPDATE, chặn IDOR, không khóa theo trạng thái).
- AC-10: `POST /api/v2/ai-hub-garage/items` (USE_AI + GARAGE_ITEMS.CREATE, transaction).
- AC-11: Prompt đọc hóa đơn VAT, báo giá NCC, danh sách viết tay/chụp màn hình, báo giá sửa chữa.
- AC-12: Chatbot nổi giữ nguyên.

## ❓ Open Questions (đã chốt)
- Phiếu hủy/đóng: cho upload/xóa file, không chạy AI.
- Danh mục mặc định: `HOA_DON`.

## 📋 Task Breakdown
### Phase 1 — API (erp-api)
- [x] 1.1.1 Owner type + `GarageProcurementRequestFileOwnerPolicy` + spec
- [x] 1.1.2 `garage-procurement-request-attachments.controller.ts` + spec
- [x] 1.1.3 Đăng ký vào `procurement-requests-garage.module.ts`
- [x] 1.2.1 Service tạo hàng theo lô (`ensureItems`, source AI) + DTO + spec
- [x] 1.2.2 Route `POST items` trong `ai-hub-garage.controller.ts` + spec
- [x] 1.3.1 Mở rộng prompt
### Phase 2 — Core web ai-hub
- [x] 2.1.1 Type/API `ensureItems`
- [x] 2.1.2 Helper gộp/áp dòng + test
- [x] 2.1.3 Hook `useAiAttachmentReader` + test
- [x] 2.2.1 Organism `AiAttachmentReaderPanel` + test
- [x] 2.2.2 `AiLinesMergeModal` + test
- [x] 2.2.3 `AiNewItemsModal` + test
- [x] 2.2.4 Locale VI/EN + barrel
### Phase 3 — Core procurement + module garage
- [x] 3.1.1 Slot `renderAiPanel` (ctx: editing, creating, viewing, status, documentId, lines, setLines) trong drawer
- [x] 3.1.2 `afterSave(id)` trong save hook
- [x] 3.2.1 `GarageRequestAiPanel` (quyền, API, V2AttachmentsPanel, map dòng)
- [x] 3.2.2 Nối config/overlays, enum `GARAGE_ITEMS`
### Phase 4 — QC
- [/] 4.1.1 E2E `e2e/garage-pr-ai-attachment.e2e.mjs` 21/21 PASS (AI giả lập, DB erp_greenway_staging); commit/push/CI chờ user yêu cầu
- [x] 4.2.1 Cập nhật module skill + /sync-agents

## ⏸️ Session Checkpoint (2026-12-03)
- **Active Task**: 4.1.1 (phần commit/push)
- **Tiến độ chi tiết**: Code API + web xong. API jest: ai-hub-garage 23/23, procurement-requests-garage + file-attachments 86/86, tsc sạch. Web: tsc, eslint (max-warnings 0), prettier sạch; vitest ai-hub + procurement + garage-procurement-requests 59 file / 318 test PASS (+ panel garage 5/5). E2E 21/21 PASS.
- **Git Status**: chưa commit cả erp-api và erp-web.
- **Hành động tiếp theo khi Resume**: user yêu cầu thì commit → pull --rebase github-industries erp-master → push (API trước, web sau) → theo dõi CI.
