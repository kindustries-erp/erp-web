# ERP Web — Shell, điều hướng và theme (reference)

Tài liệu tham chiếu của `erp-web-truth`. Chỉ đọc khi task chạm vào shell, sidebar, topbar, drawer hoặc theme.

## 1. App shell V2 cho trang V1

- `V2ShellLayout` (`src/core/components/layout/V2ShellLayout.tsx`) là App Shell đang dùng để hiển thị giao diện V2 cho các trang nghiệp vụ V1.
- Hai adapter nối menu và tab V1 vào shell V2: `useV2AdaptedNavSections` và `useV2AdaptedTabs` (trong `src/core/components/layout/adapters/`).
- Thành phần: `V2Sidebar` (thu gọn/mở rộng), `V2RightPanel` (`variant?: V2RightPanelVariant`, `tabBarPosition?: V2TabBarPosition` — mặc định `FLOATING`/`TOP`, riêng Modern theme đặt `SEAMLESS`/`BOTTOM` ngay trên `V2StatusBar`). Khi chọn theme `modern-light` hoặc `modern-dark` (`isTopNavTheme`), `V2StatusBar` (footer) luôn hiển thị ở Modern kể cả khi chưa có tab (Trang chủ lúc mới đăng nhập), vì theme này không có `V2Topbar`; Desktop/Tablet hợp nhất thành 1 khối liền mạch (`p-0 gap-0`, `V2TopNavBarVariant.SEAMLESS` + `V2TopNavMegaMenu` `V2TopNavMegaMenuVariant`, không hiển thị `V2BranchBadge` góc phải, nhãn chuẩn hóa qua `formatV2TopNavLabel`, `V2UserMenu` dùng `V2PopoverSide.BOTTOM` + `V2PopoverAlign.END`), danh sách theme chia nhóm `Light` / `Dark` (`V2ThemeGroup`, `Midnight` cuối cùng), và Mobile (`< 768px`) giữ nút mở `V2TopNavMobileDrawer` + `V2MobileAppearanceSettings` (`>= 44px`, safe-area).
- `V2NavItem` (`V2SidebarItem`) có trường `children?: V2NavItem[]` (đệ quy), định nghĩa tại `src/v2/shared/types/v2-nav.type.ts`.
- Molecule `V2SidebarSubGroup` (`src/v2/shared/components/molecules/v2-sidebar-subgroup/`) hiển thị nhóm con dạng flyout bên phải (`side="right"`), dùng được cả khi sidebar mở rộng và thu gọn.
- Phân quyền RBAC lọc menu đệ quy và ẩn nhóm rỗng.

## 2. Chi nhánh hiện tại

- `currentBranchId` được lưu trong store `erp-app` (`src/core/config/appStore/appStore.ts`).
- Hook `useEnsureValidCurrentBranch` (`src/core/components/layout/hooks/`) đưa về chi nhánh đầu tiên khi chi nhánh đang chọn không còn hợp lệ. Hook được gọi trong `V2ShellLayout` và `Topbar`.

## 3. Nav section tách riêng

- `garage-nav-section` và `accounting-nav-section` là các organism độc lập trong `src/core/components/layout/sidebar/components/`. Mỗi section có test co-located.
- Nhóm `CÁ NHÂN` (`sec-personal`, `personalOnly: true`) đặt ngay trên `HỆ THỐNG`: hiển thị cho mọi tài khoản đăng nhập (không qua RBAC), ẩn khi đang đăng nhập hộ (`impersonation.active`), và dùng `V2PersonalScopeGate` bảo vệ route.
- Nhóm `HỆ THỐNG` gồm mục trực tiếp `Hộp thư` (`email-inbox`), nhóm `Quản lý truy cập` (`sub-access-control`) và nhóm `Thiết lập chung` (`sub-general-settings`).
- Icon V2 đi qua registry `src/v2/shared/components/atoms/v2-icon/icons.ts`. Không import icon trực tiếp ngoài registry.

