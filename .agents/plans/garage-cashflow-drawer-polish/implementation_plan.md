# Drawer thu chi garage: tab chuẩn, công tắc dự kiến cạnh Loại phiếu, Bên trả trước Đối tượng

Track: T1 | Branch: `erp-master` (`erp-web`) | Structure: `/erp-ui-structure` + `/standardize-drawer`
Plane: Story KINDU-3159 (module `garage-cashflow-v2`), liên quan KINDU-3124.

## Acceptance Criteria
- AC-1: Chữ tab đang chọn đọc rõ ở theme sáng và tối. Tab có lỗi form hiện chấm đỏ (dùng `dot`/`dotColor` chuẩn của `V2TabBar`).
- AC-2: Công tắc "Phiếu dự kiến" cùng hàng với Thu/Chi, đóng khung giống thẻ radio. Mô tả chỉ hiện qua icon chấm than: desktop hover/focus hiện tooltip, mobile chạm hiện popover. Lưu phiếu dự kiến vẫn ra trạng thái EXPECTED.
- AC-3: Bên trả nằm ngang (giống Loại phiếu), một hàng, đứng trước Đối tượng, ở drawer và hai modal.

## Tasks
- 3.1.1 (KINDU-3160) Tab dùng `dot`, bỏ `GarageCashflowTabLabel`, sửa test.
- 3.1.2 (KINDU-3161) Shared `V2InfoHint` (molecule, story, test).
- 3.2.1 (KINDU-3162) Core form: Loại phiếu + công tắc cùng hàng, i18n VI/EN, test.
- 3.2.2 (KINDU-3163) Core form: Bên trả trước Đối tượng, độ rộng 4 và 2 cột, test.
- 4.1.1 (KINDU-3164) tsc, eslint, `bun run test`, kích thước file.
- 4.1.2 (KINDU-3165) E2E staging: H5, màu chữ tab, tooltip icon, thứ tự Bên trả/Đối tượng, ảnh sáng/tối.
- 4.2.1 (KINDU-3166) SKILL + `/sync-agents`.

Ngoài phạm vi: API, DB.
