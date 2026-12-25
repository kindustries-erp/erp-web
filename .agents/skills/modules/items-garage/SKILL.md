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

## Nhóm hàng và tài khoản kế toán (2026-12-20, KINDU-5375/5376)
- Trang `/garage-items` có tab `groups` (bảng client, `GarageItemGroupsTab.hook.tsx`); nút tạo đổi theo tab, kể cả khi mở thẳng `?tab=groups`. Drawer `GarageItemGroupDrawer` trong `core/items-garage`: có quyền sửa thì hiện `garage-item-group-form`, chỉ có quyền xem thì hiện `garage-item-group-view` (`V2DrawerRowList`, không có ô nhập).
- Drawer mã hàng: ô Nhóm là combobox từ danh mục nhóm; mục "Tài khoản kế toán" có 3 ô ghi đè, để trống thì gợi ý tài khoản theo nhóm. Chế độ xem hiện tài khoản hiệu lực kèm nguồn.
- Ô chọn tài khoản chỉ gồm tài khoản gốc đang dùng (`useGarageItemAccountOptions`). Query nhóm dùng khóa `garageItemsKeys.groups()` nên lưu nhóm làm mới cả danh sách mã hàng.

## Giá mua, giá bán và thêm mã từ phiếu dịch vụ (2026-12-21)
- API có thêm `purchasePrice` (cột `purchase_price`). Bảng và drawer hiện "Giá mua" rồi "Giá bán" (`unitPrice`, trước đây nhãn "Đơn giá"). Form dùng helper `money()` trong `GarageItemFormSections`.
- `GarageItemDrawer.hook` nhận `initialForm` (điền sẵn khi tạo) và `onCreated(item)`; mutation `onSaved(item)` trả bản ghi vừa lưu.
- Chọn mã ở dòng phiếu: `toGarageItemPick` (`modules/items-garage/components/garageItemPick.ts`) đưa giá bán vào Đơn giá và giá mua vào `unitCost` (cột Giá vốn của dòng). `LineItemSearchPick` có `unitCost`.
- `GarageItemSearchField` có lựa chọn "+ Thêm mã hàng mới" (chỉ hiện khi có quyền `GARAGE_ITEMS:create`). Lựa chọn này mở drawer tạo mã, tạo xong điền vào dòng. Chữ gõ ở ô tên điền sẵn tên hàng; chữ gõ ở ô mã không điền vì mã do server tự đặt.
- `useGarageItemQuickCreate(onCreated)` (`modules/items-garage/hooks`) trả `{action, overlay}` cho nút "Thêm mã hàng" ở chân drawer tạo phiếu. Mã vừa tạo vào dòng trống cuối hoặc thêm dòng mới (`addGarageItemToLines`).

## Mã tự đặt và gia công ngoài (GCN) (2026-12-22)
- Tạo mới: Loại đứng đầu và bắt buộc, không có ô Mã hàng vì server tự đặt mã theo loại khi lưu (`creating`). Sửa: có ô Mã hàng, mã và tên bắt buộc.
- Loại DV có ô tick "Gia công ngoài (GCN)" (`isOutsourced`); đổi sang loại khác thì hook bỏ cờ. Bảng hiện `DV · GCN`.

## Món chỉ có trên hóa đơn (2026-12-24, KINDU-6215)

Trang danh mục gửi `invoiceOnly=include` (`toGarageItemsListParams`) để quản lý cả món `HD-…`; ô chọn mã hàng (`listGarageItemOptions`) không gửi nên API ẩn các món này.