## 4. Theme và design token

Token nằm ở `src/styles/` (ví dụ `panels.css`, `shell.css`, `themes/classic.css`, `themes/default.css`). Theme dark `Classic` dùng lớp chiều sâu 4 tầng:

| Tầng | Vai trò | Token ví dụ |
| :--- | :--- | :--- |
| L0 | Canvas ngoài cùng | `--app-shell-bg` |
| L1 | Shell (main panel, sidebar) | `--main-panel-bg`, `--sidebar-bg` |
| L2 | Card, bảng, bề mặt | `--surface` |
| L3 | Control, header bảng, input | `--surface-hover`, `--table-header-bg` |

Màu accent Teal: `--primary`, `--primary-accent`, `--sidebar-active-bg`. Không dùng `blue-*`.

### Token ngữ nghĩa trong Tailwind (`tailwind.config.js`)

Các token dưới đây đã khai báo sẵn và đổi theo theme (Default, Classic, Orcaq, Midnight) vì trỏ tới biến CSS. Với code V2, `prefer` dùng token thay vì màu raw khi diễn đạt trạng thái hoặc viền/chữ mặc định:

| Ý nghĩa | Ưu tiên (theo theme) | Màu raw vẫn được chấp nhận (No Blue Mandate, `atomic-ui.md` mục 7) |
| :--- | :--- | :--- |
| Viền mặc định / nhạt | `border-border`, `border-border-light` | `border-zinc-*`, `border-slate-*` |
| Chữ phụ | `text-muted-foreground` (hoặc `text-muted-fg`) | `text-slate-*`, `text-zinc-*` |
| Thành công | `text-success`, `bg-success-bg` | `emerald-*` |
| Cảnh báo / chờ xử lý | `text-warning`, `bg-warning-bg` | `amber-*` |
| Lỗi / hủy / xóa | `text-destructive`, `bg-destructive` | `red-*` |

- Màu raw không đổi theo theme, nên dễ lệch khi chuyển Classic hoặc Midnight. Hex cứng trong `.tsx` thì tránh hẳn.
- **Tone chung V2 (KINDU-3210)**: màu trạng thái lấy từ `src/v2/shared/constants/v2Tone.ts` (`V2Tone`: primary, success, warning, danger, neutral; bốn bảng `V2_TONE_SOFT_CLASS` nền nhạt + chữ + viền, `V2_TONE_SOLID_CLASS`, `V2_TONE_FILL_CLASS`, `V2_TONE_TEXT_CLASS`). Nguồn token: `--primary`, `--approve-fg`, `--warn-fg`, `--destructive`, `--muted`. `V2Badge` (success, warning, pro), `V2Progress` và `V2SectionNav` cùng đọc từ đây nên vòng ✓ trùng màu badge "Đã thu" và đổi theo theme (classic-dark: teal). Component mới cần màu trạng thái thì dùng bảng này, không viết `emerald-*`/`amber-*`/`rose-*`.
- **Xanh success = emerald (KINDU-3256)**: theme sáng (`v2-theme.css`, `src/styles/themes/{default,classic,modern}.css`) đặt `--approve-fg: #059669` (emerald-600) và `--approve-bg: #ecfdf5`, cùng họ màu với env stamp Greenway. Áp toàn app (V1 + V2, badge, chữ "Thu", vòng ✓ mục lục) và bản in thu chi garage (`GarageCashflowPrintTemplate.data.ts`). `--up-fg` (tăng/giảm số liệu) vẫn là `#16a34a`; theme `orcaq` giữ màu riêng; theme tối không đổi.
- Tailwind 3.4 của repo **không** sinh class `/opacity` cho màu khai báo bằng `var(--x)`: `bg-primary/10`, `border-approve-fg/25` ra rỗng (không lỗi, chỉ mất màu). Cần nền nhạt thì dùng `color-mix` trên token, ví dụ `bg-[color-mix(in_srgb,var(--approve-fg)_14%,transparent)]` (mẫu trong `v2Tone.ts`).
- `blue-*`, `sky-*`, `indigo-*` bị cấm. Kiểm nhanh trong V2: `grep -rnE "(bg|text|border|ring|fill|stroke)-(blue|sky|indigo)-[0-9]{2,3}" src/v2 --include='*.tsx'` (kết quả phải rỗng).

