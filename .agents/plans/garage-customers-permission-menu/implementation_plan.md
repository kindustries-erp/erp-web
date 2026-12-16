# Mở menu Khách hàng garage theo quyền: Kế hoạch triển khai (erp-web)

Bỏ chặn theo email admin cho `/garage-customer-profiles`; ai có `garage_customers:read` thấy menu và trang.

Track: N/A (trang đã là V2)
Structure: /erp-ui-structure (chỉ sửa route và cấu hình nav)
Consistency Check: đạt
Plane: Story KINDU-4625 (Module `garage-customers`, Cycle "Phase: Cashflow P1 - DB (staging)")

## 🔎 Tiền lệ trên Plane
- Không có · Quyết định: tạo mới

## 📝 Spec
- **AC-1**: Người có `garage_customers:read` thấy menu "Khách hàng garage" (nhóm Garage) và mở được trang, không cần email admin.
- **AC-2**: Không có quyền thì không thấy menu; vào thẳng URL gặp trang 403 (`V2PermissionGate`).
- **AC-3**: Thêm/Sửa/Xóa vẫn theo quyền create/update/delete.
- **Ngoài phạm vi**: Chăm sóc khách Zalo, các trang `-v2` khác, lọc theo chi nhánh, cấu hình role.

| AC | Task | Verification |
| :--- | :--- | :--- |
| AC-1 | 1.1.1, 2.1.1, 2.1.2, 3.1.1 | tsc, vitest nav, E2E |
| AC-2 | 2.1.1 | vitest nav |
| AC-3 | 3.1.1 | E2E |

## ⚠️ Quyết định đã chốt
- Mở theo quyền: trên staging các role Kế Toán & Admin, Xưởng, Quản lý, Demo, Test Admin, Test Tạo sẽ thấy menu.
- Migration loại khách đã chạy riêng trên `erp_greenway_staging` (2026-12-14), không chạy migration khác đang chờ.
- Hai commit riêng: phân loại khách (erp-api + erp-web) và mở menu (erp-web).

## 📋 Task Breakdown
- [x] **1.1.1** Gỡ `adminOnly` khỏi route `garage-customer-profiles` (`src/App.tsx`) · KINDU-4626 · `bunx tsc --noEmit`
- [x] **2.1.1** Bỏ `adminOnly` ở nav V2 + test theo quyền · KINDU-4627 · `bunx vitest run useV2ShellNavSections.test.ts`
- [x] **2.1.2** Bỏ `isAdminEmail` ở nav adapter · KINDU-4628 · `bunx tsc --noEmit`
- [x] **3.1.1** E2E `e2e/garage-customers.e2e.mjs` · KINDU-4629
- [/] **3.2.1** Skill module, commit, push, CI · KINDU-4630

## 🧪 Bằng chứng (2026-12-14)
- `bunx tsc --noEmit` → PASS
- `bunx vitest run useV2ShellNavSections.test.ts` → 9/9 PASS
- Vitest garage-customers (core + module) → 11 file / 33 test PASS
- `bun run e2e:garage-customers` (web 5173, API 3000, DB erp_greenway_staging) → 13/13 PASS

## ⏸️ Session Checkpoint
- **Active Task**: `3.2.1` (commit, push, CI)
