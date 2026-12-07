# Tin Zalo xác nhận tiếp nhận xe (template ZBS 678505)

## Mục tiêu
Khi phiếu tiếp nhận xe chuyển sang **Đã nhận xe** (RECEIVED), xếp 1 tin Zalo ZBS gửi khách theo template cấu hình ở màn **Chăm sóc khách Zalo → Cài đặt** (mặc định 678505). Bật/tắt riêng, không ảnh hưởng chiến dịch Cảm ơn sau dịch vụ.

## Quyết định đã chốt (2026-12-07)
- Thời điểm: lúc xác nhận nhận xe (`VehicleReceptionWorkflowService.receive`), không gửi từ phiếu nháp.
- Ngoài khung giờ / Chủ nhật (nếu bật "Không gửi Chủ nhật"): dời sang đầu khung giờ kế tiếp.
- Không tính vào giới hạn "tối đa N tin/SĐT/30 ngày"; chỉ chặn trùng theo phiếu (`dedupe_key = RECEPTION:<id>`) và cờ không nhận tin.
- Nguồn tham số: tên khách, biển số, tên xe, mã phiếu tiếp nhận, ngày giờ nhận xe, cố vấn (người xác nhận nhận xe), chi nhánh.
- Phiếu tiếp nhận không có cột chi nhánh: nguồn "Chi nhánh" lấy từ phiếu dịch vụ liên kết, chưa liên kết thì rỗng.

## Phase 1: DB (erp-api)
- [x] 1.1.1 Migration: `customer_care_messages_garage.reception_id uuid null` + index; seed dòng setting `RECEPTION_RECEIVED` (tắt, `template_id = '678505'`, param map rỗng).

## Phase 2: API (erp-api)
- [x] 2.1.1 Enum: campaign `RECEPTION_RECEIVED`, anchor `RECEPTION_RECEIVED`; cho bật (phase 1 list), không đòi `delayDays`.
- [x] 2.1.2 Nguồn template: `receptionNo`, `receivedAt` (HH:mm DD/MM/YYYY), `advisorName`, `branchName`; spec.
- [x] 2.2.1 Xếp tin ngay sau khi giao dịch `receive` commit (transaction riêng, lỗi chỉ ghi log): setting bật → insert PENDING (`ON CONFLICT DO NOTHING`), `scheduledAt` = bây giờ hoặc đầu khung giờ kế tiếp; thiếu khách/SĐT sai/opt-out → ghi `SKIPPED_*`. Lỗi xếp tin không làm hỏng việc nhận xe.
- [x] 2.2.2 Dispatch chạy theo từng chiến dịch đang bật; kiểm lại cho tin tiếp nhận: phiếu còn, không hủy/xóa, SĐT hợp lệ, opt-out; bỏ đếm tần suất 30 ngày.
- [x] 2.2.3 Nhật ký tin: trả `receptionId`, `receptionNo` (join phiếu tiếp nhận) bên cạnh mã phiếu dịch vụ.
- [x] 2.3.1 Spec: settings, enqueue khi receive, dispatch recheck, template data.

## Phase 3: UI (erp-web)
- [x] 3.1.1 Domain/locale: campaign `RECEPTION_RECEIVED` "Xác nhận tiếp nhận xe", nguồn tham số mới (VI + EN).
- [x] 3.1.2 Tab Cài đặt: thêm thẻ chiến dịch thứ hai (bật/tắt, khung giờ, bỏ Chủ nhật, template, tham số, gửi thử); ẩn trường không áp dụng (gửi sau N ngày, giới hạn 30 ngày).
- [x] 3.1.3 Nhật ký tin: cột chiến dịch + mã phiếu tiếp nhận; test.

## Phase 4: QC
- [x] 4.1.1 jest + vitest phạm vi; E2E bật chiến dịch, xác nhận nhận xe, thấy tin PENDING/SKIPPED_DEV trong nhật ký.
- [ ] 4.1.2 Commit/push khi anh yêu cầu.

## ⏸️ Session Checkpoint
- **Active Task**: 4.1.2 (chờ anh yêu cầu commit/push). Migration 20261207090000 đã chạy trên erp_greenway_staging. E2E customer-care-garage 28/28 PASS (2026-12-07); sửa thêm DTO lọc chiến dịch nhật ký tin.
