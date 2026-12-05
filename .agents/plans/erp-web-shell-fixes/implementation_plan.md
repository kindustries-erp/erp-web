# Sửa 404 sau đăng nhập, popover breadcrumb, impersonate, đồng bộ knowledge Garage V2

Repo: `erp-web` (chính), `erp-api` (1 test + skill) | Branch: `erp-master` (repos-dev-03)
Track: T1 | Structure: `/erp-ui-structure` | Consistency Check: đạt
Plane: KINDU, cycle 2028-02-07..11; module `erp-web-shell-fixes` (story KINDU-3294) và `garage-knowledge-sync` (story KINDU-3295). Plan đã được duyệt.

## Context
1. **404.** Ảnh chụp trên demo 5172 (dev server của repos-dev-02, cùng commit với repos-dev-03).
2. **Breadcrumb.** Anh muốn bấm từng mục thì hiện popover menu (đã chốt: menu của cấp được bấm).
3. **Impersonate.** `admin-1@liouni.com` không thấy nút "Đăng nhập dưới quyền" trên demo.
4. **Knowledge.** Review bản tóm tắt 9 commit Garage V2 của Sang: nhiều skill/plan chưa theo kịp code; test export chập chờn.

## Tiền lệ Plane
- KINDU-2535/2537 (Done): **cố ý tắt click breadcrumb** (view-only). Yêu cầu mới thay bằng popover; không bật lại điều hướng thẳng.
- KINDU-3170..3177 `[admin-email-rule]` (Done): luật `admin-*@liouni.com`.
- KINDU-2895..2899 `[rbac-roles]` (Done): nút xem/impersonate trong "Người dùng được gán".
- Quyết định: tạo mới, liên kết các item trên.

## Nguyên nhân đã xác định
### 404 (xác định từ code, khớp ảnh)
- `appStore.logout()` xóa `openTabs` và `currentInstanceId`, URL giữ nguyên (vd `/users-management`).
- Đăng nhập lại: `authStore.loginAction` chỉ đặt trang mặc định khi URL là `/` hoặc `/login`; effect `syncFromUrl` trong `App.tsx` chỉ chạy lúc mount; effect theo quyền chỉ xử lý `/`, `/dashboard`.
- Không có tab active → `App.tsx` render `<NotFound />`. Breadcrumb vẫn hiện "Hoạt động garage" vì `currentPage` mặc định `garage-cases` (đúng như ảnh).
- Xảy ra cả khi phiên hết hạn (`clearAuth`).

### Impersonate (chưa tái hiện được)
- Luật hiện tại: người bấm là `admin@` hoặc `admin-*@`; đích phải ACTIVE và **không** phải tài khoản `admin@`/`admin-*`. API V2 (`auth-login.service.ts`) cũng cho `admin-*`.
- `erp_demo` (đã đọc, chỉ SELECT): `admin-1@` và `admin@` đều ACTIVE, cùng role Super Admin (`*:*`). `admin-1@` tạo và đăng nhập sau khi server demo khởi động lại bản mới.
- Theo code và dữ liệu thì `admin-1@` phải thấy nút ở các dòng có user thường. Khả năng: xem đúng dòng toàn tài khoản admin (bị ẩn theo luật), hoặc dòng nhiều user (nút nằm trong popover).
- Điểm yếu thật: `canImpersonate` là state riêng, không persist (sau reload là `false` đến khi `bootstrapAction` xong), trong khi suy được từ `profile.email`.

## Thiết kế

### A. Hết 404 sau đăng nhập
- Hook mới `useEnsureActiveTab` (đặt cạnh `core/config/appStore/`), `App.tsx` chỉ gọi: khi đã đăng nhập mà không có tab active:
  - URL parse được (`pathToPage`, khác `dashboard`) → `syncFromUrl`.
  - URL `/`, `/login`, `/dashboard` → `resolveFirstPermittedPage` + `resetTabsToDefault` (đợi quyền tải xong).
  - URL lạ → giữ 404 (đúng nghĩa).
- `logoutAction` chủ động: đưa URL về `/` để user khác không rơi vào trang của user trước. Phiên hết hạn thì giữ URL.

### B. Popover breadcrumb
- `breadcrumbHelpers.resolveV2BreadcrumbsFromSections`: mỗi crumb kèm `menu` (section, activeId, onNavigate):
  - Crumb phân hệ → toàn bộ mục và mục con của phân hệ.
  - Crumb nhóm → mục con của nhóm.
  - Crumb trang hiện tại → các trang cùng cấp.
