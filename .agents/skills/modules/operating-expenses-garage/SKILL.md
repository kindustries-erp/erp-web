---
name: operating-expenses-garage
description: Module tri thức Chi phí vận hành Garage V2 trong erp-web gồm lõi src/v2/core/operating-expenses (kiểu, rule nhóm chi phí, số tiền/OJ, kỳ, lặp tháng, molecules, cột bảng opex-table) và module src/v2/modules/operating-expenses-garage (route /garage-opex-v2 chỉ admin, API /api/v2/operating-expenses-garage, bảng 5 tab theo nhóm chi phí, drawer xem/sửa/tạo/nhân đôi, hộp phạm vi lặp tháng, xuất Excel nền). Đọc trước khi sửa opex garage V2 hoặc dùng lại lõi operating-expenses.
---

# Chi phí vận hành Garage V2 - Frontend (`erp-web`)

## 0a. Cập nhật 2026-12-26 (KINDU-6404): khấu hao lấy từ sổ tài sản

- Từ kỳ 01/2027 không nhập tay loại `KHAU_HAO` (`isAutoDepreciation`); drawer ẩn loại này và hiện ghi chú. Nút `OpexAutoCostButton` (`kind="depreciation"`) hiện số đã chốt theo tháng.
- Từ 02/2027 (KINDU-7177) nhân sự lấy từ bảng lương ở tháng Garage đã chốt, nút `kind="payroll"`. API chặn nhập tay `NHAN_SU` tháng đó, drawer hiện lỗi của API.

## 0. Cập nhật 2026-12-23 (KINDU-6044): thành tab của Kế toán Garage (từ 2026-12-29 tên trang là "Thu chi & công nợ")

- Chi phí vận hành là tab `opex` của `/cashflow-garage`. `useOpexGarageEmbeddedTab()` (export ở barrel module) trả `{ tab, actions, overlays }`: một tab bảng duy nhất, các nhóm chi phí thành `toolbar.filterGroup` ("Nhóm chi phí"); đổi nhóm thì `resetV2TableUrl("opex")` và bảng dựng lại (`resetKey`). Nút và drawer dùng chung với trang riêng qua `OpexGarageListPage.parts.tsx`.
- URL cũ `/garage-opex` (`GarageOpexRoute` ở `v2/app/composition`): có quyền `GARAGE_CASHFLOW` READ thì chuyển sang `/cashflow-garage?tab=opex` bằng `redirectAppPath` (đổi URL và đóng tab cũ trên shell); không có thì vẫn hiện trang riêng `OpexGarageListPage`.
- Menu: mục `garage-opex` có `hiddenWhen` = `GARAGE_CASHFLOW` READ nên chỉ người không mở được Kế toán Garage mới thấy mục riêng (cả `useV2ShellNavSections` lẫn `useV2AdaptedNavSections`).

## 1. Phạm vi
- Route `/garage-opex` (trước là `/garage-opex-v2`), PageKey `garage-opex`, nhãn "Chi phí vận hành Garage", nhóm menu `garage`. Không còn `adminOnly`: ai có quyền `GARAGE` READ đều thấy. Nav: `v2ShellNavigation.config.ts` (`isV2: true`) và `useV2AdaptedNavSections.ts` (`canReadGarageOpex`); nhãn tab ở `useV2AdaptedTabs.ts`; breadcrumb dùng chung `breadcrumb.garageOpex`. V1 đổi thành `/garage-opex-legacy`, chỉ xem.
- Quyền collection `V2ErpResource.GARAGE`: trang bọc `V2PermissionGate` (`read`; thiếu quyền thì hiện 403, không gọi API, test `OpexGarageListPage.gate.test.tsx`); `create` (nút thêm, nhân đôi), `update` (sửa, lặp tháng), `delete` (xóa).
- Backend: skill `operating-expenses-garage` của erp-api. V1 `/garage-opex-legacy` chỉ xem; V2 là trang chính.

## 2. Cấu trúc

