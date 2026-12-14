# Trả lại nút Phải thu / Phải trả cho tab "Phiếu còn công nợ" (erp-web)

Track: T1 · Structure: /erp-ui-structure Phần A · Chỉ sửa `erp/erp-web`, branch `erp-master` · Không đổi API/DB
Consistency Check: đạt · Plane: hỏi sau khi duyệt

## Context
Drawer tháng và drawer tuổi nợ (`/garage-debts?tab=overview`) dùng chung `GarageCasesDetailDrawer`. Tab "Phân loại theo đối tượng" có nút Phải thu / Phải trả, còn tab "Phiếu còn công nợ" thì không.

- Nguyên nhân: commit `97ba8f79` (18/11) gỡ nút và cố định `isPayable: false` trong `GarageCasesTableTab.tsx`. Commit đó nhằm làm gọn drawer phễu doanh thu, nhưng bảng dùng chung nên drawer công nợ mất theo.
- Lỗi đi kèm: mở drawer ở chiều Phải trả thì số đếm trên tab tính theo phải trả, bảng bên dưới vẫn liệt kê phải thu.
- API đã trả sẵn `cost`, `paidCost`, `remainingCost` cho từng phiếu.

## Spec
| AC | Tiêu chí | Task |
|---|---|---|
| AC-1 | Drawer tháng và tuổi nợ: tab phiếu có nút Phải thu / Phải trả giống tab đối tượng | 2.1.1 |
| AC-2 | Chọn Phải trả: bảng, sub-tab đối tượng và số đếm, tiêu đề, tổng tiền đều tính theo `remainingCost` | 2.1.1 |
| AC-3 | Lựa chọn đồng bộ giữa tab phiếu, tab đối tượng và số đếm trên tab | 2.1.2 |
| AC-4 | Drawer dashboard (checkpoint, phễu) vẫn **không** có nút | 2.1.1 |

Ngoài phạm vi: V2 (`debts-garage`), các component cũ không còn được dùng (`DebtRemainingCasesTab`, `GarageDebtDetailDrawer.tabs/hook`).

## Thiết kế
Bảng thành component controlled theo `partnerDebtType` đã có sẵn trong `useGarageCasesDetailDrawer` (`useDrawerDebtTabState`).

```mermaid
graph LR
  H["partnerDebtType (hook drawer)"] --> T["Tab phiếu: DebtDetailTypeSwitch"]
  H --> P["Tab đối tượng"]
  H --> B["Số đếm trên tab"]
```

Dùng lại: `DebtDetailTypeSwitch`, `filterGarageCases({ isPayable })`, `createGarageCasesColumns({ isPayable })`, key i18n `debts.detailDrawer.unpaidPayableCases`.

Một chỉnh nhỏ: ở chiều Phải trả, cột đối tượng đang ghi "Nhà cung cấp / Đối tác" nhưng dữ liệu là khách hoặc hãng bảo hiểm của phiếu (API không có NCC theo phiếu). Đổi nhãn thành "Đối tượng của phiếu".

## Task Breakdown
Gốc: `erp/erp-web/src/modules/garage/components/organisms/garage-cases-detail-drawer/`

- [x] **2.1.1 Bảng hỗ trợ hai chiều** (P1)
  - Files: `components/GarageCasesTableTab.tsx`, `.subtabs.ts`, `.type.ts`, `.columns.tsx`, `.test.tsx`
  - Thêm props `debtType` và `onDebtTypeChange` (thay `initialDebtType` không còn dùng). `isPayable = !showProfitMetrics && debtType === "payables"`. Chỉ render nút khi `!showProfitMetrics`. Sub-tab lọc theo `isPayable`.
  - File đang 188 dòng: nếu vượt 200 thì tách toolbar thành `GarageCasesTableToolbar.tsx`.
  - DoD: AC-1, AC-2, AC-4; thêm test chiều phải trả, giữ test "checkpoint không có nút".
  - Verification: `bunx vitest run <thư mục>/components/GarageCasesTableTab.test.tsx`
- [x] **2.1.2 Nối state từ drawer** (P1)
  - Files: `GarageCasesDetailDrawer.tabs.tsx`, `GarageCasesDetailDrawer.test.tsx`
  - Truyền `partnerDebtType` và `setPartnerDebtType` vào tab phiếu.
  - DoD: AC-3; test đổi chiều ở tab phiếu thì tab đối tượng đổi theo.
  - Verification: `bunx vitest run <thư mục>/GarageCasesDetailDrawer.test.tsx`
- [x] **4.1.1 Type check và cập nhật skill** (P2)
  - `bunx tsc --noEmit`
  - Sửa dòng "đã lược bỏ nút" trong `erp/erp-web/.agents/skills/modules/garage-dashboard/SKILL.md`: nút chỉ bỏ ở drawer dashboard, drawer công nợ có.

## Kiểm thử tay
Mở `/garage-debts?tab=overview`, bấm một tháng và một mốc tuổi nợ, chuyển Phải trả. Đối chiếu tổng "Còn phải chi" với ô chi phí còn nợ ở panel phải. Bảng chỉ gồm phiếu có phát sinh phải thu, nên nếu hai số lệch thì em báo lại chứ không tự sửa API.

## Tiền lệ trên Plane
Đã tìm "Phải trả" và "drawer công nợ": không có item nào về nút này. Đề xuất tạo mới.

## Giao hàng
Chỉ commit/push khi anh yêu cầu.

Plane: KINDU-4549 (story), KINDU-4550 (2.1.1), KINDU-4551 (2.1.2), KINDU-4552 (4.1.1)

## ⏸️ Session Checkpoint
- **Active Task**: `None` (xong 2.1.1, 2.1.2, 4.1.1, 4.2.1 sửa điểm audit; chưa kiểm trên trình duyệt)
