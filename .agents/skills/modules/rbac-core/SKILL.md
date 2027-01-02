---
name: rbac-core
description: Module tri thức Quản lý Phân quyền, Vai trò & RBAC Core (Roles, Permissions & User Role Assignments) trong erp-api (rbac-core) và erp-web. Chứa toàn bộ database schema (core_roles, core_permissions, core_user_roles), DTOs, API endpoints, logic kiểm tra quyền (hasPermission, hasAnyPermission, hasAllPermissions), decorator RequirePermissions, CoreRbacGuard, phân nhóm quyền (Resource Groups) và tích hợp liên module toàn hệ thống.
---

# 📦 Module Tri Thức: Quản Lý Phân Quyền & Vai Trò (RBAC Core) - Backend & Frontend

## 1. Tổng quan Nghiệp vụ

Module Phân quyền & Vai trò Core (`rbac-core`) là hạt nhân an ninh và ủy quyền (Authorization) của ERP, quản lý toàn bộ cơ chế phân quyền dựa trên vai trò (Role-Based Access Control - RBAC) lưu trữ trực tiếp trên Core DB (PostgreSQL):
- **Vai trò (Roles - `core_roles`)**: Nhóm các quyền hạn nghiệp vụ cụ thể (vd: Kế toán, Thủ kho, Giám đốc, Nhân viên kinh doanh). Hỗ trợ kích hoạt / ngưng hoạt động (`is_active`).
- **Phân quyền Tài nguyên (Permissions - `core_permissions`)**: Ánh xạ cặp `(resource, action)` vào từng vai trò, kèm điều kiện tùy chọn `conditions (JSONB)`.
- **Gán người dùng vào vai trò (User Role Assignments - `core_user_roles`)**: Cho phép một người dùng (CoreUser) sở hữu một hoặc nhiều vai trò trong hệ thống.
- **Hệ thống Kiểm tra Quyền Zero-Trust**:
  - `CoreRbacGuard`: Guard toàn cục bảo vệ các Controller NestJS thông qua decorator `@RequirePermissions({ resource, action })`.
  - Hỗ trợ wildcard: `resource = '*'` (Super Admin) hoặc `action = '*'` (toàn quyền trên resource đó).
- **Phân nhóm Tài nguyên Trực quan (Resource Groups)**:
  - Trên Frontend, các resources (tài nguyên) được gom nhóm theo logic cây Menu Sidebar (Bán hàng, Mua hàng, Kho, Sản xuất, Garage, VinFast, Kế toán, Quản trị hệ thống) giúp người quản trị dễ dàng theo dõi và tích chọn.

---

## 2. Database Schema & Quan hệ Dữ liệu

```mermaid
erDiagram
    core_roles ||--o{ core_permissions : "has many"
    core_roles ||--o{ core_user_roles : "assigned to"
    core_users ||--o{ core_user_roles : "possesses"
```

### 2.1. Bảng `core_roles` (Vai trò)

| Cột | Kiểu | Nullable | Mặc định | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `uuid` | NO | `gen_random_uuid()` | Khóa chính (PK) |
| `name` | `varchar(255)` | NO | — | Tên vai trò (Unique) |
| `description` | `text` | YES | `NULL` | Mô tả chi tiết vai trò |
| `is_active` | `boolean` | NO | `true` | Trạng thái hoạt động |
| `created_at` | `timestamptz` | NO | `now()` | Thời gian tạo |
| `updated_at` | `timestamptz` | NO | `now()` | Thời gian cập nhật |

### 2.2. Bảng `core_permissions` (Quyền truy cập tài nguyên)

| Cột | Kiểu | Nullable | Mặc định | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `uuid` | NO | `gen_random_uuid()` | Khóa chính (PK) |
| `role_id` | `uuid` | NO | — | FK tham chiếu `core_roles.id` (ON DELETE CASCADE) |
| `resource` | `varchar(128)` | NO | — | Tên tài nguyên (vd: `purchase_orders`, `invoices`, `*`) |
| `action` | `varchar(64)` | NO | — | Thao tác (`read`, `create`, `update`, `delete`, `manage`, `*`) |
| `conditions` | `jsonb` | YES | `NULL` | Điều kiện bổ sung / lọc dữ liệu theo ngữ cảnh |
| `created_at` | `timestamptz` | NO | `now()` | Thời gian tạo |
| `updated_at` | `timestamptz` | NO | `now()` | Thời gian cập nhật |

> **Ràng buộc duy nhất**: Composite Index `(role_id, resource, action)` là unique để chống trùng lặp quyền.

