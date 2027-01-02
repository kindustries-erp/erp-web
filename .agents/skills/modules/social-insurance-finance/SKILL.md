---
name: social-insurance-finance
description: Module tri thức Bảo hiểm xã hội V2 trong erp-web (route /social-insurance-finance, lõi src/v2/core/social-insurance, module src/v2/modules/social-insurance-finance) gồm tab Tổng quan, Bảng đóng và C12, Tăng giảm, nạp và gỡ C12, mã số BHXH, ghi chú dòng lệch. Đọc trước khi sửa màn BHXH.
---

# Bảo hiểm xã hội - Frontend (`erp-web`)

Chốt 2027-01-02, KINDU-7176. Quy tắc so C12: skill `social-insurance-finance` của erp-api.

## Trang `/social-insurance-finance`
- PageKey `social-insurance-finance`, menu Quản trị, Garage, Đào Trí; `?branch=garage` khóa chi nhánh.
- URL: `?tab=overview|sheet|changes`, `?period=yyyy-MM`, `?sheet=<id chi nhánh>`. Tab dạng chip ở `pages/SocialInsurancePage.tabs.tsx`.
- Quyền `social_insurance`: `read` xem và xuất Excel; `update` nạp, gỡ C12, khai mã số, ghi chú.

## Lõi `src/v2/core/social-insurance`
- Phụ thuộc `core/payroll` (`payMoney`, `ExcelImportDrawer`, `useOpenDetail`) và `core/attendance` (tháng, `SheetKey`), không có chiều ngược lại.
- `InsuranceSheetPanel`: chưa nạp C12 thì bảng ẩn cột so sánh. `InsurancePersonDrawer`: mã số chỉ khai cho nhân viên ERP; ghi chú chỉ có khi đã nạp C12.
- Query luôn tải lại khi mở vì số đóng đổi theo bảng lương.
- Dữ liệu mẫu: `test/insurance.data.ts`, `test/insurance.story.tsx`.

## E2E
`bun run e2e:payroll-settlement`, xem skill `erp-e2e-playwright`.
