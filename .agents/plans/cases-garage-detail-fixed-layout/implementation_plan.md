# Drawer Chi tiết phiếu garage: cố định bố cục, chỉ cuộn vùng Hạng mục (erp-web)

Track: T1 (V2 có sẵn, chỉnh layout)
Structure: /erp-ui-structure + /standardize-drawer
Consistency Check: đạt (file sát ngưỡng 250 dòng đã có task tách trước khi thêm code)
Hướng dẫn: N/A (không đổi thao tác, chỉ đổi bố cục và vùng cuộn)
Plane: KINDU-5786 (task KINDU-5787…5795), module cases-garage-detail-layout

## Context
Tab **Chi tiết** của `CasesGarageDetailDrawer` hiện cuộn cả thân drawer: Khách hàng + Xe → Hạng mục → Xuất HĐ & BH + Báo giá → Tổng kết. Phiếu nhiều dòng thì phải cuộn mất phần đầu, không nhìn được toàn cảnh. Màn nhập của KGara giữ cố định ô nhập phía trên, cột tổng bên phải, chân nút; chỉ bảng hạng mục cuộn. Mục tiêu: làm tương tự cho tab Chi tiết (desktop, cả xem lẫn sửa).

## 🔎 Tiền lệ trên Plane
- KINDU-4528 `[cases-garage] 11. Tối ưu scroll Drawer V2 và tách section Bảo hiểm & Giảm trừ` · Done · Quyết định: tạo Story mới có liên kết (anh đã chốt).

## 📝 Spec
- **Phạm vi**: tab Chi tiết của drawer chi tiết phiếu, desktop (`lg+`), chế độ xem và sửa.
- **Ngoài phạm vi**: drawer tạo phiếu (`createMode`), mobile, các tab Tài chính / Xuất HĐ / Khách hàng / Lịch sử, API.
- **AC-1**: Trên desktop, tab Chi tiết không còn cuộn cả thân; phần trên (Khách hàng, Xe, Xuất HĐ & BH, Báo giá) và chân drawer đứng yên.
- **AC-2**: Bảng Hạng mục giãn hết chiều cao còn lại, chỉ bảng cuộn dọc; header bảng và dòng Tổng cộng dính; bảng Tổng hợp + BulkBar đứng ngay dưới, không cuộn theo.
- **AC-3**: Xuất HĐ & BH + Báo giá nằm phía trên bảng (cùng hàng lưới với Khách hàng/Xe), không còn ở dưới bảng.
- **AC-4**: Tổng kết & cơ cấu chi phí và Phiếu xuất kho chuyển sang cột phải; cột phải cuộn riêng.
- **AC-5**: Màn hình thấp (ví dụ 1366×768): bảng giữ tối thiểu `18rem`, thân drawer tự quay về cuộn chung, không vỡ layout. Mobile và drawer tạo phiếu không đổi.
- **AC-6**: Sửa phiếu: thêm dòng (Enter/nút) thì focus dòng mới và bảng tự cuộn tới nó; cuộn ngang bảng Hạng mục ↔ Tổng hợp vẫn đồng bộ.

| AC | Task | Verification |
| :--- | :--- | :--- |
| AC-1 | 3.2.1 | test CasesGarageDrawer (fillHeight ở tab DETAIL) + E2E ảnh |
| AC-2 | 3.1.1, 3.1.2, 3.1.4 | test V2DrawerLinesTable, GarageCaseEntryView + E2E |
| AC-3 | 3.1.3, 3.1.4 | test GarageCaseEntryView (thứ tự section) |
| AC-4 | 3.2.2 | test GarageCaseSidePanel / detail drawer |
| AC-5 | 3.1.4, 4.1.2 | E2E 1366×768 + test tạo phiếu không đổi |
| AC-6 | 3.1.2, 4.1.2 | test GarageCaseEntryLines + E2E sửa phiếu |

