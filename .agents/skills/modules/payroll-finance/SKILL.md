---
name: payroll-finance
description: Module tri thức Tính lương V2 trong erp-web (route /payroll-finance, lõi src/v2/core/payroll, module src/v2/modules/payroll-finance) gồm tab Tổng quan, Bảng lương, Hồ sơ lương, Mức pháp định, phiếu lương, gửi và xác nhận phiếu, trang Phiếu lương của tôi (/my-payslips), đối soát tiền đã chi, nạp và xuất Excel, chốt và bỏ chốt. Đọc trước khi sửa màn lương hoặc hồ sơ lương.
---

# Tính lương - Frontend (`erp-web`)

Chốt 2027-01-02, KINDU-7175, KINDU-7176, KINDU-7177. Quy tắc nghiệp vụ: skill `payroll-finance` của erp-api.

## Trang `/payroll-finance`
- PageKey `payroll-finance`, menu Quản trị, Garage, Đào Trí; `?branch=garage` khóa chi nhánh (`V2_BRANCH_SCOPED_PAGES`).
- URL giữ trạng thái: `?tab=overview|sheet|payments|summary|profiles|settings`, `?period=yyyy-MM`, `?sheet=<id chi nhánh>`.
- Tab dạng chip giống `/cases-garage`, dựng ở `pages/PayrollPage.tabs.tsx`. Danh sách chi nhánh lấy từ `overview`.
- Quyền `payroll`: `update` sửa hồ sơ, khoản phát sinh, nạp file; `approve` chốt, bỏ chốt, duyệt mức. Người giới hạn chi nhánh chỉ xem tab Mức pháp định (`companyWide`).

## Lõi `src/v2/core/payroll`
- Phụ thuộc `core/attendance` (tháng, `SheetKey`, `ImportIssueTable`), không có chiều ngược lại.
- `PayrollSheetPanel`: bảng nháp do API tính lúc xem nên query luôn tải lại khi mở. `blockers` là câu chữ từ API, còn việc thì khóa nút chốt.
- `PayslipDrawer`: phiếu lương và ô nhập khoản phát sinh, chỉ gửi khoản vừa đổi; số tiền 0 là xóa.
- `PayrollProfileDrawer`: lưu theo tháng áp dụng. `paidBy` có giá trị là chi nhánh khác trả lương: chỉ hiện tên, không mở được.
- `PayrollSettingDrawer`: thêm mới thì chép số của bộ gần nhất. Sửa xong phải duyệt lại.
- `ExcelImportDrawer` là khung nạp Excel chung (BHXH cũng dùng); `PayrollImportDrawer` chỉ ghép cho hồ sơ lương và khoản phát sinh (`kind`).
- Mở chi tiết từ bảng: dùng `useOpenDetail`. `onRowClick` của `V2StandardTable` chỉ chạy trên máy tính, điện thoại mở bằng menu của thẻ.
- Phiếu lương: cột trạng thái ở bảng lương, nút "Gửi phiếu" chỉ gửi người chưa gửi hoặc số đã đổi; trả lời khiếu nại trong `PayslipDrawer`.
- `PaymentPanel` (tab Đối soát chi): gợi ý chỉ tích sẵn trong `PaymentMatchDrawer`, bấm khớp mới lưu. Cần bảng lương đã chốt.
- `PayrollSummaryPanel` (tab Tổng hợp): kỳ đã chốt, tháng này hoặc từ đầu năm, gộp theo chi nhánh, tháng, phòng ban. Cột số người không cộng vì một người có thể ở nhiều dòng.
- Nút "Mở bút toán" ở bảng lương đã chốt: cần `JOURNAL_ENTRIES` READ, mở `/journal-entries-finance?open=<id>`.

## Trang `/my-payslips`
Mục Cá nhân, mọi người đăng nhập đều thấy, không cần quyền, ẩn khi đăng nhập hộ (`personalOnly`). Tài khoản phải nối với nhân viên. Trả lời phiếu gửi kèm `sentAt` để không xác nhận nhầm phiếu vừa gửi lại.
- Dữ liệu mẫu cho test và story: `test/payroll.data.ts`, `test/payroll.story.tsx`.

## E2E
`bun run e2e:payroll`: một nhân viên giả ở Phổ Quang rồi tự dọn, dừng nếu Phổ Quang đã có công hoặc lương của tháng thử. Tài khoản chạy cần quyền `payroll` và `attendance`. Không tự duyệt mức pháp định. Không chạy trên production.

`bun run e2e:payroll-settlement`: gửi phiếu, khiếu nại, xác nhận, C12; cần thêm quyền `social_insurance`.
