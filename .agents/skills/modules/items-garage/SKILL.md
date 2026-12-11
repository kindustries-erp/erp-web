---
name: items-garage
description: Danh mục hàng Garage trong erp-web (trang /garage-items, core src/v2/core/items-garage gồm API, bảng, drawer xem/sửa) và gợi ý mã hàng cho bảng dòng chứng từ (LineItemCodeFieldProvider, GarageItemCodeField, GarageItemSearchField).
---

# items-garage (web)

Gợi ý mã hàng từ danh mục garage cho bảng dòng chứng từ. Ghi nhận 2026-11-12.

## 1. Cấu trúc
- `src/v2/shared/context/LineItemCodeFieldContext.tsx`: `LineItemCodeInput` (ô mã mặc định `V2Input`) và `LineItemCodeFieldProvider` để module thay ô mã. Dùng trong `ProcurementLinesEditor` (PR/PO) và `GoodsReceiptLinesTable`. Module erp không bọc provider nên không đổi hành vi.
- `src/v2/modules/items-garage/`: `listGarageItemOptions(search)` (`GET /api/v2/items-garage`, cần `garage_items:read`) và `GarageItemCodeField` (V2Input + `datalist`, debounce 250ms, từ 2 ký tự).

## 2. Hành vi
- Gõ tự do; mã chưa có sẽ được API tạo khi lưu chứng từ (`source = MANUAL`).
- Gõ đúng một mã gợi ý thì điền tên (và đơn vị ở phiếu nhận hàng) nếu ô đang trống, không ghi đè.
- Bọc provider ở `GarageProcurementRequestsPage` (PR, PO) và `GarageGoodsReceiptsPage`.

## 3. Lưu ý
- Thiếu quyền đọc danh mục: truy vấn lỗi, ô vẫn nhập tay bình thường (`retry: false`).

## 4. Danh mục nối với kho và phiếu (2026-12-05)

- Bảng tồn kho garage hiện cột loại hàng và nhóm sản phẩm lấy từ danh mục (xem skill `inventory-movements-garage`).
- Dòng phiếu dịch vụ tìm hàng bằng `GarageItemSearchField`.

## 5. Trang Danh mục hàng và core họ items-garage (2026-12-10)

- Core `src/v2/core/items-garage/` (import qua barrel `@/v2/core/items-garage`, có `core.manifest.json`): `domain/` (`GarageItem`, `GarageItemType`, rules gồm `validateGarageItemForm`, `isGarageItemFormDirty`, `formatGarageItemPrice`), `api/` (`garageItemsV2Api`, `garageItemsKeys`, `useGarageItemsQuery`, mutation lưu và xóa), organisms `garage-item-table` (cột, view), `garage-item-form` (chỉ chế độ sửa), `garage-item-view` (chế độ xem bằng `V2DrawerRowList`), `drawers/GarageItemDrawer` + `.hook.ts`. Locale `v2.itemsGarage.*` ở `itemsGarage.locale.ts` của core.
- Module `src/v2/modules/items-garage/`: page `GarageItemsPage` (`V2ModulePage`) + `GarageItemsPage.hook.tsx`, các ô gợi ý mã (`GarageItemCodeField`, `GarageItemSearchField`, `listGarageItemOptions`), test tích hợp trang.
- Route `/garage-items`, quyền `GARAGE_ITEMS` (create, update, delete). E2E: `bun run e2e:garage-items` (chỉ đọc).
- Plane: KINDU-3971.
