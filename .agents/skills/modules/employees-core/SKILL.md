---
name: employees-core
description: Module tri thức Nhân viên V2 trong erp-web gồm lõi src/v2/core/employees và thin module src/v2/modules/employees-management (route /v2/employees-management, API /api/v2/employees). Chứa cấu trúc, quy tắc ngày giờ VN, quyền theo hành động, CCCD và liên kết với users-management.
---

# Module Tri Thức: Employees V2 - Frontend (`erp-web`)

## 1. Phạm vi

- Route `/v2/employees-management` (menu nhóm `settings`), page key `employees-management`. Quyền collection `employees`: `read` (vào route), `create` (nút thêm), `update` (sửa, đổi trạng thái, xem CCCD đầy đủ), `delete` (xóa, ẩn khi còn tài khoản liên kết).
- Backend: `/api/v2/employees`, xem skill `employees-core` của erp-api. V1 `ErpEmployeesPage` (`/api/v1/employees`) giữ nguyên, không dùng lại.

## 2. Cấu trúc

```text
src/v2/core/employees/                  # lõi họ employees
├── employees.config.type.ts            # EmployeeModuleConfig
├── employees.locale.ts                 # i18n VI/EN v2.employees.*
├── api/                                # employeesApi (employeesV2Api, toEmployeePayload), keys, queries, mutations, dtos
├── domain/                             # employee.ts, rules/employeeDates.ts, rules/employeeRules.ts
├── components/                         # status badge, employee-table (cột, views), employee-form (3 section)
├── drawers/                            # EmployeeDrawer + hook; view mode dùng EmployeeProfileView/EmployeeWorkView (V2DrawerRowList, không ô nhập)
├── hooks/                              # useEmployeeListController, employeeRowActions
└── index.ts                            # barrel @/v2/core/employees
src/v2/modules/employees-management/    # thin module: api delegate, config, page + hook, locale riêng, test
```

## 3. Quy tắc

- Nhiều chi nhánh (2026-12-01): `EmployeeRecord.branchIds/branches`, form `branchIds: string[]` (`V2MultiCombobox` ở `EmployeeWorkSection`, nhãn nối ", " qua `branchLabels`/`mergeBranchChoices` trong `EmployeeForm.helpers.ts`, `branchFallbackOptions` từ `detail.branches`). Dirty so chi nhánh không theo thứ tự (`isSameBranchIds`). Payload: tạo thì bỏ khi rỗng, sửa gửi `[]` để xóa. Bảng: cột `branchIds` (filter key `branchIds`, có ô "(Trống)"), ô hiển thị tên các chi nhánh. Import: ô sửa "Nơi làm việc" chọn nhiều mã, gửi `LVL/ĐT`.
- Tài khoản ngân hàng (2026-12-01): form/record `bankId`, `bankAccountNumber`, `bankAccountName`, `bankBranch` (+ `bank` trong record). Section `EmployeeBankSection`/`EmployeeBankView` (ô chọn ngân hàng có logo qua `resolveBankLogoUrl` của transfer-qr-core, chủ TK tự gợi ý `toBankAccountName(fullName)` khi nhập số mà ô còn trống). `EmployeeApi.listBanks` (`/api/v2/banks-management`, `is_active`), hook `useEmployeeBankOptionsQuery` (value = id). Validate `bankRequired`/`bankAccountRequired`/`invalidBankAccount`. Bảng: cột `bankId`, `bankAccountNumber` ẩn ở view tổng quan. Import: ô sửa "Ngân hàng" là combobox theo mã (value = code).