Drawer V2 (`V2DrawerSheet`, `src/v2/shared/components/molecules/v2-drawer-sheet/`): vỏ dạng floating card, overlay tối có blur nhẹ, viền mảnh cho header và footer. Riêng theme `modern-light` / `modern-dark` (`.theme-modern`), trên desktop cả V2 (`side="floating"`) và V1 (`.slide-panel:not(.fullscreen-drawer)`) dùng token `--v2-drawer-top` (`44px`), `--v2-drawer-bottom` (`28px`, hoặc `64px` khi `document.documentElement[data-v2-bottom-tabbar="true"]`), `--v2-drawer-right` (`0px`), `--v2-drawer-radius` (`0px`), bỏ viền trên/phải/dưới, giới hạn overlay trong khoảng giữa header và footer, và chỉ giữ box-shadow bên trái để liền mạch với `V2TopNavBar` (`44px`) và footer.

Khi đổi token, kiểm tra cả light và dark.

- **Độ mờ trên màu theme** (2026-12-21, KINDU-5759): màu trong `tailwind.config.js` là `var(--x)`, được bọc bằng `withAlpha` (`color-mix(in srgb, var(--x) calc(<alpha-value> * 100%), transparent)`), nên `border-border/50`, `bg-primary/10`, `border-destructive/30` có CSS thật. Trước đó Tailwind bỏ qua mọi class `/NN` trên màu theme (khoảng 2.200 chỗ) và `border` trần lấy xám mặc định `#e5e7eb`, thành viền trắng trên nền tối. `borderColor.DEFAULT` là `var(--border)`. Thêm màu theme mới thì khai trong `withAlpha({...})`, không khai ngoài.

## 5. Breadcrumb, đăng nhập và khôi phục tab (2026-12-05)

- Bấm một cấp breadcrumb mở popover các mục **ngang hàng** với cấp đó (`V2BreadcrumbMenu`): phân hệ → mọi phân hệ được phép (phân hệ không nhãn góp thẳng trang của nó); nhóm → các mục cùng cấp trong phân hệ; trang hiện hành → các trang cùng cấp. Cấp đang đứng có mục con thì dùng hai cột `V2BreadcrumbCascade` (trái: cùng cấp; phải: mục con của mục đang rê, focus hoặc chọn); còn lại dùng `V2TopNavMegaMenu`. Popover tự focus mục đầu khi mở, nên cascade chỉ đổi cột phải khi focus đi giữa các mục cột trái.
- Helper `resolveV2BreadcrumbsFromSections` chỉ gắn `menu` khi truyền `onMenuNavigate` (`V2ShellLayout` truyền); `activeId` là mục đại diện cấp được bấm, `currentId` là trang đang mở. Crumb có `menu` bấm được kể cả khi `interactive={false}`; không bật lại điều hướng thẳng (KINDU-2537).
- **Không vẽ 404 khi chưa biết chắc:**
  - `loginAction` tải profile và quyền trước, đặt URL và tab (`applyLoginLanding`, gồm `?redirect=` nội bộ) rồi mới gọi `appStore.login()`; `loading` giữ `true` suốt thời gian đó. Không thêm `await` giữa lúc đặt tab và `login()`.
  - Chưa có tab active: `ShellFallbackView` theo luật `resolveShellFallback` (loader khi đang dựng tab hoặc chờ quyền, 403 khi không được phép trang nào, 404 chỉ cho URL lạ). `useEnsureActiveTab` dựng tab bằng `useLayoutEffect`.
  - Đổi người dùng (dưới quyền, quay lại admin): cờ `switchingSession` trong auth store (không persist) bật tới khi tab mới đã đặt; `App.tsx` chỉ vẽ loader trong lúc đó.
