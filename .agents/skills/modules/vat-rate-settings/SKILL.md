---
name: vat-rate-settings
description: Trang Thuế suất VAT (`/vat-rate-settings`, Thiết lập chung) và mức VAT mặc định dùng chung cho phiếu dịch vụ, hóa đơn nháp - core `src/v2/core/vat-rates/`, module `src/v2/modules/vat-rate-settings/`, hook `useDefaultVatRate`.
---

# `vat-rate-settings` (Web V2)

Không viết cứng thuế suất VAT mặc định ở bất kỳ đâu trong web. Danh sách mức hợp lệ lấy từ `VAT_PERCENT_RATES`, mức mặc định lấy từ `useDefaultVatRate`.

## Cấu trúc
- **Core `src/v2/core/vat-rates/`**: `VAT_PERCENT_RATES` (0, 5, 8, 10), `resolveVatRate(rates, at)`, `vatRateStatus`, `vnDay`. Quy tắc giống `pickVatRate` của erp-api: mức có ngày hiệu lực gần nhất không sau ngày đó (giờ Việt Nam); trước mọi mức thì lấy mức đầu tiên.
- **Module `src/v2/modules/vat-rate-settings/`**: API `/api/v2/vat-rate-settings`, `useVatRatesQuery`, `useDefaultVatRate(at?)`, `useVatRateMutations`, trang `VatRateSettingsPage`.
- Quyền: ai đăng nhập cũng đọc được mức thuế; menu cần `COMPANY_PROFILE` `READ`, thêm, sửa, xóa cần `COMPANY_PROFILE` `UPDATE`.

## Nơi đọc mức mặc định
- **Phiếu dịch vụ**: `useGarageCaseVatRecord(record, completedAt)` gắn `record.defaultVatRate`; mọi phép tính, bản in, hộp "Khách muốn xuất hóa đơn" đọc từ `record`. Màn hình mới tính tiền bảo hiểm phải gắn qua hook này, nếu không thì thuế ra 0%.
- **Hóa đơn nháp nhập tay V2**: dòng mới có `taxRate: ""` (chưa chọn), `fillEinvoiceDefaultTax` điền lúc hiển thị và gửi. Chưa tải được mức thì báo lỗi `lineTax`, không ngầm lấy 0%.
- **Hóa đơn nháp V1** `SinvoiceDraftModal`: `tax_rate` để trống rồi điền lúc hiển thị và gửi.

## Khi chưa tải được mức thuế
- Khối tổng của phiếu (`GarageCaseEntryTotals`) cảnh báo số đang thiếu thuế, bản in A4 bị chặn (`isGarageCaseVatRateMissing`).
- E2E: `bun run e2e:vat-rate-settings`.