- Tách `V2BreadcrumbMenu` (trong `v2-breadcrumb/`): `V2Popover` bọc `V2TopNavMegaMenu` sẵn có (ghi đè className để không `absolute`, cuộn trong `70vh`). Footer mở lên, thanh trên mở xuống; mobile dùng được ở crumb cuối.
- `V2ShellLayout` truyền `onNavigate` (dùng `handleNavigate`). Menu đã lọc theo quyền vì lấy từ `sections`.
- Crumb không có `menu` giữ hành vi cũ, nên `V2StatusBar` và các trang khác không đổi.

### C. Impersonate
- `canImpersonate` suy từ `isAdminEmail(profile.email)` bằng một selector dùng chung; bỏ state riêng. Dùng ở `useUserListController`, `userDrawerActions`, `useRoleUserActions`.
- Giữ nguyên luật không impersonate tài khoản admin.
- Test với `admin-1@`: ngay sau đăng nhập, sau reload khi chưa bootstrap xong, nút ở bảng user, drawer và ô vai trò; đích là admin thì ẩn.
- Giới hạn: E2E chỉ dùng `ai-test-*` nên không đăng nhập `admin-1@`. Sau khi sửa, anh thử lại trên demo; nếu vẫn thiếu, gửi em ảnh đúng dòng/trang.

### D. Knowledge Garage V2
- Sửa test `debts-export-jobs.service.spec.ts`: lỗi ở dòng 145, `ExportJobRunner.start` trả lại job đang chạy của cùng user nên chờ cố định 20ms là không đủ. Đổi sang chờ job xong; không đổi code chạy thật.
- Skill: tạo web `garage-customers`; cập nhật web `inventory-movements-garage`, `garage-cases`, `vehicle-receptions-garage`; `items-garage` (api + web).
- Cập nhật 2 plan (tiếp nhận xe, khách hàng). E2E 20/20 ghi "theo commit 001a2626, chưa chạy lại"; E2E khách hàng vẫn mở.
- Bản tóm tắt cần sửa một ý: cả 9 commit nay đã ở staging và production, klotus chưa.

## Tasks
**Phase 2: API**
- [x] 2.1.1 (KINDU-3304) Sửa test export công nợ. Verify: `bunx jest src/v2/modules/debts-garage/services/debts-export-jobs.service.spec.ts`

**Phase 3: Web**
- [x] 3.1.1 (KINDU-3296) `useEnsureActiveTab` + test (logout→login ở `/users-management`, hết phiên, URL lạ, `/`). Verify: `bunx vitest run` file test
- [x] 3.1.2 (KINDU-3297) `logoutAction` đưa URL về `/` + test; gắn hook vào `App.tsx`
- [x] 3.2.1 (KINDU-3298) Helper breadcrumb sinh `menu` + test 3 cấp
- [x] 3.2.2 (KINDU-3299) `V2BreadcrumbMenu`, type, story, test
- [x] 3.2.3 (KINDU-3300) Nối `V2ShellLayout` + test
- [x] 3.3.1 (KINDU-3301) Selector `canImpersonate`, 3 nơi dùng, test `admin-1@`
- [x] 3.4.1 (KINDU-3305) Skill/plan Garage V2 (mục D), skill `erp-web-truth/references/ui-shell-and-theme.md` (breadcrumb, 404), skill users/rbac-roles (impersonate)

**Phase 4: QC**
- [x] 4.1.1 (KINDU-3302) Web `bun run type:check`, eslint `--max-warnings=0`, `bun run test`, kích thước file; API `type:check`
- [x] 4.1.2 (KINDU-3303) E2E repos-dev-03 (API 10003, web 5173, DB `erp_greenway_staging`, tài khoản `ai-test-*`): đăng xuất ở một trang con rồi đăng nhập lại không ra 404; bấm 3 cấp breadcrumb mở popover, chọn mục thì chuyển trang, Esc đóng; mobile viewport
- [x] 4.1.3 (KINDU-3306) `sync-agents.sh --sync`, `validate-agent-system.sh`; AFFiNE chưa có note tương ứng thì ghi trong báo cáo

## Giao hàng
Commit local theo từng repo trên `erp-master`. Chưa push, chưa sync downstream. Demo 5172 chạy từ repos-dev-02, nên muốn thấy bản sửa ở đó cần push rồi pull vào repos-dev-02: em hỏi anh trước.