- Đăng xuất chủ động đưa URL về `/`; hết phiên (`clearAuth`) giữ URL.
- Test mock `@/modules/auth/api/auth.core` không dùng `importOriginal`: vòng import auth.core → axios → authStore làm authStore nhận bản thật.

## 6. Trang dùng chung bảng theo chi nhánh (`?branch=`, 2026-12-24, KINDU-6105)

- Một trang kế toán tổng mở kèm `?branch=<khóa nhóm>` (`garage`, `dao-tri`) chỉ hiện dữ liệu của chi nhánh đang gắn với nhóm (chọn ở Thiết lập > Chi nhánh). Link cũ ghi mã (`PQ01`, `ĐT02`), `ĐT` hoặc id vẫn chạy. Không khớp hoặc không tải được danh sách chi nhánh thì hiện `V2PageBranchScopeInvalid`, không dựng trang và không gọi dữ liệu. Không có bảng riêng hay đồng bộ: nhập ở nhóm đơn vị thì kế toán tổng thấy, kế toán tổng gán chi nhánh thì nhóm đơn vị thấy.
- Khai báo trang ở `src/v2/app/branch-scope/v2BranchScopedPages.config.ts` (trang → tài nguyên quyền). Hiện có: `employees-management`, `invoices-finance`, `cashflow-management`, `journal-entries-finance`, `financial-statements-finance`. Thêm trang phải đi kèm API đã gắn `@BranchScoped` (skill `rbac-core` của erp-api) và tiền tố trong `V2_BRANCH_SCOPED_API_PREFIXES` (`src/v2/shared/utils/v2PageBranchScope.ts`).
- `App.tsx` bọc mọi trang bằng `V2BranchScopedPageFrame` (đọc khai báo trang rồi dùng `V2PageBranchScope`): đọc `?branch=` và phạm vi `branchIds` trong quyền, ghi chi nhánh vào `useV2PageBranchScopeStore` TRƯỚC khi trang tải dữ liệu, bỏ cache của trang đã rời (`removeQueries` loại `inactive`) vì trang chi nhánh và trang toàn công ty dùng chung query key. `v2HttpClient` gắn `x-erp-branch-id` và `x-erp-branch-strict: 1` cho các tiền tố đã khai báo; request của shell và module khác không bị gắn.
- Trang khai `branchOnly` (Nhân sự, Chấm công, Tính lương, BHXH): không ai có nút về toàn công ty khi mở theo chi nhánh.
- Người có quyền bị giới hạn chi nhánh: trang tự khóa chi nhánh của họ, dải báo không có nút "Xem toàn công ty", `?branch=` chi nhánh khác bị bỏ qua. API vẫn là chốt chặn thật.
- Đợt 2: nhóm GARAGE có năm mục theo chi nhánh Phổ Quang (`GARAGE_BRANCH = V2_BRANCH_UNIT.GARAGE`, khóa ở `shared/utils/v2BranchUnits.ts`: Nhân sự, Hóa đơn, Sao kê & sổ quỹ, Nhật ký chung, Báo cáo tài chính), dựng bằng `branchNavItems.config.ts`. Trang riêng của Garage (`garage_*`) không lọc theo chi nhánh.
- `/api/v2/branches` nằm trong `V2_BRANCH_SCOPED_API_PREFIXES`: trang đang khóa chi nhánh thì ô lọc cột và ô chọn Chi nhánh chỉ còn chi nhánh đó. Request cần đủ danh sách (cổng phân giải `?branch=`, menu) gửi `x-erp-branch-strict: 0` (`V2_BRANCH_UNSCOPED`, qua `listBranchScopeOptions`) để `v2HttpClient` không gắn header.
- `branchNavVisibility.ts`: người có quyền bị giới hạn chi nhánh không thấy mục `branch:<khóa nhóm>:...` của chi nhánh khác (ví dụ người Đào Trí không thấy năm mục PQ01 của nhóm GARAGE). Mục đang chọn lấy qua `useV2ActiveNavId` (`src/v2/shared/hooks/`).
- Khung nhóm con chung (2026-12-26, KINDU-6421, thay bản chia năm nhóm con cũ): thứ tự nhóm là Bán hàng, Mua hàng, Kho, Sản xuất, Kế toán, Quản trị, Garage, Đào Trí, Cá nhân, Hệ thống. Ba nhóm Kế toán, Garage, Đào Trí cùng có "Tiền & công nợ" và "Sổ sách & báo cáo"; Garage và Đào Trí có thêm "Mua hàng & kho", Garage có "Dịch vụ & khách hàng", Kế toán có "Thiết lập kế toán"; Nhân sự là mục đơn. Id: `sub-accounting-{money,books,setup}`, `sub-garage-{service,supply,money,books}`, `sub-vinfast-{supply,money,books}`. Mục theo chi nhánh dựng ở `branchNavItems.config.ts`, kiểu ở `v2ShellNavigation.type.ts`. `v2ShellNavigation.config.test.ts` giữ danh sách id: thêm hoặc bớt mục thì phải sửa test. Nhóm cha lấy `href` của mục con đầu tiên được phép; nhóm con tự mở khi trang đang xem nằm trong nó.
- Đợt 3: người được cấp từ hai chi nhánh trở lên thấy các nút đổi chi nhánh trên dải báo (`data-testid="v2-page-branch-scope-switch"`); chọn thì ghi `?branch=<id>`. Trang tắt dải báo (Nhân sự) chưa có nút này.
- Menu: mục theo chi nhánh có id `branch:<mã>:<pageKey>` (`buildV2BranchNavId`), khai báo ở `branchNavItems.config.ts`; nhóm `sec-vinfast` hiện nhãn "ĐÀO TRÍ" (id, `processGroup: "vinfast"` và URL `/vinfast-parts-stock` giữ nguyên). Mọi chỗ điều hướng theo id menu đi qua `openShellNavItem`. Mục đang chọn tính bằng `resolveV2ActiveNavId`. Mục bên Kế toán/Quản trị khai `hiddenWhenBranchRestricted` để ẩn với người bị giới hạn chi nhánh.
- `invoices-finance`: bản toàn công ty vẫn chỉ admin; khi trang đang khóa chi nhánh thì mở theo quyền `invoices` (`BranchScopedRoute`). Khai `companyAdminOnly: true` để ẩn nút "Xem toàn công ty" với người không mở được bản đó; nút và `AdminOnlyRoute` dùng chung `useAdminOnlyAccess`. Mở bản toàn công ty cho mọi người thì bỏ cả cờ này lẫn chốt `adminOnly` trong `App.tsx`.
- Công nợ (2026-12-24, KINDU-6134): nhóm Đào Trí và Garage có mục Công nợ mở trang V2 `invoice-debts-finance` (`src/v2/modules/invoice-debts`, API `/api/v2/invoice-debts-finance` đã nằm trong `V2_BRANCH_SCOPED_API_PREFIXES` và `V2_BRANCH_SCOPED_PAGES`). Hai tab Phải thu, Phải trả; bấm tên đối tác có MST mở `PartnerDebtDrawer` (phân tích công nợ từ `core/invoices` và danh sách hóa đơn). Trang `invoice-debts` của kế toán tổng vẫn là bản V1, không gửi chi nhánh; Dashboard, xuất Excel và cấn trừ chưa có ở bản V2.
- E2E: `e2e:daotri-branch`.

## Mục Garage legacy chỉ admin (2026-12-24, KINDU-6198)
- `garage-cases-legacy`, `garage-cashflow-legacy`, `garage-opex-legacy`, `garage-debts-legacy` có `adminOnly: true` trên menu và route bọc `adminOnly(...)`; chi tiết ở skill module `home`.
