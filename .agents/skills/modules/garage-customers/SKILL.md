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
  - `domain/`: record, form, `validateGarageCustomerForm` (tên bắt buộc, đủ 9 số).
  - `components/molecules/customer-phone-field`: `CustomerPhoneField`, `CustomerPhoneInput`, `useCustomerPhoneField`; `hooks/useCustomerPhoneSearch`.
  - `components/organisms/`: cột bảng và view, form, xe, phiếu tiếp nhận, phiếu dịch vụ, công nợ.
  - `drawers/GarageCustomerDrawer`: tab `info`, `vehicles`, `history`, `debt`; tạo mới chỉ có `info`; `onCreated`, `onOpenCase`.
  - `hooks/useGarageCustomerListController`: quyền, drawer, xóa, view `overview`/`all`.

## 2. Route và quyền

- PageKey `garage-customer-profiles`, URL `/garage-customer-profiles`, menu Garage, `adminOnly` (`GARAGE_V2_TEST_EMAILS`) kèm quyền `garage_customers:read`.
- Slug `garage-customers` là slug cũ, trỏ về `garage-debts`. Không dùng lại cho trang này.

## 3. Ô SĐT khách

- Người dùng gõ 9 số sau `+84`; gửi API dạng `84xxxxxxxxx`. Chuẩn hóa ở `src/v2/shared/utils/v2Phone.ts`; ô không gợi ý dùng atom `V2PhoneInput`.
- Trạng thái (`CustomerPhoneStatus`): chưa đủ số, đang tra, khách cũ, khách mới (lưu phiếu thì API tạo khách). Gõ đủ số mà không chọn gợi ý thì tự gắn khách khớp.
- Nơi dùng: `ReceptionInfoFields` (tiếp nhận xe) và `GarageCaseEntryPhoneInput` (đầu phiếu dịch vụ).

## 4. Kiểm thử

- Vitest: `bunx vitest run src/v2/core/garage-customers src/v2/modules/garage-customers`.
- Chưa có E2E riêng (task 4.1.1 của plan `garage-customer-profiles` còn mở).