### 2.3. Bảng `core_user_roles` (Gán người dùng vào vai trò)

| Cột | Kiểu | Nullable | Mặc định | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `uuid` | NO | `gen_random_uuid()` | Khóa chính (PK) |
| `user_id` | `uuid` | NO | — | FK tham chiếu `core_users.id` (ON DELETE CASCADE) |
| `role_id` | `uuid` | NO | — | FK tham chiếu `core_roles.id` (ON DELETE CASCADE) |
| `created_at` | `timestamptz` | NO | `now()` | Thời gian gán |

> **Ràng buộc duy nhất**: Composite Index `(user_id, role_id)` là unique.

---

## 3. Cấu trúc Source Code

### 3.1. Backend (`erp-api/src/rbac-core/`)
```text
erp-api/src/rbac-core/
├── dto/
│   └── rbac-core.dto.ts               # ListCoreRolesDto, CreateCoreRoleDto, UpdateCoreRoleDto, UpdateCoreRolePermissionsDto, UpdateCoreRoleUsersDto
├── entities/
│   ├── core-role.entity.ts           # Entity bảng core_roles
│   ├── core-permission.entity.ts     # Entity bảng core_permissions
│   └── core-user-role.entity.ts      # Entity bảng core_user_roles
├── enums/
│   ├── erp-resource.enum.ts          # Enum các tài nguyên ErpResource (*, purchase_orders, sales_orders, invoices, etc.)
│   ├── erp-action.enum.ts            # Enum các hành động ErpAction (read, create, update, delete, manage, *)
│   └── index.ts
├── rbac-core.controller.ts           # REST API endpoints (/api/v2/rbac-roles...)
├── rbac-core.service.ts              # Business logic tra cứu quyền, gán quyền, phân trang vai trò
├── rbac-core.module.ts               # NestJS Module đăng ký TypeORM và exports
└── index.ts
```

### 3.2. Guards & Decorators Tích hợp (`erp-api/src/auth/`)
```text
erp-api/src/auth/
├── guards/
│   └── core-rbac.guard.ts            # CoreRbacGuard kiểm tra @RequirePermissions qua RbacCoreService
└── decorators/
    └── require-permissions.decorator.ts # Decorator khai báo { resource, action } trên endpoint
```

### 3.3. Frontend Web V1 (`src/v1/modules/system-rbac/` kèm Facade tại `src/modules/system/`)
```text
erp-web/src/
├── v1/modules/system-rbac/ (Mã nguồn thực thi V1; src/modules/system/ là Facade re-export)
│   ├── api/
│   │   ├── rbacApi.ts                # API client V1 cũ
│   │   └── rbacCoreApi.ts            # API client: getCoreRolesApi, getCoreRolePermissionsApi, saveCoreRolePermissionsApi, etc.
│   ├── components/
│   │   ├── RoleDrawer.tsx            # Drawer quản lý role V1 cũ
│   │   ├── CoreRoleDrawer.tsx        # StandardFormDrawer quản lý vai trò với View mode, Edit mode, Grouped Permission Matrix
│   │   └── PermissionMatrixDrawer.tsx # Drawer ma trận quyền V1 cũ
│   └── hooks/
│       ├── useCoreRoles.ts           # Hook danh sách vai trò, phân trang, lọc theo cột
│       ├── useCorePermissionsEditor.ts # Hook quản lý matrix quyền (toggle, toggleRow, toggleColumn, toggleAll, save)
│       └── useCoreRoleUsers.ts       # [V1, đã ngắt, giữ file] gán user vào vai trò; V2 dùng rolesV2Api.getAllUsers
└── v1/pages/
    └── ErpPermissionsCorePage.tsx    # [V1, đã ngắt, giữ file] App.tsx map `permission` sang RolesPage V2 (rbac-roles)
```

---

## 4. Danh sách API Endpoints & RBAC Contract

Tất cả các endpoint dưới đây đều được bảo vệ bởi `JwtAuthGuard` và yêu cầu quyền `resource: ErpResource.ADMIN_USERS, action: ErpAction.MANAGE`:

