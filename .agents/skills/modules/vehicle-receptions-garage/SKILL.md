---
name: vehicle-receptions-garage-web
description: Module Frontend V2 Phiếu tiếp nhận và bàn giao xe Garage (vehicle-receptions-garage) trong erp-web, ghép lõi họ vehicle-receptions (`src/v2/core/vehicle-receptions/`). Tab "Tiếp nhận xe" trong `/cases-garage`, drawer phiếu theo `?reception=<id|new>`, trang cấu hình `/vehicle-check-settings` (khối, hạng mục, góc chụp), checklist nhận/giao, chụp ảnh, in phiếu A4.
---

# Phiếu tiếp nhận và bàn giao xe Garage (V2)

## 1. Ranh giới module và core

- **Core** `src/v2/core/vehicle-receptions/` (barrel `@/v2/core/vehicle-receptions`, khóa i18n `v2.vehicleReceptions.*`):
  - `domain/types`: `ReceptionStatus` (DRAFT → RECEIVED → DELIVERED, CANCELLED), `ReceptionStage` (RECEPTION, DELIVERY), `CheckResultType`, `CheckTemplateKind` (SECTION, ITEM, PHOTO_ANGLE), `VehicleBodyType`.
  - `domain/rules`: `allowedActions(status)`, `canEditHeader`, `canChangeBodyType`, `canEditStage`, `findMissingPhotos` (góc bắt buộc và hạng mục NG cần ảnh), `templatesToSections`, `toChecklistDraft`, `isChecklistDirty`, `formatFuelLevel`, bố cục in.
  - Molecules: `ReceptionStatusBadge`, `CheckResultToggle` (OK/NG…, màu token `success`/`destructive`/`warning`), `FuelLevelPicker` (E..F).
  - Organisms: `ReceptionChecklist`, `ReceptionPhotoPanel` (một danh sách ảnh chung, không chia góc; góc trong Setting chỉ hiện làm gợi ý; `ReceptionPhotoActions`: "Chụp ảnh" mở molecule `V2LiveCameraModal` chụp liên tục, chụp → "Dùng ảnh" → về camera; "Tải ảnh lên" dùng `V2CameraInput capture={false}` chọn nhiều ảnh; ảnh lưu góc `OTHER`), `ReceptionTable` (cột), `CheckTemplateSettings` + `CheckTemplateFormModal` (state ở `CheckTemplateFormModal.hook.ts`), `reception-print-sheet` (bản in A4, ngoại lệ M3e: được dùng thẻ HTML trần và màu in).
- **Liên kết phiếu dịch vụ ↔ phiếu tiếp nhận (2026-12-14)**: molecule dùng chung `V2LinkedDocument` (`src/v2/shared/components/molecules/v2-linked-document`: số bấm được, copy, icon mở drawer, theo mẫu PR ↔ PO). Phiếu tiếp nhận: dòng "Phiếu dịch vụ" (`ReceptionInfoView`, testid `reception-case-link`) và cột `caseCode` của bảng (`openCase`) gọi `useOpenGarageCase`. Phiếu dịch vụ: `CaseReceptionLink` (testid `case-reception-link`, `GET receptions?caseId=`, bỏ phiếu CANCELLED) ghép qua `receptionSlot` của `GarageCaseGeneralInfo`, chỉ khi có quyền đọc `garage_vehicle_receptions`; đang sửa thì không bấm được; mở bằng `useOpenLinkedReception`. `createCase` gửi `x-erp-branch-id` của chi nhánh đang chọn để xe hiện trên bảng xưởng lọc theo chi nhánh.
- **Module** `src/v2/modules/vehicle-receptions-garage/` (khóa i18n `v2.receptionsGarage.*`):
  - `api/`: `RECEPTIONS_BASE = /api/v2/cases-garage/receptions` (list, `column-options`, `:id`, `checks/:stage`, `receive`, `deliver`, `cancel` {reason}, DELETE, `photos` multipart, `photos/:photoId/content`) và `CHECK_TEMPLATES_BASE = /api/v2/vehicle-check-templates-garage`. Query/mutation bằng react-query.
  - `pages/receptions-tab/useVehicleReceptionsTab`: trả `V2ModuleListTab`, ghép vào `GarageCasesPage` (trước tab Phiếu dịch vụ, chỉ khi có quyền READ). Ép kiểu `as unknown as V2ModuleTab<GarageCaseListItem>` vì `V2ModulePage` chỉ nhận một kiểu dòng.
  - `pages/check-settings/VehicleCheckSettingsPage`: `V2ModulePage`, PageKey `vehicle-check-settings`, URL `/vehicle-check-settings`, `adminOnly` (GARAGE_V2_TEST_EMAILS), menu Thiết lập chung.
  - `drawers/reception-drawer/`: `ReceptionDrawer` (`V2StandardDrawer`, LG). Phiếu mới hoặc nháp có quyền sửa mở **nhập một trang** (`ReceptionOnePage`: thông tin, kiểm tra lúc nhận, ảnh; chip cuộn tới phần). Phiếu đã nhận có tab "Kiểm tra lúc giao". Footer từ `ReceptionDrawer.footer.ts`; menu: In, Hủy phiếu, Xóa. Hộp xác nhận `ReceptionConfirmModals` (nhận xe khóa khi thiếu ảnh bắt buộc; hủy bắt buộc lý do).
  - Xem/sửa thông tin: chế độ xem `ReceptionInfoView` (`V2DrawerRowList`), sửa `ReceptionInfoFields` (`V2FormField`). Khối "Thông tin phiếu" luôn chỉ đọc (`ReceptionGeneralSection`).
  - Phiếu chưa lưu: `NewReceptionDraft.hook` giữ checklist và ảnh cục bộ; sau khi tạo thì lưu checklist rồi tải ảnh (helper `NewReceptionDraft.helper.ts`).