## 💡 Giải thích dễ hiểu
- **Hiện tại**: phiếu 25 dòng hạng mục, cuộn xuống dòng 20 thì mất ô Biển số, Khách hàng ở trên; muốn xem Báo giá phải cuộn qua hết bảng.
- **Sau khi làm**: mở phiếu `GN-PDV2612-0012`, phần trên và cột phải đứng yên; lăn chuột trong bảng thì chỉ 25 dòng chạy, header cột và dòng Tổng cộng 2.183.000 luôn thấy.

```
┌ Tiêu đề · Tab · Thanh tiến độ ─────────────────────────────┐
│ Khách hàng      │ Thông tin xe   ┐ ┌ Cột phải (cuộn riêng) ┐
│ Xuất HĐ & BH    │ Báo giá        │ │ Cảnh báo             │
├ Hạng mục (n)  thead dính ────────┤ │ Thông tin chung       │
│ dòng 1..n      ← CHỈ CUỘN Ở ĐÂY  │ │ Thuộc tính            │
│ tfoot Tổng cộng (dính)           │ │ Hiệu quả kinh doanh   │
├ BulkBar · Bảng tổng hợp ─────────┘ │ Tổng kết & cơ cấu CP  │
│                                    │ Phiếu xuất kho        │
└ Footer nút (Trạng thái · In · Lưu) ┴───────────────────────┘
```

## ⚠️ User Review Required
- Tổng kết chuyển sang cột phải (bản hẹp `wide=false`); khi anh thu gọn cột phải thì Tổng kết ẩn theo. Bảng Tổng hợp dưới bảng hạng mục vẫn hiện tổng.
- Các section phía trên vẫn thu gọn được; thu gọn thì bảng Hạng mục cao thêm.

## 🏛️ Thiết kế kỹ thuật
```mermaid
graph TD
  D[CasesGarageDrawer: fillHeight khi tab DETAIL, !createMode, !loading] --> S[V2StandardDrawer fillHeight sẵn có]
  S --> E["GarageCaseEntryView layout=FIXED (lg:)"]
  E --> T[Top: hàng Khách+Xe, hàng HĐ&BH+Báo giá — shrink-0]
  E --> L["DrawerSection lines: lg:flex-1 min-h-[18rem], body flex-col overflow-hidden"]
  L --> G["GarageCaseEntryLines fillHeight → V2DrawerLinesTable fillHeight (flex-1 min-h-0 overflow-auto)"]
  S --> R[Right panel detail-right + summary + stock issue, overflow-y-auto sẵn có]
```
- Tái dùng: `V2StandardDrawer.fillHeight` + `DrawerDesktopColumns` (cột phải đã `overflow-y-auto max-h-full` khi fillHeight), `DrawerSection.fitViewportHeight/bodyClassName`, sticky thead/tfoot của `V2DrawerLinesTable`, `useGarageLinesScrollSync`.
- Enum mới `GarageCaseEntryLayout { FLOW, FIXED }` (mặc định FLOW → drawer tạo phiếu không đổi). Class FIXED đều có tiền tố `lg:` nên dưới `lg` vẫn là flow.
- Thân drawer vẫn `overflow-y-auto`: tổng chiều cao tối thiểu vượt viewport thì tự cuộn chung (AC-5).
- Thanh tiến độ (`V2SectionNav` header) giữ nguyên; scroll-spy vẫn chạy trên thân drawer.
- Không chạm API, không đổi dữ liệu → không cần rollback dữ liệu; rollback = revert commit.

## 📋 Task Breakdown

### Phase 3 — Drawer & Form
- [ ] **3.1.1 V2DrawerLinesTable: prop `fillHeight`**
  - Files: [MODIFY] `src/v2/shared/components/organisms/v2-drawer-lines-table/V2DrawerLinesTable.tsx`, `.type.ts`, test kèm theo
  - DoD: `fillHeight` → div cuộn `flex-1 min-h-0`, bỏ `maxHeight`; mặc định không đổi.
  - Verification: `bunx vitest run src/v2/shared/components/organisms/v2-drawer-lines-table`