| Phương thức | Endpoint | Mô tả |
| :--- | :--- | :--- |
| `GET` | `/api/v2/rbac-roles` | Lấy danh sách vai trò có phân trang, tìm kiếm, lọc theo cột và ngày |
| `GET` | `/api/v2/rbac-roles/column-options` | Lấy danh sách options lọc động cho cột trên bảng |
| `POST` | `/api/v2/rbac-roles` | Tạo mới vai trò (`name`, `description`) |
| `PATCH` | `/api/v2/rbac-roles/:id` | Cập nhật tên, mô tả, trạng thái hoạt động của vai trò |
| `DELETE` | `/api/v2/rbac-roles/:id` | Xóa vai trò (tự động xóa cascade permissions và gán người dùng) |
| `GET` | `/api/v2/rbac-roles/:roleId/permissions` | Lấy danh sách quyền chi tiết của vai trò |
| `PATCH` | `/api/v2/rbac-roles/:roleId/permissions` | Lưu ma trận quyền của vai trò (`permissions: [{ resource, action, conditions }]`). Backend thay toàn bộ quyền, nên web giữ lại dòng ngoài ma trận (`preserved`) và `conditions` khi lưu (`RoleDrawer.helper.ts`). |
| `GET` | `/api/v2/rbac-roles/collections` | Danh sách resource; resource có `actions` (ví dụ `approve`, `reject`) hiển thị thêm cột Duyệt/Từ chối trên ma trận V2 |
| `GET` | `/api/v2/rbac-roles/:roleId/users` | Lấy danh sách người dùng được gán vào vai trò |
| `PATCH` | `/api/v2/rbac-roles/:roleId/users` | Cập nhật danh sách người dùng gán vào vai trò (`userIds: string[]`) |
| `GET` | `/api/v2/rbac-roles/collections` | Lấy danh sách toàn bộ tài nguyên (resources) khả dụng trong hệ thống |

---

## 5. Logic Nghiệp vụ Trọng tâm

### 5.1. Thuật toán Đối soát Khớp Quyền (Permission Matching)
Khi một request đi qua `CoreRbacGuard`, hệ thống gọi hàm `checkPermissionMatch`:
1. Kiểm tra tài nguyên `resource`: Khớp chính xác `resource` HOẶC người dùng có quyền trên `*` (Super Admin).
2. Kiểm tra hành động `action`:
   - Nếu yêu cầu `READ`: Khớp `read`, `manage`, hoặc `*`.
   - Nếu yêu cầu `CREATE` / `UPDATE` / `DELETE`: Khớp hành động tương ứng, hoặc `manage`, hoặc `*`.
   - Nếu yêu cầu `MANAGE`: Khớp `manage` hoặc `*`.

### 5.2. Tối ưu Lưu trữ Phân quyền (Batch Compression)
Trong `useCorePermissionsEditor.ts`:
- Khi một resource có đủ cả 4 quyền (`create`, `read`, `update`, `delete`), hệ thống tự động nén thành 1 record với `action: "*"` để tối ưu số lượng dòng trong cơ sở dữ liệu.
- Ngược lại, khi đọc `action: "*"`, hệ thống tự động bung ra 4 dấu tích cho cả 4 thao tác.

### 5.3. Phân nhóm Tài nguyên Giao diện (Permission Resource Groups)
Nhóm và thứ tự hiển thị khai báo ở `src/v2/modules/rbac-roles/domain/data/permissionGroups.data.ts` (V2, từ 2026-12-26), nhãn i18n ở `rbacRoles.locale.ts` và `rbacResources.locale.ts`. Thêm tài nguyên vào `available-resources.data.ts` của API thì phải xếp vào một nhóm ở đây, nếu không sẽ rơi vào "Tài nguyên khác".

---

## 6. Tích hợp Liên Module

- **Mọi Controller khác trong `erp-api`**:
  ```typescript
  @UseGuards(JwtAuthGuard, CoreRbacGuard)
  @RequirePermissions({ resource: ErpResource.INVOICES, action: ErpAction.READ })
  @Get()
  findAll() { ... }
  ```
- **Frontend Permission Guard**:
  ```typescript
  const canRead = useHasPermission(ErpResource.ADMIN_USERS, ErpAction.READ);
  if (!canRead) return <Forbidden />;
  ```

---

## 7. Quy tắc Kiểm thử & Báo cáo Chất lượng

- **Unit Test Backend**:
  ```bash
  cd erp/erp-api
  bunx jest src/rbac-core/rbac-core.service.spec.ts
  ```
- **CI / Type Check Frontend**:
  ```bash
  cd erp/erp-web
  bun run check:ci
  ```

## Hợp đồng phân trang chuẩn v2 (pagination)

