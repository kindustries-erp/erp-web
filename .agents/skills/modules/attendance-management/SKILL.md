---
name: attendance-management
description: Module tri thức Chấm công V2 trong erp-web (route /attendance-management, lõi src/v2/core/attendance, module src/v2/modules/attendance-management) gồm tab Tổng quan theo chi nhánh, tab Bảng công (lưới tháng, bản điện thoại), nạp Excel, công chuẩn, chốt và bỏ chốt. Đọc trước khi sửa màn chấm công hoặc ký hiệu công.
---

# Chấm công - Frontend (`erp-web`)

Chốt 2027-01-01, KINDU-7174. Quy tắc nghiệp vụ: skill `attendance-management` của erp-api.

## Trang `/attendance-management`
- PageKey `attendance-management`, menu Quản trị, Garage, Đào Trí; `?branch=garage` khóa chi nhánh (`V2_BRANCH_SCOPED_PAGES`).
- URL giữ trạng thái: `?tab=overview|sheet`, `?period=yyyy-MM`, `?sheet=<id chi nhánh>`. Không có `sheet` thì mở chi nhánh đầu tiên có nhân viên.
- Tab dạng chip giống `/cases-garage`: `V2ModulePageTabVariant.HEADER`, `badgeCount` + `metrics` + `tooltipRows`, dựng ở `pages/AttendancePage.tabs.tsx`.
- Danh sách chi nhánh của ô chọn lấy từ `overview` (API đã lọc theo quyền), không gọi API chi nhánh.

## Lõi `src/v2/core/attendance`
- `domain/attendance.rules.ts`: ký hiệu, tông màu (`CODE_TONE`), tháng hợp lệ, thứ trong tuần.
- `AttendanceSheetPanel` chọn `AttendanceGridTable` (máy tính) hoặc `AttendanceMemberList` (điện thoại); cả hai nhận `AttendanceGridViewProps`.
- Lưới dùng thẻ `<table>` riêng vì `V2StandardTable` không có lưới ngày; hàng bọc `React.memo`, mỗi lúc chỉ một ô mở `V2Popover`.
- Bấm ký hiệu là lưu ngay một ô. `cell.elsewhere` (đã chấm ở chi nhánh khác) chỉ xem, viền nét đứt.
- Quyền `attendance`: `update` để chấm, nạp file, sửa công chuẩn; `approve` để chốt, bỏ chốt.
- Dữ liệu mẫu cho test và story: `test/attendance.data.ts`, `test/attendance.story.tsx`.

## E2E
`bun run e2e:attendance`: tạo hai nhân viên giả ở Phổ Quang rồi tự dọn, dừng nếu Phổ Quang đã có công của tháng thử. Tài khoản chạy cần quyền `attendance`. Không chạy trên production.