## Ngoài phạm vi
E2E `garage-customers`, backfill SĐT khách, review sâu code khách garage, user không có quyền nào bị rơi vào 404 (`dashboard` không có component).

## Kết quả (2026-12-05)
- API: jest test export công nợ 6/6 (3 lần), `type:check` sạch.
- Web: `type:check`, eslint `--max-warnings=0`, prettier sạch; `bun run test` 988 file / 4651 test pass; sau khi chỉnh giao diện popover chạy lại phạm vi liên quan 60/60.
- E2E `e2e:shell-relogin-breadcrumb` 11/11 trên DB `erp_greenway_staging`.
- `sync-agents.sh --sync`, `validate-agent-system.sh` pass.
- Chưa push, chưa sync downstream. Impersonate với `admin-1@liouni.com` cần người dùng thử lại.


---

## Đợt 2 (KINDU-3314, cycle 2028-02-14..18, task KINDU-3315..3325)

# Breadcrumb mở menu cùng cấp, hết chớp 404 khi đăng nhập

Repo: `erp-web` | Branch: `erp-master` (repos-dev-03, đang ahead 1: `a157dbe9`) | Không đổi API, DB
Track: T1 | Structure: `/erp-ui-structure` | Consistency Check: đạt

## Context
1. **Breadcrumb.** Bấm "Garage" đang hiện các trang *bên trong* Garage. Anh muốn hiện các mục *cùng cấp* với mục được bấm. Đã chốt: popover **hai cột**.
2. **404 chớp.** Đăng nhập xong thấy 404 một lúc rồi mới ra trang đúng. Cần xử lý triệt để.

## 🔎 Tiền lệ trên Plane
KINDU-3294 (Done) và task 3296..3300: hook khôi phục tab, popover breadcrumb "menu của cấp được bấm". Quyết định: tạo story mới trong module `erp-web-shell-fixes`, liên kết KINDU-3294. KINDU-2537: breadcrumb không điều hướng thẳng (giữ nguyên).

## Nguyên nhân chớp 404 (đọc từ code)
- `authStore.loginAction` gọi `appStore.login()` **trước** khi tải profile. Ở `/`, chưa có tab và chưa có quyền nên `App.tsx` vẽ `<NotFound />` suốt thời gian chờ `getProfileApi`.
- Ở trang con, `useEnsureActiveTab` chạy bằng `useEffect` (sau khi đã vẽ) nên chớp một khung hình. Bản sửa trước của em chưa che hai khe này.
- Đăng nhập dưới quyền / quay lại admin cũng có khe: profile đã đổi nhưng tab cũ còn, trang `adminOnly` có thể vẽ 404 trước khi `resetTabsToDefault`.

## Thiết kế

### A. Không bao giờ vẽ 404 khi chưa biết chắc
1. **Thứ tự đăng nhập** (`modules/auth/domain/authStore.ts`): lấy token → tải profile và quyền (`loading` giữ `true`, nút đăng nhập quay) → đặt tab đích và `login()` trong cùng một nhịp đồng bộ. Tải profile lỗi thì vẫn đăng nhập như hiện nay.
2. **Luật hiển thị khi chưa có tab** (rule thuần mới cạnh `core/config/appStore/`): URL lạ → 404; đang chờ quyền hoặc tab sắp dựng → loader (`V2PageFallback`); đã có quyền mà không có trang nào được phép → `ErrorPage code="403"` (thay cho 404 hiện tại).
3. `useEnsureActiveTab` đổi sang `useLayoutEffect` để dựng tab trước khi trình duyệt vẽ.
4. **Chuyển phiên** (impersonate, quay lại admin): cờ `switchingSession` (không persist); `App.tsx` hiện loader trong lúc cờ bật.

### B. Breadcrumb mở mục cùng cấp
- `breadcrumbHelpers`: menu của mỗi crumb = **các mục ngang hàng** với nó, `activeId` = chính nó.
  - "Garage" → mọi phân hệ được phép (Bán hàng, Mua hàng, Kho, Garage…); mục không có nhãn phân hệ (Tổng quan Quản trị) là mục lá.
  - Cấp nhóm "Quản lý truy cập" → các mục trong "Hệ thống".
  - Trang hiện tại → các trang cùng cấp (như bây giờ).