- [ ] **3.1.2 GarageCaseEntryLines: prop `fillHeight`**
  - Files: [MODIFY] `.../garage-case-entry-lines/GarageCaseEntryLines.tsx`; [MODIFY] `garageCaseEntryLinesNav.ts` (dời `onKeyDown` thành hook `useGarageLinesKeyNav` để file < 250 dòng)
  - DoD: container + wrap `flex-1 min-h-0 flex-col`; BulkBar, lỗi, bảng tổng hợp `shrink-0`; focus dòng mới vẫn chạy.
  - Verification: `bunx vitest related src/v2/core/cases-garage/components/garage-case-entry/garage-case-entry-lines/GarageCaseEntryLines.tsx --run`
- [ ] **3.1.3 Tách hàng "Xuất HĐ & BH + Báo giá" thành `GarageCaseEntryBillingRow`**
  - Files: [NEW] `.../garage-case-entry-view/GarageCaseEntryBillingRow.tsx`; [MODIFY] `GarageCaseEntryView.tsx`
  - DoD: không đổi hành vi; `GarageCaseEntryView.tsx` giảm dòng.
  - Verification: `bunx vitest run src/v2/core/cases-garage/components/garage-case-entry/garage-case-entry-view`
- [ ] **3.1.4 GarageCaseEntryView: `layout` FIXED**
  - Files: [MODIFY] `GarageCaseEntryView.tsx`, `GarageCaseEntryView.test.tsx`
  - DoD: FIXED → BillingRow lên ngay dưới hàng Khách+Xe; section lines `lg:flex-1 lg:min-h-[18rem]` + `fitViewportHeight`, truyền `fillHeight` cho Lines; root `lg:flex-1 lg:min-h-0`. Test thứ tự section và class.
  - Verification: như 3.1.3
- [ ] **3.2.1 CasesGarageDrawer bật `fillHeight` ở tab Chi tiết**
  - Files: [MODIFY] `src/v2/core/cases-garage/components/garage-case-drawer/CasesGarageDrawer.tsx`, `GarageCaseDrawer.tabs.tsx` (wrapper anchor `lg:flex-1 lg:min-h-0 flex-col`)
  - DoD: `fillHeight = section===DETAIL && !createMode && !loading && !isMobile`; tab khác không đổi.
  - Verification: `bunx vitest run src/v2/core/cases-garage/components/garage-case-drawer`
- [ ] **3.2.2 Ghép ở module: layout FIXED, Tổng kết + Phiếu xuất kho sang cột phải**
  - Files: [MODIFY] `src/v2/modules/cases-garage/drawers/GarageCaseDetailDrawer.panels.tsx`, `CasesGarageDetailDrawer.tsx` (đang 254 dòng: bỏ `entryAside` → giảm dòng), `components/garage-case-side-panel/GarageCaseSidePanel.tsx`
  - DoD: panels nhận `layout`; `detail-right` hiện thêm Tổng kết (`wide=false`) và `GarageCaseStockIssuePanel`; footer trái trống.
  - Verification: `bunx vitest related src/v2/modules/cases-garage/drawers/CasesGarageDetailDrawer.tsx --run` + `bunx tsc --noEmit`

### Phase 4 — QC
- [ ] **4.1.1 Commit, rebase, push `erp-master`, CI xanh** (pre-commit lint + vitest related; pre-push type:check)
- [ ] **4.1.2 E2E (`erp-e2e-playwright`, tài khoản ai-test-*, DB không phải production)**: mở phiếu nhiều dòng ở 1920×1080 và 1366×768, chụp ảnh; cuộn bảng → phần trên đứng yên; bấm Sửa, thêm dòng → focus dòng mới.
- [ ] **4.2.1 Cập nhật Module Skill** `erp/erp-web/.agents/skills/modules/cases-garage/SKILL.md` (layout FIXED, prop `fillHeight`), chạy `/sync-agents` nếu cần.

## ⏸️ Session Checkpoint
- Active Task: None · Chưa bắt đầu · Resume: tạo Plane rồi Task 3.1.1
