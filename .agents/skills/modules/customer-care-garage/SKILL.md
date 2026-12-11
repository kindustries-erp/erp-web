---
name: customer-care-garage-web
description: Module Frontend V2 Chăm sóc khách garage qua Zalo OA (customer-care-garage) trong erp-web, ghép lõi họ customer-care-garage (`src/v2/core/customer-care-garage/`). Trang `/garage-customer-care` (admin-only) gồm tab Cài đặt chiến dịch, Nhật ký tin, Đánh giá, Không nhận tin, Báo cáo tháng; điều hướng từ thông báo đánh giá và cảnh báo Zalo.
---

# Chăm sóc khách garage qua Zalo (V2)

## 1. Ranh giới module và core

- **Core** `src/v2/core/customer-care-garage/` (barrel `@/v2/core/customer-care-garage`, khóa i18n `v2.customerCareGarage.*` trong `customer-care-garage.locale.ts`):
  - `api/customerCareApi.ts`: `CUSTOMER_CARE_BASE = /api/v2/customer-care-garage`. Endpoint: `settings` (GET), `settings/:key` (PATCH), `settings/:key/test-send` (POST), `zalo/connection` (GET, không trả token), `notify-recipients`, `messages` / `feedbacks` / `opt-outs` (list phân trang), `feedbacks/:id/handling` (PATCH), `opt-outs` (POST, DELETE `:id` = thu hồi), `messages/:id/send-now` (POST), `reports/monthly?month=`. Query/mutation react-query trong `api/queries`, `api/mutations`, key ở `customerCareKeys`.
  - `domain/customerCare.ts`: chiến dịch `THANKS_AFTER_SERVICE`, `RECEPTION_RECEIVED`…; `CareSetting` (giờ gửi, bỏ Chủ nhật, `templateId`, `templateParamMap` tham số template → trường dữ liệu, dedupe, giới hạn/30 ngày, ngưỡng đánh giá thấp + người nhận cảnh báo); `ZaloConnectionInfo` (`OK` / `TOKEN_INVALID` / `NOT_CONFIGURED`); dòng tin, đánh giá, opt-out (nguồn `ZALO_WITHDRAW` / `ZALO_BLOCK` / `STAFF`). `customerCareRules.ts`: `currentCareMonth`, rule hiển thị.
  - Organisms (mỗi component một thư mục, có stories): `CareSettingsPanel` (ghép `CareConnectionCard` + các `CareCampaignCard`), `CareCampaignCard` (+ `CareCampaignCard.hook.ts`), `CareSettingsForm`, `CareParamMapEditor`, `CareTestSendModal`, `CareSendNowModal`, `CareFeedbackHandlingModal`, `CareOptOutCreateModal` (ô `V2PhoneInput` +84), `CareOptOutRevokeModal`, `CareReportPanel` (`V2DrawerRowList`), cột bảng trong `care-tables/`.
  - `test/`: `customerCare.fixtures.ts` và `CareStoryProvider` (QueryClient nạp sẵn dữ liệu, không gọi API) dùng chung cho stories và test.
- **Module** `src/v2/modules/customer-care-garage/`:
  - `customerCareGarage.config.ts`: `permissionCollection`, `tableIds`, `caseUrl` (mở phiếu dịch vụ `/garage-cases-v2?open=<id>`), `CUSTOMER_CARE_TABS` = settings, messages, feedbacks, optOuts, report.
  - `pages/CustomerCareGaragePage` (`V2ModulePage`) + `.hook.ts` (tab qua `?tab=`, mở đánh giá qua `?open=`), `.tabs.tsx` (định nghĩa tab bảng), `.actions.tsx` (`buildCareRowActions`: xử lý đánh giá, gửi ngay, thu hồi opt-out).

## 2. Routing, PageKey và điều hướng

- PageKey `garage-customer-care`, URL `/garage-customer-care` (đăng ký `shared/types`, `pageUrl.ts`, `appStore/constants.ts`, breadcrumb Garage → Chăm sóc khách Zalo).
- `App.tsx`: `adminOnly(<CustomerCareGarageV2Page />, GARAGE_V2_TEST_EMAILS)`. Menu Garage trong `v2ShellNavigation.config.ts` (`adminOnly`) và `useV2AdaptedNavSections` (kiểm email admin).
- `notificationTargetRoutes.ts`: `CUSTOMER_CARE_FEEDBACK_GARAGE` → `?tab=feedbacks&open=<id>`; `CUSTOMER_CARE_GARAGE` (cảnh báo token/số dư/cấu hình) → `?tab=settings`.

## 3. Quyền

- `V2ErpResource.GARAGE_CUSTOMER_CARE` (`garage_customer_care`): READ trang và menu; UPDATE sửa cài đặt chiến dịch, gửi thử, gửi ngay, xử lý đánh giá; CREATE thêm số không nhận tin; DELETE thu hồi opt-out. Resource chưa có trong enum V1 nên adapter V1 dùng chuỗi trực tiếp.

## 4. Kiểm thử

- Unit: test cạnh file cho các modal, `CareSettingsForm`, `CareConnectionCard`, `CareReportPanel`, hook trang; mock `customerCareApi`.
- E2E: `bun run e2e:customer-care-garage` (cờ, các tab, báo cáo tháng, tạo phiếu tiếp nhận sinh tin chờ gửi). Lưu ý: bước cuối tắt chiến dịch `RECEPTION_RECEIVED` trên DB đang chạy.