- API trả `{ items, pagination, summaries? }` (list) và `{ items, pagination }` (column-options). `pagination` có `total`, `totalPages`, `next`, `previous`.
- Kiểu dùng chung: `src/v2/shared/types/v2-pagination.ts` (`V2PaginationMeta`, `V2PaginatedResponse`, `V2PaginatedResponseWithSummaries`).
- Bảng V2 vẫn nhận `V2FetchOptionsResult` (`items`, `total`, `next`). API client dùng `toFetchOptionsResult` (`src/v2/shared/utils/v2FetchOptionsAdapter.ts`) để đổi; `V2StandardTable` không đổi.
- Lớp API client V1 đổi wire sang kiểu phẳng cũ bằng `fromPaginatedWire` / `fromColumnOptionsWire` (`src/shared/types/pagination.ts`), nên màn hình V1 không đổi.

## Đăng nhập dưới quyền từ "Người dùng được gán" (2026-12-05)

Nút hiện khi `selectCanImpersonate` (suy từ `profile.email`: `admin@liouni.com` hoặc `admin-*@liouni.com`). Người dùng đích phải ACTIVE và không phải tài khoản admin (`canImpersonateUser`). Ô có nhiều người dùng thì nút nằm trong popover.

## Chọn chi nhánh cho quyền (2026-12-24, KINDU-6105)

- Trên ma trận quyền của drawer vai trò, tám tài nguyên dùng chung bảng (`employees`, `invoices`, `invoice_debts`, `bank_statements`, `cash_statements`, `journal_entries`, `procurement_orders`, `fixed_assets`; `BRANCH_SCOPED_RESOURCES` trong `domain/rules/roleBranchScope.ts`) có ô chọn "Chi nhánh được phép" dưới tên tài nguyên. Để trống là toàn công ty.
- Chi nhánh áp cho cả tài nguyên: khi lưu, `applyRoleBranchScope` ghi `conditions.branchIds` vào mọi dòng quyền của tài nguyên đó và giữ các khóa `conditions` khác. State nằm ở `RoleDrawer.branchScope.hook.ts`, truyền xuống hàng qua `RoleBranchScopeContext`.
- `authStore` đọc `conditions.branchIds` thành `effectivePermissions[].branchIds` (chỉ khi mọi dòng quyền của tài nguyên đều bị giới hạn). Menu và trang dựa vào đó, xem `erp-web-truth/references/ui-shell-and-theme.md` mục 6.
- Đợt 2: `RoleBranchScopeSelect` có stories riêng; `RoleDrawer.branchScope.hook.ts` có test (`load`, `dirty`, `apply`, `reset`). Ô chọn chi nhánh của màn Vai trò lấy đủ danh sách chi nhánh, không bị khóa theo trang.
- Thêm tài nguyên vào danh sách chỉ sau khi API của nó đã gắn `@BranchScoped`; nếu không, người được gán sẽ nhận 403 ở mọi route của tài nguyên đó.

## Vai trò mẫu khi thêm vai trò (2026-12-26, KINDU-6419)

- 16 mẫu tĩnh ở `domain/data/roleTemplates.data.ts` (Giám đốc, Quản lý chi nhánh, Kế toán trưởng, Kế toán viên, Thủ quỹ, ...), tên và mô tả ở `roleTemplates.locale.ts`. Không ghi sẵn vào DB: chọn mẫu chỉ điền vào form, lưu qua API cũ.
- Ô chọn ở `RoleTemplatePicker`, chỉ hiện khi thêm mới; state ở `RoleDrawer.template.hook.ts`. Đã sửa tay mà đổi mẫu thì hỏi xác nhận. Chi nhánh chọn ở đây áp cho mọi tài nguyên trong `BRANCH_SCOPED_RESOURCES`; quyền riêng của Garage không chia theo chi nhánh.
- HCNS (2027-01-02, KINDU-7239): `hrStaff` "HCNS công ty" và `hrBranchStaff` "HCNS chi nhánh" cùng quyền (nhân viên, chấm công có chốt, lương, BHXH, lịch, tệp; không chốt lương). Mẫu chi nhánh có `branchRequired`: còn tài nguyên dùng chung bảng chưa giới hạn chi nhánh (`hasUnscopedPermission`) thì không lưu được.
- Mẫu không được chứa `*`, `admin_users`, `manage`, `purge`; mọi quyền trong mẫu phải có trên ma trận (`roleTemplate.test.ts` chặn).
- Trên điện thoại drawer dùng `mobileRightPanelFirst` của `V2StandardDrawer` để ô chọn mẫu nằm trên ma trận.
- E2E: `bun run e2e:role-templates-menu`.
