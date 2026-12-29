---
name: garage-customers-web
description: Module Frontend V2 Khách hàng garage (garage-customers, PageKey garage-customer-profiles) và ô SĐT khách dùng trên phiếu tiếp nhận, phiếu dịch vụ; ghép lõi họ `src/v2/core/garage-customers`. Đọc trước khi sửa danh mục khách garage hoặc ô tra khách theo SĐT.
---

# Khách hàng garage (V2)

Hợp đồng API: skill API `garage-customers` mục 0.

## 1. Ranh giới module và core

- **Module** `src/v2/modules/garage-customers/`: `garageCustomers.config.ts` (`tableId` `v2-garage-customer-profiles-table`, key cache `v2-garage-customer-profiles`, quyền `V2ErpResource.GARAGE_CUSTOMERS`), `pages/GarageCustomersPage` (+ `.hook`), locale `v2.garageCustomerProfiles.*`.
- **Core** `src/v2/core/garage-customers/` (khóa `v2.garageCustomers.*`, `v2.garageCustomersPage.*`):
  - `api/`: `garageCustomersApi` (`/api/v2/garage-customers`), `garageCustomerDocumentsApi` (phiếu dịch vụ qua `/api/v2/cases-garage/by-garage-customer/:id`, phiếu tiếp nhận qua `/api/v2/vehicle-receptions-garage?customerId=`), keys, query, mutation.
  - `domain/`: record, form, enum `GarageCustomerType` (`INDIVIDUAL` | `COMPANY` | `INSURER` | `SUPPLIER` | `INTERNAL` | `OUTSOURCE`, khớp API; `isCompanyCustomer` = mọi loại trừ `INDIVIDUAL`), `validateGarageCustomerForm` (tên bắt buộc, đủ 9 số; CCCD 12 số và MST 10 số hoặc `10-3` không bắt buộc, CCCD chỉ kiểm với cá nhân, MST kiểm với mọi loại).
  - `components/molecules/customer-phone-field`: `CustomerPhoneField`, `CustomerPhoneInput`, `useCustomerPhoneField`; `hooks/useCustomerPhoneSearch`.
  - `components/organisms/`: cột bảng và view, form, xe, phiếu tiếp nhận, phiếu dịch vụ, công nợ.
  - `drawers/GarageCustomerDrawer`: tab `info`, `vehicles`, `history`, `debt`; tạo mới chỉ có `info`; `onCreated`, `onOpenCase`.
  - `hooks/useGarageCustomerListController`: quyền, drawer, xóa, view `overview`/`all`.

## 1a. Loại khách: cá nhân và công ty

- Form drawer có ô chọn `V2RadioCardGroup` (inline) ở đầu. Mọi loại đều có Mã số thuế (cá nhân từ 2026-12-28). Cá nhân hiện thêm CCCD và Ngày sinh. Các loại tổ chức (Công ty, Bảo hiểm, Nhà cung cấp, Nội bộ, Gia công ngoài) không có CCCD và Ngày sinh, nhãn tên đổi thành "Tên công ty".
- `toGarageCustomerPayload` gửi `customerType`; loại tổ chức gửi null cho CCCD và ngày sinh, MST luôn gửi. API cũng tự xóa, nên hai phía khớp nhau.
- CCCD và MST duy nhất phía API; trùng thì API trả 409 kèm mã khách và drawer hiện toast lỗi đó.
- Bảng: cột `customerType` (badge, lọc `headerFilter.select`) và cột `identityNumber`. View `overview` hiện Loại khách, view `all` hiện đủ cột.

## 1b. Gợi ý theo loại khách và tạo khách từ phiếu (2026-12-21)

- `garageCustomersApi.suggest(q, limit, customerType?)` và `useCustomerNameSearch(name, { customerType })`. Có `customerType` thì gọi API với `limit` 20 ngay cả khi chưa gõ gì, để dropdown liệt kê sẵn. Khóa cache `nameSuggest(q, customerType)`.
- Drawer khách nhận `initialForm` (chỉ áp dụng khi tạo mới, mount lại mỗi lần mở) để điền sẵn tên, SĐT và loại khách.
- Phiếu dịch vụ dùng `GarageCaseCustomerCreateDrawer` (`core/cases-garage/.../garage-case-customer-create`), mở từ nút "+" của ô Khách hàng và ô Bên bảo hiểm. Nút chỉ hiện khi có quyền `garage_customers:create`.

## 2. Route và quyền

- PageKey `garage-customer-profiles`, URL `/garage-customer-profiles`, menu Garage. Mở theo quyền `garage_customers:read` (từ 2026-12-14, KINDU-4625), không chặn theo email admin: route trong `App.tsx` không bọc `adminOnly`, nav V2 không có `adminOnly`, nav adapter chỉ kiểm quyền. Trang tự chặn bằng `V2PermissionGate` (thiếu quyền thì 403); Thêm/Sửa/Xóa theo quyền create/update/delete.
- Slug `garage-customers` là slug cũ, trỏ về `garage-debts`. Không dùng lại cho trang này.

## 3. Ô SĐT khách

- Người dùng gõ 9 số sau `+84`; gửi API dạng `84xxxxxxxxx`. Chuẩn hóa ở `src/v2/shared/utils/v2Phone.ts`; ô không gợi ý dùng atom `V2PhoneInput`.
- Trạng thái (`CustomerPhoneStatus`): chưa đủ số, đang tra, khách cũ, khách mới (lưu phiếu thì API tạo khách). Gõ đủ số mà không chọn gợi ý thì tự gắn khách khớp.
- Nơi dùng: `ReceptionInfoFields` (tiếp nhận xe) và `GarageCaseEntryPhoneInput` (đầu phiếu dịch vụ).

## 4. Kiểm thử

- Vitest: `bunx vitest run src/v2/core/garage-customers src/v2/modules/garage-customers`.
- E2E: `bun run e2e:garage-customers` (menu theo quyền, tạo khách cá nhân/công ty, chặn trùng MST; 13 kiểm tra, tự xóa mềm dữ liệu thử).