- Ngày thuần (sinh, vào làm, nghỉ việc) lưu timestamptz: UI làm việc với `yyyy-MM-dd` theo giờ VN, gửi ISO lúc 00:00 +07:00 (`vnDateToIso`) và hiển thị bằng `isoToVnDate`/`formatVnDate`; không dùng `V2TableDateCell` cho các cột này.
- Khi sửa, trường nullable bị xóa gửi `null`; khi tạo, trường rỗng bị bỏ khỏi payload. Mã nhân viên để trống thì backend sinh.
- Bảng chỉ thấy `nationalIdMasked`; form sửa nạp CCCD đầy đủ qua `GET /:id/national-id` (chỉ khi có quyền update). Khối "Tài khoản liên kết" chỉ đọc, liên kết quản lý ở users-management.
- Cột lọc/sort dùng key backend: `employeeCode`, `fullName`, `jobTitle`, `department`, `branchId` (lọc theo danh sách chi nhánh), `phone`, `email`, `birthDate`, `startDate`, `status`. Cột `account` chỉ hiển thị.
- Chi nhánh lấy từ `/api/v2/branches` (response phẳng `items`).
- users-management dùng `usersV2Api.listEmployees` gọi `/api/v2/employees?status=ACTIVE`.

## 3b. Import Excel (2026-12-01)

- API: `EmployeeApi.importPreview(file)` (`POST /api/v2/employees/import?dryRun=true`), `importCommit(file)` (`dryRun=false`), `downloadImportTemplate()` (`GET /import/template`, blob). Multipart qua `postV2Multipart`, timeout 120 s. DTO ở `api/dtos/employeeImport.dto.ts`. Contract backend: skill `employees-core` của erp-api mục 3b.
- Mutation `useEmployeeImportPreviewMutation` / `useEmployeeImportCommitMutation` (commit thành công: `invalidateQueries(keys.all)` và toast số tạo mới/cập nhật).
- UI dạng drawer (2026-12-01, theo yêu cầu: mở từ cạnh như drawer chi tiết): `drawers/EmployeeImportDrawer` (= hook `useEmployeeImportDrawer` + `EmployeeImportDrawerView`, `V2StandardDrawer` size `lg`, 1 cột, tab "Lỗi và cảnh báo" / "Dòng hợp lệ" của drawer, footer: Tải file mẫu (trái), Chọn file khác, Xác nhận import). Phần xem trước ở organism `employee-import-preview` (`EmployeeImportSummary`, `EmployeeImportRowsTable`, `EmployeeImportConfirmDialog`), molecule `employee-import-issues-table` (bỏ tiền tố `Dòng N, cột "X":` của message). Luồng: chọn file (`V2FileUpload`, .xlsx/.csv, 10 MB, 1 file) → tự gọi dry-run → "Xác nhận import" (khóa khi `errorCount > 0`) → `V2ConfirmModal` → ghi. Đóng khi đã có kết quả kiểm tra dùng `confirmOnClose` chuẩn của drawer.
- Module `employees-management` (2026-12-02): `EmployeesManagementActions` là `V2SplitButton` "+ Thêm nhân viên"; mũi tên mở `V2Dropdown` nhóm "Thao tác" có "Import Excel" (chỉ khi `canUpdate`; nút hiện khi `canCreate`, khớp quyền CREATE+UPDATE của API). State `importOpen` trong `EmployeesManagementPage.hook.ts`, drawer gắn khi mở. Tải file mẫu dùng hook `hooks/useEmployeeImportTemplate` (drawer import dùng lại).
- Nghỉ việc (2026-12-02): hộp xác nhận lấy câu từ `employeeStatusConfirmMessage` (`domain/rules`); nhân viên có `linkedUser` thì báo tài khoản liên kết sẽ bị khóa và đăng xuất ngay (`v2.employees.status.confirmDeactivateLinked`). API tự khóa, đi làm lại không tự mở. E2E `e2e/employees-leave-lock.e2e.mjs`.
- Locale: `v2.employees.import.*` (vi + en); nội suy `{{count}}` bằng `fillTemplate` vì `t` của họ chỉ nhận fallback dạng chuỗi.
- Màn kiểm tra import (2026-12-01, làm lại theo việc cần làm): organism `employee-import-review` (`EmployeeImportReview` = dòng tóm tắt + `DrawerSection` "Cần xử lý trước khi import" (thẻ `ImportErrorRowCard` theo người, ô sửa + "Bỏ qua dòng này"), "Vẫn import, để trống thông tin" (`ImportWarningGroup` gom theo cột, nhóm thu gọn, mở ra sửa/bỏ qua từng người), "Đã bỏ qua" (`ImportSkippedList` + Hoàn tác); helper `groupErrorsByRow`/`groupWarningsByColumn`). Ô sửa ở molecule `employee-import-edit-cell` (chi nhánh chọn nhiều, giới tính chọn một, ngày `dd/MM/yyyy`, text ghi khi rời ô). Hook `useEmployeeImportEdits` (cells, skipRows, `setSkipped`, dirty) + `useEmployeeImportAutoCheck` (tự dry-run 600 ms sau lần sửa cuối, chỉ nhận kết quả mới nhất; không có nút "Kiểm tra lại"); `rowNames` nhớ tên theo dòng. Nút chính (`submitLabel`): "Còn N lỗi cần xử lý" / "Đang kiểm tra…" / "Import N nhân viên". Tab drawer: "Kiểm tra" và "Danh sách import". API `importPreview/importCommit(file, overrides?)` gửi field `overrides` (rỗng thì không gửi).