## 2. Quyền

- `V2ErpResource.GARAGE_VEHICLE_RECEPTIONS` (`garage_vehicle_receptions`): READ tab và drawer; CREATE nút "Thêm phiếu tiếp nhận"; UPDATE nhận/giao/hủy/sửa; DELETE xóa nháp.
- `V2ErpResource.GARAGE_VEHICLE_CHECK_TEMPLATES` (`garage_vehicle_check_templates`): trang cấu hình.

## 3. Kiểm thử

- Unit: test cạnh file cho rule, hook (`ReceptionDrawer.hook`, `ReceptionActions.hook`, `ReceptionPhotos.hook`, `useReceptionOpenParam`, `CheckSettingsPanel.hook`, `useVehicleReceptionsTab`) và component drawer.
- E2E: `bun run e2e:vehicle-receptions-garage` (tạo phiếu + tải nhiều ảnh vào danh sách chung, nhận xe, giao xe, hủy có lý do, xóa nháp). Xem skill `erp-e2e-playwright`.
- E2E bản in: `bun run e2e:vehicle-receptions-garage-print` đếm trang của tài liệu gửi ra máy in (KINDU-6566). `ReceptionPrintSheet` ghép `PRINT_FLOW_CSS` (`@/v2/shared/constants`); thiếu thì phiếu chỉ in trang đầu, mất trang giao xe và trang ảnh.

## 4. Khách garage và tạo phiếu dịch vụ (2026-12-05)

- Form thông tin dùng `CustomerPhoneField` (skill `garage-customers`); SĐT bắt buộc, chưa đủ số thì không lưu.
- Menu "Tạo phiếu dịch vụ" mở form tạo phiếu của `cases-garage` (`?open=new&fromReception=<id>`): lấy dữ liệu điền sẵn `GET :id/case-draft` (409 nếu phiếu đã gắn phiếu dịch vụ), lưu bằng `POST :id/create-case` (tạo và gắn trong một transaction).
- Bảng tiến độ xưởng (2026-12-14): phiếu chưa gắn phiếu dịch vụ hiện ở cột Tiếp nhận của tab `workshop`; mutation của module invalidate `GARAGE_WORKSHOP_BOARD_QUERY_KEY` (`@/v2/core/cases-garage`). Tạo phiếu dịch vụ từ phiếu thì phiếu dịch vụ vào thẳng Báo giá. Drawer nhập có thanh tiến độ `V2SectionNav` (`ReceptionSectionNav.hook.ts`: Thông tin → Kiểm tra → Ảnh; desktop ở header drawer, mobile dính đầu thân).
- E2E 20/20 ghi nhận theo commit `001a2626`, chưa chạy lại sau thay đổi này.

## 5. Cột bảng Tiếp nhận xe (`ReceptionTable`, cập nhật 2026-12-13)

- `ReceptionTable.columns.tsx` (`receptionNo` 160px, `licensePlate` 130px, `customerName` 210px, `customerPhone` 130px — tăng +10px so với trước):
  - `receptionNo`: bật `onDetailClick` (icon `Eye` mở drawer chi tiết), `onTextClick` với hover highlight (`group-hover/text:text-success` + gạch chân `group-hover/text:underline` trong `V2TableText`), và `enableCopy`.
  - `licensePlate`, `customerName`, `customerPhone`: dùng `V2TableText` bật `enableCopy` khi có dữ liệu.
- Test co-located: `ReceptionTable.columns.test.tsx` (4 tests) và `V2TableText.test.tsx` (7 tests).