- Component mới `V2BreadcrumbCascade` (trong `v2-breadcrumb/`), dùng khi có mục ngang hàng mang mục con:
  - Cột trái: mục cùng cấp, đang đứng được tô. Cột phải: mục con của mục đang rê/focus/chọn; nhóm lồng dùng `MegaMenuGroupCard`.
  - Bấm mục lá thì chuyển trang và đóng. Bấm mục có con chỉ đổi cột phải.
  - Dùng lại `MegaMenuLeafItem`, `MegaMenuGroupCard` (export thêm qua barrel mega menu); cao tối đa `65vh`, mỗi cột cuộn riêng.
- Không có mục con thì giữ danh sách hiện tại (`V2TopNavMegaMenu`).
- Danh sách lấy từ `useV2ShellNavSections` nên đã lọc theo quyền.

## 📋 Task Breakdown

**Phase 3: Web**
- [x] 3.1.1 Tái hiện trước: thêm vào `e2e/shell-relogin-breadcrumb.e2e.mjs` bộ quan sát DOM bắt mọi lần "404" xuất hiện, làm chậm API profile 1,5s; đăng nhập ở `/` và `/users-management`. Verify: kiểm tra mới **FAIL** trên code hiện tại
- [x] 3.1.2 Đổi thứ tự `loginAction` + test (chưa `isLoggedIn` khi profile chưa về; lúc bật đã có tab ở `/`). Verify: `bunx vitest run` file test
- [x] 3.1.3 Rule hiển thị khi chưa có tab (404 / loader / 403), hook sang `useLayoutEffect`, gắn `App.tsx` + test
- [x] 3.1.4 `switchingSession` cho impersonate và quay lại + test
- [x] 3.2.1 Helper sinh menu cùng cấp + sửa test 3 cấp
- [x] 3.2.2 `V2BreadcrumbCascade` + story + test (rê/chọn đổi cột phải, bấm lá điều hướng, Esc)
- [x] 3.2.3 Nối vào `V2BreadcrumbMenu`, sửa test shell layout
- [x] 3.3.1 Skill `erp-web-truth/references/ui-shell-and-theme.md`, `erp-e2e-playwright`

**Phase 4: QC**
- [x] 4.1.1 `bun run type:check`, eslint `--max-warnings=0`, prettier, `bun run test`, file mới < 180 dòng
- [x] 4.1.2 E2E: không thấy 404 lần nào; bấm "Hệ thống" thấy các phân hệ và mục con; cấp nhóm; trang hiện tại; mobile; xem ảnh chụp
- [x] 4.1.3 `sync-agents.sh --sync`, `validate-agent-system.sh`

## Verification, môi trường
- E2E: API 10003, web 5173, DB `erp_greenway_staging` (xác nhận lại bằng `SELECT current_database();`), tài khoản `ai-test-*`, chỉ đọc ngoài phiên đăng nhập.
- Cổng 5173 đang có dev server từ repos-dev-03; theo quy tắc E2E em sẽ khởi động lại (chỉ tiến trình có cwd `erp/erp-api`, `erp/erp-web`), chạy xong em bật lại cho anh xem.
- Impersonate không E2E được (không đăng nhập tài khoản admin thật): kiểm bằng unit test.

## Giao hàng
Plane KINDU: story mới trong `erp-web-shell-fixes`, cycle mới nối sau cycle cuối, tạo ngay sau `OK` và trước khi sửa file. Lưu plan vào `erp-web/.agents/plans/erp-web-shell-fixes/implementation_plan.md` (thêm đợt 2). Commit local trên `erp-master`; **chưa push, chưa sync** cho tới khi anh bảo.

## Kết quả đợt 2 (2026-12-05)
- E2E trước khi sửa: 14/15, F2 "đăng nhập tại / không chớp 404" FAIL. Sau khi sửa: 16/16 PASS (DB `erp_greenway_staging`, `ai-test-tao`).
- `bun run test`: 993 file, 4677 test PASS. `type:check`, eslint (`src`, `--max-warnings=0`), prettier sạch. `sync-agents`, `validate-agent-system` OK.
- Phát sinh khi làm: `?redirect=` chuyển vào `loginAction` (`applyLoginLanding`), bỏ `onSuccess` ở `App.tsx`; popover tự focus mục đầu làm cascade đổi cột phải, đã chặn theo `relatedTarget`.
- Impersonate kiểm bằng unit test (`switchingSession.test.ts`), chưa E2E.