## 4. Kiểm thử

`bunx vitest run src/v2/core/employees src/v2/modules/employees-management src/v2/core/users`.
E2E import: `bun run e2e:employees-import` (tự sinh file xlsx giả, cần `E2E_PASSWORD`; khi erp-api/.env không có `PORT` thì đặt `E2E_API_URL`, `E2E_WEB_URL`; máy Mac đặt `E2E_CHROME_PATH`).

## Xem theo chi nhánh (`?branch=`, KINDU-6092)

- `useEmployeeBranchScope` (gọi trong `useEmployeeListController`) dùng `useV2PageBranchScope("employees")`, cùng quy tắc với lớp khóa chi nhánh bọc trang: `?branch=` nhận khóa nhóm (`garage`), mã kèm số chi nhánh (`PQ01`), mã (`PQ`) hoặc id; quyền giới hạn chi nhánh thì luôn khóa về chi nhánh của mình. Controller trả `branchScope`.
- `useEmployeesQuery({ branchId })` gửi `branchId` cho `GET /api/v2/employees` (API lọc `:branchId = ANY(branch_ids)`); khóa cache có thêm `branchId`.
- Trang `employees-management`: đang xem theo chi nhánh thì mô tả trang ghi "Đang xem nhân sự chi nhánh X", không có nút về toàn công ty (bản đó mở từ menu Quản trị), tạo mới điền sẵn chi nhánh (`EmployeeDrawer.defaultBranchIds`).
- Nhân viên là một bảng chung: nhập ở trang chi nhánh thì trang công ty thấy ngay và ngược lại. Nhân viên chưa gán chi nhánh chỉ hiện ở trang công ty.
- 2026-12-24 (KINDU-6105): quy tắc đọc `?branch=` chuyển về `src/v2/shared/utils/v2PageBranchScope.ts` (`resolveV2PageBranchScope`). Trang Nhân sự nằm trong `V2_BRANCH_SCOPED_PAGES` với `banner: false` (trang tự hiện nhãn chi nhánh), nên gợi ý lọc cột cũng theo chi nhánh.

## Mở hồ sơ từ tên, mã (2027-01-02, KINDU-7237, KINDU-7238)

- Bảng Nhân sự: tên và mã đều bấm được (`V2TableText.onTextClick`).
- `EmployeeDetailProvider` (đặt ở page) giữ một `EmployeeDrawer` chỉ xem; `EmployeeLink` (`employeeId`, `text`) mở drawer đó và chặn sự kiện của dòng. Đang dùng ở Chấm công, Tính lương, BHXH.
- Là chữ thường khi: không có provider, thiếu quyền xem Nhân viên, hoặc không có `employeeId` (người chỉ có trên C12).
- Drawer này có `baseZIndex` 460 để nổi trên `V2BottomSheet` (450) của bảng tháng trên điện thoại.