```text
src/v2/core/operating-expenses/            # lõi họ opex, không chứa tên module
├── operating-expenses.locale.ts           # v2.operatingExpenses.* (fields, costGroups, categories, source, recurrence, errors)
├── api/                                   # OperatingExpenseApi (interface), createOperatingExpenseKeys
├── domain/types/operatingExpense.types.ts # OpexCostGroup, OpexSource, OpexRecurrenceType/Scope, record, form value
├── domain/rules/                          # costGroup.rule, opexAmount.rule, opexPeriod.rule
└── components/
    ├── molecules/                         # CostGroupBadge, OpexPeriodSelect, OpexAmountFields, OpexRecurrenceFields,
    │                                      # OpexRecurringConfirmModal, OpexSourceNotice
    └── organisms/opex-table/              # buildOpexColumns (+ cột tiền có summary)

src/v2/modules/operating-expenses-garage/  # module mỏng
├── opexGarage.locale.ts                   # v2.opexGarage.*
├── api/                                   # operatingExpensesGarageApi, opexGarageExportApi, queries, mutations
├── drawers/opex-garage-drawer/            # xem/sửa/tạo/nhân đôi + hộp phạm vi lặp tháng
├── drawers/opex-garage-export-drawer/     # xuất Excel nền (cột cố định)
└── pages/opex-garage-list/                # V2ModulePage, 5 tab pill, row actions, xác nhận xóa
```

Lõi dùng chung khác: `src/v2/core/export-jobs` có `useExportJobHistory` (poll 5 giây khi job chạy, tự tải job vừa tạo) và `toExportHistoryItem`. `V2Modal` có `overlayClassName` để đặt modal trên drawer (`className="z-[700]"`, `overlayClassName="z-[699]"`).

## 3. Quy tắc UI
- Rule phía client khớp API: `resolveCostGroup` (COGS → COMMISSION → FINANCIAL gồm `TAI_CHINH`/`LAI_VAY` → OPEX); `selectableCategoryKeys` bỏ `HOA_HONG_SALE`/`HOA_HONG_DV` (tự tính); `validateOpexAmounts` (tối đa 2 số lẻ, OJ cùng dấu và |OJ| ≤ |số tiền|). Ô tiền bỏ dấu phẩy và khoảng trắng người dùng gõ.
- Payload: OJ trống → `"0"`, ghi chú trống → `null`, không lặp thì các trường lặp `null`, không chọn chi nhánh thì không gửi `branchIds`.
- Bảng: tab Tất cả, Chi phí vận hành, Giá vốn, Hoa hồng, Chi phí tài chính (gửi `costGroup`); cột kỳ lọc theo ngày (`periodStart`), cột chi nhánh lọc theo danh sách `/api/v2/branches`; dòng tổng `amount`, `ojAmount` lấy từ `summaries` của API.
- Drawer: dòng `isReadOnly` (sinh từ phiếu chi) hiện cảnh báo khóa và tắt sửa/xóa; dòng `KGARA_V1` hiện ghi chú "chép từ V1 trước đây, nay không còn đồng bộ" (từ 2026-12-16). Nhân đôi bỏ lặp tháng và loại hoa hồng tự tính.
- Sửa dòng có lặp mà giữ nguyên kỳ: mở `OpexRecurringConfirmModal` chọn "Chỉ kỳ này" / "Kỳ này và các kỳ sau" rồi gọi `apply-recurring`; còn lại gọi `PATCH`.
- Xóa qua `V2ConfirmModal` (xóa mềm).
- Xuất Excel: chế độ theo kỳ (`periodFrom`, `periodTo`, `costGroup` của tab) hoặc theo bộ lọc hiện tại (query bảng bỏ `page`, `pageSize`, `summary_keys`).

## 4. Kiểm thử
- Vitest: `bunx vitest run src/v2/modules/operating-expenses-garage src/v2/core/operating-expenses src/v2/core/export-jobs`.
- Nav: `src/core/components/layout/adapters/__tests__/useV2AdaptedNavSections.test.ts`.
- E2E: `bun run e2e:operating-expenses-garage` (10 kiểm tra, desktop + 390×844), chi tiết ở skill `erp-e2e-playwright`.
- Mock `@/modules/auth/domain/authStore` trong test phải tự chứa (không import fixtures), nếu không vitest treo do import vòng.

## 5. Việc để sau
- Chuyển cases-garage sang `useExportJobHistory`.
- Trang `/opex` công ty có thể dùng lại lõi `operating-expenses` (đổi `OperatingExpenseApi`).
- Khi V2 thay V1: đổi URL chính sang `/garage-opex`, giữ slug cũ làm `LEGACY_SLUGS`, bỏ `adminOnly`.
