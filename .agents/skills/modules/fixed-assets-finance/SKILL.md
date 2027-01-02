---
name: fixed-assets-finance
description: Module tri thức Tài sản và công cụ dụng cụ V2 trong erp-web (route /fixed-assets-finance, lõi src/v2/core/fixed-assets, module src/v2/modules/fixed-assets-finance) và Đơn mua chung (route /procurement-orders-erp, module src/v2/modules/procurement-orders-erp) gồm sổ tài sản, tính hằng tháng, biến động, kiểm kê, báo cáo, nhóm, drawer thẻ, nhập đầu kỳ và phần nhận hàng. Đọc trước khi sửa màn tài sản, khấu hao hoặc đơn mua chung.
---

# Tài sản, CCDC và Đơn mua chung - Frontend (`erp-web`)

Chốt 2026-12-26, KINDU-6380 đến 6383. Quy tắc nghiệp vụ và hạch toán: skill `fixed-assets-finance` và `procurement-orders-erp` của erp-api.

## Tài sản `/fixed-assets-finance`
- PageKey `fixed-assets-finance`, menu Kế toán, Garage, Đào Trí; `?branch=garage` khóa chi nhánh.
- Tab `?tab=`: `assets`, `run`, `movements`, `counts`, `report`, `categories`. `?open=<id>` mở thẻ rồi tự bỏ khỏi URL.
- Lõi `src/v2/core/fixed-assets`: `api`, `domain/fixedAssets.rules.ts`, `components`, `drawers`, `locale`. Module chỉ ghép trang (`pages/FixedAssetsPage.*`).
- Drawer thẻ có ba chế độ `view`, `edit`, `use` (đưa vào dùng). Phiếu biến động mở từ nút Thao tác.
- Dữ liệu mẫu cho test và story: `test/fixedAssets.data.ts`, `test/fixedAssets.story.tsx`.

## Đơn mua chung `/procurement-orders-erp`
- Dùng `ProcurementOrderDrawer` của `core/procurement` với `assetCategories`, `hideInvoiceNo`, `orderExtras` (`OrderReceiptSection`: nhận hàng, gắn hóa đơn, thẻ đã sinh).
- Gửi duyệt, duyệt, phát hành, hủy nằm ở menu chuột phải của dòng, drawer đơn mua không có các nút này (giống đơn mua Garage).

## Liên quan
- Chi phí vận hành Garage: `OpexDepreciationButton` hiện khấu hao đã chốt; drawer ẩn loại khấu hao từ kỳ 01/2027.
- Ngày từ mốc thời gian API: dùng `toV2BusinessDay` để không lệch một ngày.
- E2E `bun run e2e:fixed-assets` (30 kiểm tra, ghi rồi tự dọn; không chạy trên production). Hướng dẫn có hình: `e2e/.artifacts/huong-dan-tai-san/index.html` (không vào git).
