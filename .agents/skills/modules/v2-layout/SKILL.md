---
name: v2-layout
description: Module tri thức Kiến trúc Layout V2 (Floating 2-Cards, Platform Split Desktop/Mobile, Topbar 36px, Right Panel, TabBar, Sidebar) trong erp-web (src/v2/app/layouts và src/v2/shared/components). Chứa toàn bộ cây thành phần Atomic Design 5 tầng, design tokens Tailwind, contracts props, router dispatcher, cơ chế co-located testing và các hướng dẫn mở rộng.
---

# 🎨 Module Tri Thức: Kiến Trúc Layout V2 - Frontend (`erp-web`)

## 1. Tổng Quan Kiến Trúc & Trách Nhiệm Hệ Thống

Kiến trúc Layout V2 (`src/v2/app/layouts/` và `src/v2/shared/components/`) là bộ khung sườn giao diện chuẩn mực thế hệ mới của **ERP Web**, kế thừa toàn bộ trải nghiệm ưu việt của V1 đồng thời tái cấu trúc mã nguồn theo **Atomic Design 5 tầng**, **Platform Split (Desktop vs Mobile)** và **No Blue Mandate**:

- **Kiến trúc Floating 2-Cards (Desktop)**: Toàn bộ viewport nằm trên nền canvas xám dịu mắt `#f4f4f4` (dark mode: `bg-background`), có khoảng đệm mép `p-2` và khe hở `gap-2` (8px). Gồm 2 khối Card nổi song song độc lập bo tròn `rounded-2xl`, border mỏng và shadow mềm mại:
  - **Cột Trái (Sidebar)**: Chiều rộng `210px` (thu gọn `58px`), hiển thị Logo thương hiệu, tên app, các phân hệ điều hướng in hoa, và avatar user ở chân trang. Tích hợp **thanh cuộn tinh tế (slim scrollbar 6px)** bo tròn mềm mại khi mở rộng (tự động ẩn khi thu gọn), các mục menu được làm nổi bật với **highlight active pill background** (`bg-[color:var(--sidebar-active-bg)]`) chuẩn xác 1:1 theo V1.
  - **Cột Phải (Right Panel)**: Card co giãn linh hoạt (`flex-1 min-w-0`), sử dụng màu nền canvas `bg-background text-foreground` (`#f9fbfc` ở Classic / `#f4f6f8` ở Default) giúp các thẻ nội dung con (`bg-card`) nổi khối rõ rệt (Visual Depth & Layering). Bố cục **Absolute Overlay Scroll**: ôm trọn **Topbar (36px, Frosted Glass `bg-background/80 backdrop-blur-md` không viền divider, padding `px-4 sm:px-6`)** cố định ở đỉnh, **Vùng nội dung nghiệp vụ (`main`)** cuộn toàn dải trượt lướt mờ ảo ngầm phía sau Header/Footer (`pt-9 pb-9 px-4 sm:px-6`), và **Thanh TabBar đa nhiệm (36px, Frosted Glass `bg-background/80 backdrop-blur-md` không viền divider, padding `px-4 sm:px-6`)** cố định ở đáy, hòa quyện hoàn toàn vào nền canvas không để lại vạch kẻ ngăn cách thô cứng như V1.
- **Cơ chế Dual-Run Song Song Tuyệt Đối & Điều Hướng**: 
  - `V2ShellLayout` (Shell gốc) đóng vai trò khung chính toàn app, truyền `sections` (qua `useV2AdaptedNavSections()`) hiển thị Sidebar hoàn chỉnh và thanh TabBar đa nhiệm. Shell chỉ ghép các phần, dưới 180 dòng: `adapters/useV2ShellBreadcrumbs.ts` (breadcrumb và `PAGE_KEY_NAV_ALIASES`), `hooks/useV2ShellBranding.ts` (logo, tên app, chi nhánh), `hooks/useV2ShellContextMenus.ts` (menu chuột phải sidebar/tab), `hooks/useV2ShellSearchModal.ts` (Ctrl+K), `hooks/useV2ShellNotifications.ts` (inbox 30 giây), `hooks/useV2ShellUserMenuNode.tsx` (menu người dùng), `components/V2ShellNotificationNode.tsx` (chuông), `helpers/v2ShellIdentity.helper.ts` (tên và chữ cái đầu hiển thị). Mỗi phần có test co-located.
  - Phân vùng `/v2/*` truyền `hideSidebar={true}` và `hideBottomNav={true}`, loại bỏ sidemenu riêng biệt để nội dung trang mở rộng toàn màn hình (full width).
  - Hỗ trợ prop `hideSidebar` trên `V2AppLayoutProps` và `V2AdminLayoutProps`. Kế thừa trực tiếp `useAuthStore` của V1 mà không gây bất kỳ tác dụng phụ nào tới hệ thống V1 đang vận hành.
- **Platform Split Tự Động (`useViewport`)**: Tự động chuyển đổi giao diện dựa trên kích thước màn hình mà không bị giật lag layout:
  - Màn hình Desktop (>= 768px): Hiển thị kiến trúc Floating 2-Cards.
  - Màn hình Mobile (< 768px): Tối ưu thành thanh điều hướng dưới đáy (`V2BottomNav`) và Header gọn nhẹ.
    - **Mobile Touch Optimization**: Triệt tiêu hoàn toàn `-webkit-tap-highlight-color` (khử outline flash khi chạm) và focus ring giả lập trên mobile browser, hỗ trợ `touch-manipulation` loại bỏ độ trễ 300ms và phản hồi co nhả êm ái (`active:scale-95` / `active:scale-90`).
- **Kỷ luật Code Cứng**: 100% file < 150 LoC (cách xa ngưỡng trần 180 LoC), 100% co-located unit test, cấm class màu xanh dương mặc định (`blue-*`).

---

## 2. Cây Thư Mục & Phân Tầng Atomic Design 5 Tầng

Toàn bộ Layout V2 được phân rã thành các tầng Atomic nghiêm ngặt theo quy tắc **Import một chiều (Top-Down)**:

```
src/v2/
├── app/
│   └── layouts/
│       └── v2-app-layout/              # [Level 4 - Layout/Template]
│           ├── V2AppLayout.tsx         # Switcher Router (< 20 LoC) dựa trên useViewport()
│           ├── V2AppLayout.desktop.tsx # Bố cục Floating 2-Cards song song (p-2 gap-2)
│           ├── V2AppLayout.mobile.tsx  # Bố cục Mobile chuyên dụng kèm BottomNav
│           ├── v2Navigation.ts         # Hàm sinh danh mục điều hướng đa ngôn ngữ getV2NavigationSections(t)
│           ├── v2Navigation.config.ts  # Cấu hình danh mục thô (NAV_DEFS & SECTION_DEFS)
│           ├── v2Navigation.test.ts    # Unit test danh mục điều hướng
│           ├── V2AppLayout.type.ts     # Interface V2AppLayoutProps toàn diện
│           ├── V2AppLayout.test.tsx    # Unit test kiểm tra chuyển đổi Desktop/Mobile & i18n
│           └── index.ts                # Public export
│
└── shared/
    ├── types/                          # [Base TypeScript Contracts]
    │   ├── v2-base-props.ts            # V2BaseProps, V2ButtonBaseProps kế thừa React HTML Types
    │   └── index.ts                    # Public export
    │
    ├── locales/                        # [i18n Dictionary]
    │   ├── vi.ts                       # Từ điển V2 tiếng Việt (v2Vi, type V2Dictionary)
    │   ├── en.ts                       # Từ điển V2 tiếng Anh (v2En)
    │   └── index.ts                    # Public export
    │
    ├── hooks/
    │   ├── useV2Translation.ts         # Hook đa ngôn ngữ đồng bộ useAppStore & fallback useT() V1
    │   └── useViewport.ts              # Hook xác định kích thước màn hình Desktop/Mobile
    │
    ├── ui/                             # [Level 1 - Primitives] Shadcn UI (Folder-per-component)
    │   ├── button/                     # button.tsx, button.test.tsx, index.ts (CVA + Radix Slot)
    │   ├── text/                       # text.tsx, text.test.tsx, index.ts (CVA + Radix Slot)
    │   ├── badge/                      # badge.tsx, badge.test.tsx, index.ts
    │   └── index.ts                    # Master Barrel Export
    │
    └── components/                     # [Atomic Components] (Import 1 chiều từ shared/ui)
        ├── atoms/                      # [Level 1 - Core Atoms]
        │   ├── v2-button/              # Nút chuẩn hoá (loading, icons, fullWidth, variants V1+V2)
        │   ├── v2-input/               # Ô nhập liệu chuẩn hoá (variants: default, search, ghost, icon slots, forwardRef)
        │   ├── v2-text/                # Chữ chuẩn hoá (auto HTML mapping, truncate, copyable, required)
        │   ├── v2-sidebar-toggle-btn/  # Nút thu gọn / mở rộng Sidebar 26x26px
        │   ├── v2-sidebar-icon/        # Container bọc icon điều hướng Sidebar
        │   ├── v2-sidebar-logo/        # Khối hiển thị Logo ERP 24x24px
        │   ├── v2-nav-icon/            # Icon điều hướng di động / desktop
        │   └── index.ts                # Master Barrel Export
        │
        ├── molecules/                  # [Level 2 - Molecules]
        │   ├── v2-breadcrumb/          # Dãy đường dẫn điều hướng (Home > Bán hàng > Đơn hàng)
        │   ├── v2-quick-search/        # Nút kích hoạt tìm kiếm nhanh Ctrl+K / ⌘K (i18n placeholder)
        │   ├── v2-language-switcher/   # Nút chuyển đổi ngôn ngữ pill compact 24px (VI 🇻🇳 / EN 🇬🇧)
        │   ├── v2-branch-badge/        # Huy hiệu chi nhánh làm việc hiện tại & Profile công ty
        │   ├── v2-tab-item/            # Thẻ tab đa nhiệm (icon + label + nút đóng x i18n)
        │   ├── v2-topbar/              # Thanh Topbar 36px nằm bên trong Right Panel
        │   ├── v2-sidebar-header/      # Header Sidebar h-12 (Logo + App name + Toggle Button)
        │   ├── v2-sidebar-nav-item/    # Hàng menu điều hướng (12px, icon 16px, active pill)
        │   ├── v2-sidebar-section/     # Tiêu đề phân hệ in hoa text-[11px] collapsible
        │   ├── v2-sidebar-bottom/      # Chân Sidebar (Avatar 22px + Tên user + Chuông thông báo)
        │   └── v2-notification-popover/# Popover thông báo V2 (V2Popover, Glassmorphism, tự fallback useQuery)
        │
        └── organisms/                  # [Level 3 - Organisms]
            ├── v2-sidebar/             # Card 1: Sidebar hoàn chỉnh (210px / 58px) bo góc 16px
            ├── v2-right-panel/         # Card 2: Right Panel hoàn chỉnh bo góc 16px
            ├── v2-tab-bar/             # Thanh TabBar đa dạng: App tabs ('app'), Sub-navigation pill tabs ('sub'), Button group ('button-group'), Header tabs ('header'), Page tabs ('page')
            ├── v2-bottom-nav/          # Thanh BottomNav cho màn hình di động (h-12 compact, bottom-2, inset-x-3, Hero Button h-11 nhô -y-3)
            ├── v2-header/              # Top Bar di động/desktop (h-11 sm:h-14, slot appearanceNode kế bên notificationNode)
            ├── v2-mobile-appearance-drawer/ # Bottom Sheet riêng cho Giao diện & Ngôn ngữ (max-h-[70vh], Palette icon)
            ├── v2-mobile-catalog-drawer/ # Bottom Sheet toàn bộ danh mục phân hệ ERP và tùy chỉnh lối tắt
            └── v2-universal-search-modal/ # Modal tìm kiếm toàn cục Spotlight (Desktop) & Bottom Sheet (Mobile) thay thế hoàn toàn V1
        │
        └── index.ts                    # Master Barrel Export toàn bộ components V2 (@/v2/shared/components)
```

---

## 3. Hệ Thống Design Tokens & Semantic Styling (`tailwind.config.js`)

Để đảm bảo tương thích 100% giữa các component cũ V1 và các UI Primitives mới của V2 (Shadcn / Radix / CVA), file `tailwind.config.js` được cấu hình với các alias ngữ nghĩa:

```javascript
colors: {
  /* V1 Core Tokens (Giữ nguyên 100%) */
  background: "var(--background)",
  surface: "var(--surface)",
  "surface-hover": "var(--surface-hover)",
  border: "var(--border)",
  foreground: "var(--foreground)",
  muted: { DEFAULT: "var(--muted)", foreground: "var(--muted-fg)" },
  "muted-fg": "var(--muted-fg)",
  faint: "var(--faint)",
  "sidebar-label": "var(--sidebar-label, var(--muted-fg))",
  primary: { DEFAULT: "var(--primary)", foreground: "var(--primary-fg)" },
  "primary-fg": "var(--primary-fg)",
  "primary-foreground": "var(--primary-fg)", // 🎯 Khắc phục lỗi chữ đen trên nền đen
  "on-primary": "var(--primary-fg)",

  /* Semantic indicators V2 */
  success: {
    DEFAULT: "var(--approve-fg, #10b981)",
    foreground: "#ffffff",
    bg: "var(--approve-bg, rgba(16, 185, 129, 0.1))",
  },
  warning: {
    DEFAULT: "var(--warn-fg, #f59e0b)",
    foreground: "#ffffff",
    bg: "var(--warn-bg, rgba(245, 158, 11, 0.1))",
  },

  /* V2 & Shadcn UI Primitives Compatibility Tokens */
  card: { DEFAULT: "var(--surface)", foreground: "var(--foreground)" },
  popover: { DEFAULT: "var(--surface)", foreground: "var(--foreground)" },
  secondary: { DEFAULT: "var(--muted)", foreground: "var(--foreground)" },
  accent: { DEFAULT: "var(--surface-hover)", foreground: "var(--foreground)" },
  destructive: { DEFAULT: "var(--destructive, #ef4444)", foreground: "var(--destructive-fg, #ffffff)" },
  input: "var(--border)",
  ring: "var(--primary)",
}
```

### 🚫 Quy tắc No Blue Mandate
Tuyệt đối không sử dụng các class Tailwind có tiền tố `blue-*` (như `bg-blue-500`, `text-blue-600`) trong toàn bộ thư mục `src/v2/`. Bắt buộc dùng semantic tokens:
- Màu chính thương hiệu: `bg-primary`, `text-primary`, `text-primary-fg`.
- Màu nhấn/hover: `bg-accent`, `hover:bg-surface-hover`.
- Màu phụ/thẻ: `bg-muted`, `text-muted-fg`.

### 🎨 3.2. Hệ Thống Theme Độc Lập V2 (`src/v2/shared/theme/` & `src/v2/shared/styles/`)
Kiến trúc V2 sở hữu hệ thống Theme hoàn toàn độc lập, tách rời 100% khỏi style của V1:
- **Style Files**:
  - `src/v2/shared/styles/v2-theme.css`: Định nghĩa CSS Custom Properties cho cả 4 bộ themes (`Default`, `Classic`, `OrcaQ`, `Midnight`) ở cả 2 chế độ Light & Dark thông qua thuộc tính `[data-v2-theme="..."]` và class `.dark`.
  - `src/v2/shared/styles/index.css`: Điểm nhập khẩu master cho style V2 (Tailwind base/components/utilities + v2-theme.css).
- **Core Theme Engine** (`src/v2/shared/theme/`):
  - `v2Theme.type.ts`: Định nghĩa kiểu `V2ThemeId` (`"default" | "classic" | "orca-q" | "midnight"`), `V2ThemeMode` (`"light" | "dark"`), `V2ThemeState`.
  - `v2ThemeHelper.ts`: Cung cấp các hàm chuẩn hóa:
    - `applyV2Theme(themeId, mode, targetElement)`: Gắn thuộc tính `data-v2-theme` và toggle class `dark`.
    - `getV2ThemeName(themeId)`: Trả về tên hiển thị (Default, Classic, OrcaQ, Midnight).
    - `isDarkV2Mode(mode)`: Kiểm tra trạng thái dark mode.
  - Được kiểm thử tự động 100% tại `v2ThemeHelper.test.ts`.

---

## 4. Đặc Tả Contracts & Interfaces Cốt Lõi

### 4.1. `V2AppLayoutProps` ([`V2AppLayout.type.ts`](erp/erp-web/src/v2/app/layouts/v2-app-layout/V2AppLayout.type.ts))
```typescript
export interface V2AppLayoutProps {
  children?: ReactNode;
  activeNavId?: string;
  breadcrumbs?: V2BreadcrumbItem[];
  userName?: string;
  userRole?: string;
  tenantName?: string;
  branchName?: string;
  sections?: V2SidebarSectionData[];
  navItems?: V2SidebarNavItem[];
  tabs?: V2TabEntry[];
  activeTabId?: string;
  onNavigate?: (item: V2SidebarNavItem) => void;
  onTabSelect?: (id: string) => void;
  onTabClose?: (id: string) => void;
  onSearchClick?: () => void;
  onBranchClick?: () => void;
}
```

### 4.2. `V2RightPanelProps` ([`V2RightPanel.type.ts`](erp/erp-web/src/v2/shared/components/organisms/v2-right-panel/V2RightPanel.type.ts))
```typescript
export interface V2RightPanelProps {
  breadcrumbs?: V2BreadcrumbItem[];
  branchName?: string;
  companyName?: string;
  onSearchClick?: () => void;
  onBranchClick?: () => void;
  topbarActions?: ReactNode;
  tabs?: V2TabEntry[];
  activeTabId?: string;
  onTabSelect?: (id: string) => void;
  onTabClose?: (id: string) => void;
  hideTopbarUtilities?: boolean;
  tabBarPosition?: V2TabBarPosition; // V2TabBarPosition.TOP (mặc định) | V2TabBarPosition.BOTTOM (Modern theme)
  variant?: V2RightPanelVariant; // V2RightPanelVariant.FLOATING (mặc định) | V2RightPanelVariant.SEAMLESS (1 khối liền mạch)
  children?: ReactNode;
  className?: string;
}
```

### 4.3. `V2SidebarProps` ([`V2Sidebar.type.ts`](erp/erp-web/src/v2/shared/components/organisms/v2-sidebar/V2Sidebar.type.ts))
```typescript
export interface V2SidebarProps extends V2BaseProps<HTMLElement> {
  sections?: V2SidebarSectionData[];
  items?: V2SidebarItem[];
  activeId?: string;
  onNavigate?: (item: V2SidebarItem) => void;
  user?: V2SidebarUserData;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  appName?: string;
  onClickLogo?: () => void;
  onUserClick?: () => void;
  onNotificationClick?: () => void;
  userMenuNode?: V2UserMenuRenderProp; // ReactNode | ((props: { collapsed: boolean }) => ReactNode)
  notificationNode?: ReactNode;
  className?: string;
}
```

### 4.3a. Tên nhóm mở trang quy trình (`processGroup`, `onSectionOpen`)

- `V2ShellSectionDef.processGroup` (`v2ShellNavigation.config.ts`) đánh dấu nhóm có trang quy trình; `useV2ShellNavSections` chuyển sang `V2NavSectionData.processGroup`. Nhóm bị lọc hết mục thì không còn section, nên không có lối vào.
- `V2AppLayout` nhận `onSectionOpen(section)` và truyền cho `V2Sidebar`, `V2TopNavBar`. Chỉ khi section có `processGroup` **và** có `onSectionOpen` thì chữ tên nhóm là nút mở trang quy trình, mũi tên là nút riêng mở/thu menu con (`V2SidebarSection.onLabelClick`, `V2TopNavBarSplitTrigger`). Thiếu một trong hai thì giữ hành vi cũ.
- Mobile: `useV2MobileNav` chèn dòng "Quy trình" (id `workflow:<group>`, `buildV2ProcessNavId`) đầu nhóm trong danh mục; dòng này không ghim được xuống thanh dưới.
- Shell: `useV2ShellNavigate` (`src/core/components/layout/adapters/`) xử lý `onNavigate` và `onSectionOpen`, mở `/workflow?group=…` bằng `openAppPath`.
- Ctrl+K: `V2SearchSection` có thêm `intent`; `appendIntentSearchItems` xếp câu "Tôi muốn…" sau menu, `useV2ShellSearchModal` mở trang quy trình kèm `intent`. Nội dung và quy tắc dữ liệu: skill `home` mục 5.

- Mục "Quy trình" (id `workflow`, `landing: true`) ở nhóm đầu, giữa Trang chủ và Chờ duyệt, mở thẳng `/workflow` (sơ đồ toàn công ty). Như Trang chủ, mục này chỉ hiện khi người dùng có ít nhất một trang được phép và không làm trang mặc định.

### 4.3b. Mục "Chờ duyệt" và số đếm (`inbox`, `useV2ShellApprovals`)

- `V2ShellNavItemDef.inbox` đánh dấu mục là hộp việc cần làm: `defaultPermittedPage.ts` bỏ qua khi chọn trang mặc định sau đăng nhập. `permission` của mục nhận mảng quyền, có một quyền là hiện.
- `useV2ShellApprovals(sections, navigate)` (`src/core/components/layout/hooks/`) gọi `/api/v2/approvals-inbox/count` khi người dùng có quyền, trả `sections` đã gắn `badgeCount` cho mục `approvals` và `node` là nút số đếm (`V2ShellApprovalsNode`, hiện tối đa `99+`) đặt cạnh chuông thông báo trong `V2ShellLayout`. API trả `types` rỗng thì ẩn cả mục menu lẫn nút.
- Nội dung trang và quy tắc thêm loại chứng từ: skill module `approvals-inbox`.

#### 🎯 Cơ chế Header Toggle Button & UserMenu Render Prop khi Collapsed:
- **Đỉnh Sidebar (`V2SidebarHeader`)**:
  - Khi `isCollapsed = true`: Logo ERP được thay thế trực tiếp bằng nút toggle expand `<V2SidebarToggleBtn isCollapsed={true} />` (28x28px, icon `ChevronRight`, bo góc chuẩn) căn giữa hoàn hảo trong header 58px.
  - Khi `isCollapsed = false`: Header hiển thị Logo ERP + Tên app bên trái và nút collapse bên phải.
- **Chân Sidebar (`V2SidebarBottom`)**:
  - Nhận `userMenuNode` dạng Render Prop: `({ collapsed }) => ReactNode`.
  - Khi `collapsed = true`: Ẩn hoàn toàn email/tên người dùng (`displayName`) và chevron, chỉ hiển thị Avatar tròn 22x22px căn giữa (`justify-center w-full`) và chuông thông báo bên dưới.
- **Đồng bộ trạng thái**:
  - `V2AppLayoutProps` nhận `collapsed` và `onToggleCollapse`, kết nối trực tiếp với Zustand `useAppStore` (`sidebarCollapsed`, `toggleSidebar`) trong `V2ShellLayout`.

### 4.4. `V2HeaderProps` ([`V2Header.type.ts`](erp/erp-web/src/v2/shared/components/organisms/v2-header/V2Header.type.ts))
```typescript
export interface V2HeaderProps extends V2BaseProps<HTMLElement> {
  title?: string;
  breadcrumbs?: V2HeaderBreadcrumb[];
  userName?: string;
  userRole?: string;
  tenantName?: string;
  branchName?: string;
  logoUrl?: string;
  onBranchClick?: () => void;
  onReturnToV1?: () => void;
  showLanguageSwitcher?: boolean;
  showReturnToV1?: boolean;
  userMenuNode?: V2UserMenuRenderProp;
  notificationNode?: React.ReactNode;
}
```

### 4.5. `V2AppLayoutMobile` ([`V2AppLayout.mobile.tsx`](erp/erp-web/src/v2/app/layouts/v2-app-layout/V2AppLayout.mobile.tsx))
- **Mobile Topbar**: Tích hợp `userMenuNode` (mở V2UserMenu / Bottom Sheet đầy đủ tính năng: hồ sơ, cài đặt, theme, ngôn ngữ, đăng xuất) và `notificationNode`. Kích hoạt `onBranchClick` khi click tên/avatar công ty để mở `CompanyProfileDrawer`.
- **Cài đặt Giao diện & Ngôn ngữ Nhanh (Catalog Modal)**: Tích hợp card Quick Settings ngay đầu modal danh mục cho phép đổi nhanh Sáng / Tối / Midnight và công tắc Ngôn ngữ thông qua props `currentTheme` và `onThemeChange`.
- **Main Spacing**: Giảm padding lồng ghép từ 36px xuống `px-2 py-2.5 pb-20 sm:px-4 sm:py-4`, tương thích mượt mà với `PageLayout` (`px-2 sm:px-5`).
- **Thanh Điều Hướng Thích Nghi Theo Quyền (`useV2MobileNav` & `V2BottomNav`)**:
  - `<= 1` menu item hợp lệ: ẩn hoàn toàn `V2BottomNav` và `V2MobileCatalogDrawer`; `<main>` chuyển padding đáy về `pb-4`.
  - `2..6` menu items hợp lệ: render toàn bộ `2..6` item trên 1 hàng phẳng đều nhau, không hiện middle action button (`centerHeroItem={undefined}`), không mở `V2MobileCatalogDrawer` (kể cả khi truyền `bottomNavVariant={V2BottomNavVariant.HERO_CENTER}`).
  - `> 6` menu items hợp lệ: hiển thị tối đa **6 lối tắt** (`MAX_PINNED_MOBILE_NAV = 6`) do user chọn/mặc định kèm nút giữa **"Tất cả"** (`id: "catalog"`) để mở `V2MobileCatalogDrawer`.
  - `bottomNavVariant` dùng enum chuẩn `V2BottomNavVariant` (`V2BottomNavVariant.FLOATING`, `V2BottomNavVariant.HERO_CENTER`) thay cho chuỗi cứng.
- **Store Quản Lý Lối Tắt Cá Nhân Hóa (`useV2MobileNavStore`)**:
  - Lưu trữ 5 mục ghim vào LocalStorage qua `persist` với key `v2_mobile_nav_pinned`.
  - Hỗ trợ `setPinnedIds`, `togglePinnedId` (tối đa 5), `resetToDefault`.
- **Giao Diện Tùy Chỉnh Lối Tắt**:
  - Nút "Tùy chỉnh lối tắt" tích hợp trong Modal Danh mục, cho phép người dùng chọn bất kỳ tiểu mục nào trong toàn bộ ERP (Garage, Kho, Mua hàng, Kế toán...) để đưa ra thanh Bottom Nav.

---

## 5. Kiến Trúc Đa Ngôn Ngữ (i18n VI/EN) Trong V2 Layout

Hệ thống Layout V2 hỗ trợ 100% đa ngôn ngữ (Tiếng Việt 🇻🇳 và English 🇬🇧) với kiến trúc 2 tầng mượt mà, đồng bộ thời gian thực với Zustand Core Store:

### 5.1. Hook `useV2Translation` ([`useV2Translation.ts`](erp/erp-web/src/v2/shared/hooks/useV2Translation.ts))
- **Đồng bộ Zustand Store**: Lấy và cập nhật `locale` trực tiếp từ `useAppStore` (`state.locale`, `state.setLocale`).
- **Ưu tiên Từ điển V2**: Các key có tiền tố `v2.` (như `v2.sidebar.appName`, `v2.welcome.heroTitle`) được tra cứu tại `src/v2/shared/locales/{vi,en}.ts`. Hỗ trợ template interpolation `{{name}}`.
- **Fallback Sang Core V1**: Tự động ủy thác sang `useT()` của V1 khi tra cứu các key dùng chung (`nav.items.*`, `nav.sections.*`), bảo đảm tái sử dụng triệt để từ điển hệ thống.

### 5.2. Phân Tử `V2LanguageSwitcher` ([`V2LanguageSwitcher.tsx`](erp/erp-web/src/v2/shared/components/molecules/v2-language-switcher/V2LanguageSwitcher.tsx))
- Thiết kế dạng Pill Badge compact siêu gọn cao **24px**, tích hợp trên thanh `V2Topbar` (Desktop) và `V2Header` (Mobile).
- Hiển thị cờ và mã ngôn ngữ: `🇻🇳 VI` | `🇬🇧 EN`. Click để chuyển đổi ngôn ngữ tức thời và kích hoạt re-render toàn bộ layout.

### 5.3. Động Hóa Danh Mục Điều Hướng ([`v2Navigation.ts`](erp/erp-web/src/v2/app/layouts/v2-app-layout/v2Navigation.ts))
- Menu Sidebar và Mobile BottomNav được động hóa hoàn toàn thông qua `getV2NavigationSections(t)` và `getV2NavItems(t)`.
- Tách bạch cấu hình thô sang [`v2Navigation.config.ts`](erp/erp-web/src/v2/app/layouts/v2-app-layout/v2Navigation.config.ts), bảo đảm tuân thủ nghiêm ngặt ngưỡng kích thước file < 180 LoC.
- **Lọc Phân Quyền RBAC**: Danh mục Sections được lọc qua `filterV2NavSections(..., can)` kết hợp hook `useV2PermissionChecker()`. Mỗi item trong `NAV_DEFS` đối chiếu với `V2_ROUTES` (`v2RouteConfig.ts`) theo `route.id === item.id` để lấy `permission`. Các item thiếu quyền sẽ bị ẩn; nếu một section không còn item nào hợp lệ thì tự động loại bỏ cả section đó. Hoạt động đồng bộ trên cả Desktop và Mobile.

---

## 6. Hướng Dẫn Tích Hợp Trang Nghiệp Vụ Vào Layout V2

Khi phát triển trang mới trong V2 (hoặc migrate cuốn chiếu module từ V1 sang V2), chỉ cần bọc trang bằng `V2AppLayout`:

```tsx
import * as React from "react";
import { V2AppLayout } from "@/v2/app/layouts/v2-app-layout";

export const MyV2OrderPage: React.FC = () => {
  return (
    <V2AppLayout
      activeNavId="sales-orders"
      breadcrumbs={[
        { label: "Bán hàng", href: "/v2/sales" },
        { label: "Đơn bán hàng" },
      ]}
      branchName="Chi nhánh Sài Gòn"
      tenantName="Enterprise Industries"
      onSearchClick={() => console.log("Mở quick search Ctrl+K")}
    >
      <div className="space-y-4">
        <h1 className="text-xl font-bold">Danh sách Đơn Bán Hàng V2</h1>
        {/* DataTable & Logic nghiệp vụ đặt tại đây */}
      </div>
    </V2AppLayout>
  );
};
```

---

## 7. Storybook Component Explorer & Môi Trường Cô Lập V2

Storybook được cấu hình hoàn toàn độc lập và **chỉ kết nối với thư mục `src/v2/`**, phục vụ phát triển, kiểm thử trực quan và tài liệu hóa toàn bộ các components của Layout V2:

### 7.1. Cấu Hình Cô Lập Tuyệt Đối (`.storybook/`)
- `.storybook/main.ts`: Chỉ quét các files stories thuộc phạm vi `../src/v2/**/*.stories.@(js|jsx|mjs|ts|tsx)`. Lọc bỏ plugin `VitePWA` để tránh caching service worker khi dev storybook.
- `.storybook/preview.tsx`:
  - **Zero V1 Coupling**: Chỉ import duy nhất `@/v2/shared/styles/index.css`, tuyệt đối không import `src/index.css` hay bất kỳ tài nguyên V1 nào.
  - **Toolbar Theme Switcher**: Hỗ trợ chuyển đổi trực tiếp giữa 4 bộ themes V2 (`Default`, `Classic`, `OrcaQ`, `Midnight`) và 2 chế độ `Light` / `Dark` thông qua decorator `applyV2Theme`.
  - **Toolbar Locale Switcher**: Hỗ trợ chuyển đổi nhanh giữa Tiếng Việt (`🇻🇳 Tiếng Việt`) và Tiếng Anh (`🇬🇧 English`), tự động cập nhật ngôn ngữ cho `useV2Translation`.

### 7.2. Danh Mục 26 Components Đã Hỗ Trợ Stories
1. **Primitives UI (`src/v2/shared/ui/`)**: `Button`, `Text`, `Badge`.
2. **Atoms (`src/v2/shared/components/atoms/`)**: `V2Button`, `V2Text`, `V2NavIcon`, `V2SidebarIcon`, `V2SidebarLogo`, `V2SidebarToggleBtn`.
3. **Molecules (`src/v2/shared/components/molecules/`)**: `V2BranchBadge`, `V2UserBadge`, `V2LanguageSwitcher`, `V2QuickSearch`, `V2Breadcrumb`, `V2TabItem`, `V2Topbar`, `V2NavItem`, `V2SidebarHeader`, `V2SidebarNavItem`, `V2SidebarSection`, `V2SidebarBottom`.
4. **Organisms (`src/v2/shared/components/organisms/`)**: `V2Sidebar`, `V2TabBar`, `V2Header`, `V2RightPanel`, `V2BottomNav`, `V2StandardDrawer` (xem `standardize-drawer/references/v2-drawer.md`), `V2StandardTable` (xem `standardize-table/references/v2-table.md`).
5. **Atoms bảng**: `V2PageButton`, `V2TableDateCell`. **Molecules bảng**: `V2TablePagination`, `V2ColumnToggle`, `V2ColumnHeaderFilter`, `V2TableRowHoverActions`, `V2TableContextMenu`, `V2TableText` (chi tiết ở `standardize-table/references/v2-table.md`).
6. **Templates (`src/v2/shared/components/templates/v2-module-page/`)**: `V2ModulePage` (header + tab list/dashboard, bảng full-height cho tab list).

### 7.3. Các Lệnh Thực Thi Storybook
```bash
# 1. Khởi chạy Storybook Dev Server (Mặc định port 6006)
cd erp/erp-web && bun run storybook

### 4.4. Quy Chuẩn Thẩm Mỹ TabBar & TabItem (`V2TabBar`, `V2TabItem`)
Để đảm bảo trải nghiệm người dùng đồng nhất tuyệt đối giữa V1 và V2:
- **Thanh TabBar (`V2TabBar`)**: Chiều cao chuẩn `h-9` (`36px`), nền `bg-background/80 backdrop-blur-md`, không viền gạch ngang (`border-none`), cuộn ngang ẩn thanh cuộn (`scrollbar-none`).
- **Thanh Sub-Navigation Pill Tabs (`V2TabBar variant="sub"`)**:
  - Thiết kế đồng bộ hệ bo góc ERP (Midnight Style): Container ngoài dùng `rounded-lg` (8px), sliding animated indicator dùng `rounded-md` (6px), tab item button dùng `rounded-md` (6px) ôm khít khoảng padding `p-[3px]`.
  - Prop `stretch` (chỉ `variant="sub"`): các tab chia đều toàn bộ chiều ngang (`flex-1`, khung `w-full`). Không truyền thì giữ kích thước theo nội dung như cũ. Dùng cho pill chọn kỳ/nguồn trong drawer điều kiện.
  - Prop `activeLabelOnly` (chỉ `variant="sub"`, KINDU-6993): tab không chọn chỉ còn biểu tượng, tên nằm ở tooltip và `aria-label`; tab thiếu `icon` vẫn hiện chữ. Đang dùng ở `InvoiceViewSwitch`.
  - Molecule `V2PeriodPicker` (`molecules/v2-period-picker/`) ghép pill `sub` stretch với combobox kỳ và hai ô ngày (chỉ mở khóa ở "Tùy chỉnh"); đơn vị `week | month | quarter | custom`.
  - Huy hiệu số lượng (`badgeCount`) và dot trạng thái luôn giữ `rounded-full` để đảm bảo độ tròn trịa tự nhiên.
  - Tự động thích ứng màu sắc và độ tương phản cao với Dark Theme (`dark:border-zinc-700/60 dark:shadow-[0_1px_4px_rgba(0,0,0,0.4)]`).
- **Thẻ Tab (`V2TabItem`)**:
  - Tuyệt đối không dùng nền hộp trắng (`bg-card`), không dùng viền chia cột (`border-r`). Nền tab luôn trong suốt (`bg-transparent`) hòa quyện vào Right Panel.
  - Active Tab: `text-foreground font-semibold border-b-2 border-b-primary`.
  - Inactive Tab: `text-muted-fg hover:text-foreground border-b-2 border-transparent hover:border-b-black/10 dark:hover:border-b-white/10`.
  - Đệm ngang chuẩn: `px-[14px]`. Nút đóng tab ẩn khi bình thường, chỉ hiển thị mượt mà khi hover chuột vào tab (`opacity-0 group-hover:opacity-100`).
- **Neo Context Menu Thanh Tab (`AppContextMenu`)**:
  - Khi mở context menu từ `tabbar` (`source === "tabbar"`), context menu được neo bằng `bottom: Math.max(40, window.innerHeight - menu.y + 4)` thay vì `top`. Menu tự động nở ngược lên trên (UPWARDS) từ vị trí đáy màn hình (cách thanh TabBar 4px), triệt tiêu lỗi menu bị trôi nổi lên giữa màn hình.

### 4.5. Tab trang nhiều bảng: `V2TabBar variant="page"`, `V2TabPanel`, slot toolbar
- `V2TabBar` có thêm `variant="page"`: tab gạch chân (`border-b-2 border-primary` khi active), dùng cho tab cấp trang.
- Thành phần layout/header dùng chung: atom `V2Stack` (flex-col, `gap`/`fill`/`grow`), atom `V2PageIcon`, molecule `V2PageHeader` (tiêu đề, mô tả, icon, actions, slot toolbar), molecule `V2PageToolbarSlot` (thay cho `V2ToolbarSlot` cũ).
- `V2TabPanel` (`molecules/v2-tab-panel`) bọc nội dung từng tab: lazy + keepAlive, `role="tabpanel"`. Context và `useV2ToolbarPortal` nằm ở L2 để organism (L3) tiêu thụ mà không import ngược lên template (L4). Chi tiết dùng cho bảng: xem `standardize-table/references/v2-table.md`.
- Chốt chặn Storybook: `src/v2/shared/components/storyCoverage.test.ts` quét `atoms|molecules|organisms|templates`, thành phần mới phải có `*.stories.tsx` (ngoại lệ phải thêm vào allowlist kèm lý do).

### 4.6. Khung trang module `V2ModulePage` (L4) và KPI `V2StatCard` (L2)
- `V2ModulePage` (`templates/v2-module-page/`) nhận `title`, `description`, `icon`, `actions`, `tabs`, `activeTab`, `onTabChange`, `tabVariant`, `overlays`. Mỗi tab có `kind`:
  - `kind: "list"`: `table` (props `V2StandardTable` trừ `items/total/loading/onQueryChange`) + `data` (`items`, `total`, `loading`, `onQueryChange`) lấy từ hook nghiệp vụ của page.
  - `kind: "dashboard"`: `content` (ReactNode) do page truyền vào.
- Khung dùng `V2PageHeader`, `V2TabBar`, `V2TabPanel` (L2) và `V2StandardTable` (L3). Logic đăng ký slot nằm trong `V2ModulePage.hook.ts`. Tab được mount lazy (keepAlive), nên bảng chỉ render khi tab được mở lần đầu.
- `V2StatCard` (`molecules/v2-stat-card/`, L2): KPI một chỉ số, props `label`, `value` (đã format sẵn), `unit`, `icon`, `trend {direction, label}`, `loading`. Không tự format số/tiền, không có text hardcode.
- Tab `list` nhận `useData(query)` (hook của module, được gọi trong tab mount lazy), `initialQuery`, `resetKey`; tab `dashboard` nhận `content`. Props thêm: `defaultTab`, `syncUrl`. Chi tiết hợp đồng, hook URL, i18n theo module, router/guard và bảng parity với erp-invoice: xem skill `v2-foundation`.
- Mẫu hoàn chỉnh dùng dữ liệu giả: `src/v2/modules/finance-invoice/` (story `Use Cases/Tài chính & Hóa đơn/Hóa đơn (V2 module page)`). Không có global searchbox: mọi cột có header filter và sort (lọc qua `filterClientItems`/`sortClientItems`, khai báo ở `INVOICE_FILTER_COLUMNS`). Nút "Đồng bộ" là `toolbar.create` (split button, menu nhóm Tra cứu / Thao tác / Cấu hình).
- Use case mô phỏng erp-invoice: `src/v2/modules/finance-invoice/pages/ErpInvoiceV2ModulePage.stories.tsx` (story `Use Cases/Tài chính & Hóa đơn/Hóa đơn (V2 module page)`).
- Thành phần V2 thêm cho form và dashboard: atom `V2Switch`, `V2Textarea`, `V2Skeleton`, `V2Progress`, `V2NumberInput`, `V2CopyButton`, `V2Sparkline`; molecule `V2Combobox`, `V2DatePicker`/`V2DateRangePicker`, `V2EmptyState`, `V2FileUpload`, `V2SearchInput`, `V2Panel`, `V2ChartFrame`; organism `V2BarChart`/`V2LineChart`/`V2DonutChart`, `V2FilePreviewPanel`.

### 4.6a. Tab gộp `groupWith`, `selectTab` và mục menu `hiddenWhen` (KINDU-6044)

- `V2ModuleTabBase.groupWith`: tab có `groupWith: "<key tab khác>"` vẫn mở được bằng `?tab=<key>` nhưng không có chip riêng; chip của tab kia sáng thay. `V2ModulePage.hook.ts` trả `barTabs` và `barActiveKey` cho thanh chip. Dùng khi hai bảng là hai nguồn của cùng một việc (ví dụ phiếu dịch vụ Garage và OJ).
- `useV2PageTabs().selectTab(key)`: đổi tab từ bên trong nội dung tab (bộ chọn nguồn, nút trên thẻ tổng quan), đi cùng đường với bấm chip nên URL và bộ lọc đã cất được xử lý như nhau.
- `V2ShellNavItemDef.hiddenWhen`: ẩn mục menu khi người dùng CÓ quyền nêu ra, dùng cho mục đã thành tab của trang khác (ví dụ `garage-opex`). Menu bản cũ (`useV2AdaptedNavSections`) phải áp cùng điều kiện.
- `redirectAppPath(fromPage, path)` (`core/config/appStore`): chuyển một URL cũ sang trang mới và đóng tab cũ trên shell.

### 4.7. Chuẩn Hóa Pill Tab và Text Trong Sub-Drawers/Tabs: `V2TabBar variant="sub"` & `V2Text`
- **Master Barrel Import**: Luôn import các thành phần V2 dùng chung trực tiếp từ `@/v2/shared/components`:
  ```tsx
  import { V2TabBar, V2Text, type V2TabItemData } from "@/v2/shared/components";
  ```
- **Pill Sub-Tabs (`variant="sub"`)**:
  - Tái sử dụng `V2TabBar` với `variant="sub"` thay thế toàn bộ PillTabs tự chế trong các Drawer (như `GarageCaseDetailsTab`, `BankTransactionDetailTab`, `ErpInvoiceDetailTabNav`, `ErpInvoicePartnerTabNav`, `ErpInvoiceSettlementTab`, `DashboardTabsContent`).
  - Bo góc chuẩn Midnight theme: vỏ ngoài `rounded-lg` (8px), item và indicator trượt `rounded-md` (6px), padding container `p-1`.
  - Hỗ trợ Dark Mode tự nhiên qua CSS variables `bg-muted` (`bg-slate-100 dark:bg-slate-800`), viền `border-border/60`, indicator `bg-card dark:bg-slate-700` bóng `shadow-sm`.
- **Đồng bộ hóa văn bản phụ trợ với `V2Text`**:
  - Thay vì dùng thẻ HTML thô (`<span>`, `<h4>`, `<div>`), sử dụng `V2Text` kết hợp các biến thể chuẩn (`variant="body-sm"`, `variant="code"`, `variant="section-title"`) và `color="muted"` / `color="inherit"`.
  - Giữ nguyên 100% diện mạo visual parity (kích thước font 12px, font-mono khi đếm số, spacing), đồng thời tự động thích ứng với Dark Theme OS thông qua semantic token `text-muted-fg`.

### 4.8. Chuẩn Hóa Hệ Sinh Thái Thông Báo: `V2Toaster` & Top-Center Positioning
- **Hệ thống Toast Duy nhất**: Toàn bộ ứng dụng (kể cả các màn hình cũ, Axios responses qua `useUIStore.showToast`) đều được bridge trực tiếp sang `useV2ToastStore.getState().showToast(...)` và render bởi `V2Toaster`.
- **Định vị Top-Center (`fixed top-4 left-1/2 -translate-x-1/2 z-[1100]`)**:
  - Tự động căn giữa màn hình theo phương ngang, nằm ngang tầm mắt người dùng.
  - Tuyệt đối không che lấp thanh công cụ bên phải của Drawer Header (nút Chỉnh sửa, Điều hướng, Đóng) cũng như Topbar Breadcrumbs bên trái.
  - Tự động responsive trên thiết bị di động (`max-w-[calc(100vw-32px)]`).
- **Giao diện Dark Theme Chuẩn V2 (Glassmorphism & High Contrast)**:
  - Khung thẻ kính mờ: `backdrop-blur-md shadow-xl rounded-xl border`.
  - Biến thể `success`: Nền xanh ngọc ánh sáng sang trọng (`dark:bg-[#07271a]/95 dark:border-emerald-500/30 dark:text-emerald-100`), icon `CheckCircle2` ngọc sáng `text-emerald-500 dark:text-emerald-400`.
  - Biến thể `destructive`: Nền đỏ cảnh báo dịu mắt (`dark:bg-[#2b0d12]/95 dark:border-rose-500/30 dark:text-rose-100`), icon `XCircle` màu đỏ `text-rose-500 dark:text-rose-400`.
- **Loại bỏ Nút "Quay lại ERP V1"**: Toàn bộ các layout V2 (Mobile Drawer Catalog, Desktop Header, Welcome Page) đã xóa triệt để nút "Quay lại ERP V1", đảm bảo giao diện V2 thuần khiết và thống nhất.

### 4.9. Kỷ Luật Master Barrel Import: `@/v2/shared/components`
- **Quy tắc Duy nhất**: Bất kỳ component V2 nào (Atoms, Molecules, Organisms, Templates) khi được import vào các Pages, Layouts, Features Modules, Adapters hay Test files đều **bắt buộc phải import từ `@/v2/shared/components`**:
  ```tsx
  import {
    V2Button,
    V2Text,
    V2Modal,
    V2StandardDrawer,
    V2StandardTable,
    V2Header,
    V2Sidebar,
    V2BottomNav,
    V2Combobox,
    V2DatePicker,
    V2Toaster,
    type V2Column,
    type V2SidebarNavItem,
  } from "@/v2/shared/components";
  ```
- **Cấm hoàn toàn Deep Imports**: Không được import phân mảnh dạng `@/v2/shared/components/atoms/...`, `@/v2/shared/components/molecules/...`, `@/v2/shared/components/organisms/...`.
- **Đảm bảo Sub-Barrels**: `src/v2/shared/components/organisms/index.ts` và `src/v2/shared/components/molecules/index.ts` phải luôn luôn re-export đầy đủ 100% các component con để phục vụ Master Barrel.

### 4.10. Pure Enums & Preset Layout cho `V2ModulePage`, `V2PageHeader`, `V2TabBar`
- Không dùng chuỗi cứng cho prop `variant`/`headerVariant`/`tabVariant`; mọi biến thể đều đi qua Pure TypeScript Enums export tại `@/v2/shared/components`:
  - `V2PageHeaderVariant`: `FLAT` (`"flat"`, mặc định) | `CARD` (`"card"`, bọc thẻ `bg-card rounded-2xl border shadow-xs p-3 sm:p-6`, trên mobile `< sm` ẩn mô tả `description` bằng `hidden sm:line-clamp-2` để thu gọn chiều cao và vẫn giữ tiêu đề + `actions`, Desktop giữ nguyên `icon`, `description`, `actions`, `tabKeys`).
  - `V2TabBarVariant`: `APP` | `HEADER` | `SUB` | `BUTTON_GROUP` | `PAGE` | `PILL` (`"pill"`, render qua `TabBarPagePillView`: Desktop hiển thị pill active `bg-primary text-primary-fg` + inactive ghost kèm viền `border-b`; Mobile dùng `TabBarPageViewMobile` mở `V2BottomSheet` chọn tab).
  - `V2ModulePageVariant`: `DEFAULT` (`FLAT` + `PAGE`) | `CARD` (`CARD` + `PILL`). Có thể ghi đè từng phần qua `headerVariant={V2PageHeaderVariant.*}` hoặc `tabVariant={V2ModulePageTabVariant.*}`.

### 7.4. Decommission V1 Shell & Bảo Toàn Nhận Diện Thương Hiệu
- Toàn bộ layout V1 cũ (`src/core/components/layout/sidebar/*`, `Topbar.tsx`, `TabBar.tsx`, `UniversalSearchModal.tsx`) đã được loại bỏ hoàn toàn khỏi mã nguồn.
- Hook cập nhật tiêu đề trang động và favicon canvas từ `companyProfile` được bảo toàn và đặt tại `src/core/components/layout/hooks/useFaviconEffect.ts`, được mount trực tiếp vào `V2ShellLayout`.
- Cơ chế phân quyền RBAC trên menu điều hướng được kiểm soát chặt chẽ tại `useV2AdaptedNavSections.ts` và đồng bộ vào `useNavItems.tsx` (Ctrl+K search). Các mục đặc thù như `journal-entry` (`JOURNAL_ENTRIES:READ`), `settings-accounts` (`ACCOUNTING_CONFIGS:READ`), `loans` (`LOANS:READ`) và section `sec-tools` tự động ẩn khi không có quyền.
- Ctrl+K có nhóm **Tab đang mở** trên đầu, rồi nhóm **Menu**. Luồng: `V2ShellLayout` gọi `useV2ShellSearchItems(tabs, activeTabId)` (`core/components/layout/adapters/`), bên trong gọi `useV2OpenTabSearchItems` và `useV2NavItems()`, gộp bằng `mergeOpenTabsFirst` (`v2/shared/components/organisms/v2-universal-search-modal/V2UniversalSearchModal.helper.ts`). Tab được xếp theo ghim, rồi tab đang xem, rồi `lastActiveAt` giảm dần. Mục menu có `id` trùng `pageKey` của tab đang mở bị ẩn. `onSelect` gọi `handleTabSelect(instanceId)` nếu `section === "open-tab"`, ngược lại `navigate(id)`.
- `appStore.navigate` ghi `lastActiveAt` (ms) cho tab đang rời và tab đích; trường này là tuỳ chọn để dữ liệu tab cũ vẫn đọc được. Hàng kết quả và tiêu đề nhóm: `V2UniversalSearchResultRow.tsx`, `V2UniversalSearchGroupHeader.tsx`, dùng chung cho desktop và mobile. Nhãn trạng thái: `v2.universalSearch.badgeActive` / `badgeOpen` / `badgePinned`; tiêu đề nhóm: `v2.universalSearch.groupOpenTabs` / `groupMenu`.

### 7.5. Cài Đặt Giao Diện Toàn Ứng Dụng (`V2UserMenu` → `V2UserSettingsDrawer`) & Footer `V2StatusBarUtilities`
- Phím tắt tab (status bar): `Alt+T` mở/đóng popover **Tab đang mở**, `Alt+Shift+T` bật/tắt thanh tab. Hằng số và nhãn ở `v2/shared/constants/v2TabShortcuts.ts` (`V2_TAB_SHORTCUTS`, `formatV2ShortcutLabel`, `isV2MacPlatform`); khớp phím thuần ở `v2/shared/utils/matchV2TabShortcut.ts` (theo `e.code`, bỏ qua Ctrl/Cmd, phím lặp, ô nhập liệu); hook `v2/shared/hooks/useV2TabShortcuts.ts`. Popover nhận `open`/`onOpenChange` tùy chọn. Gợi ý phím hiển thị ở tooltip nút `N tabs`, nút Ẩn/Hiện thanh tab trong popover và mục Thanh tab của drawer Cài đặt, dùng atom `V2Kbd`.
- Máy tính fx-570ES (`v2/shared/components/organisms/v2-fx570-calculator/`), tối đa 3 máy (`FX570_SLOTS`):
  - Phím tắt: `Alt+C` bật / đưa con trỏ vào máy trên cùng / thu máy đang giữ con trỏ; `Alt+Shift+C` hoặc nút `+` mở thêm máy; `Esc` trong máy thu máy đó và trả con trỏ; `Ctrl+Enter` chèn vào ô đích; `↑`/`↓` gọi lại phép tính. Hằng số `constants/v2Fx570Shortcuts.ts`, khớp phím `utils/matchV2Fx570Shortcut.ts`, hook `hooks/useV2Fx570Shortcuts.ts` gắn ở `app/mini-views/V2MiniViewHost.tsx`. `V2NumberInput` tự xử lý `Alt+C` trước để gắn ô làm đích.
  - Mỗi máy một store: `getFx570Store(slot)` (`stores/useV2FloatingCalculatorStore.ts`, tạo bằng `createFx570CalculatorStore`). Máy 1 giữ khóa `v2_fx570_calculator_v1`, máy 2 và 3 thêm `_2`, `_3`. Panel lấy store qua `useFx570Slot()` (`context/Fx570SlotContext.tsx`). Mở, thu, khôi phục đi qua `utils/fx570Launcher.ts`, không gọi thẳng Mini View store.
  - Một ô số chỉ gắn một máy (`linkFx570Target`). `V2Modal` dựng lại nội dung khi máy tính mở hoặc thu, nên `v2-number-input/useFx570FieldTarget.ts` chuyển liên kết và con trỏ sang ô mới cùng vị trí. State cục bộ khác trong thân modal vẫn mất ở lần dựng lại này: giữ state ở component bọc ngoài `V2Modal`.
  - Cao mặc định 640px, trần 720px riêng cho `calculator` (`getMiniViewMaxHeight`); bàn phím co giãn, thiếu chỗ thì panel cuộn.
  - Phép tính: `a + 10%` và `a - 10%` tính theo `a`; `-3^2 = -9`. Ô Ctrl+K (`V2UniversalSearchCalculator.util.ts`) có parser riêng, đổi quy tắc thì sửa cả hai.
- `V2UserMenu` (`V2UserMenu.desktop.tsx` & `V2UserMenu.mobile.tsx`) cung cấp mục **Cài đặt** (`data-testid="v2-user-menu-settings-trigger"`), kích hoạt prop `onOpenSettings` được `V2ShellLayout` gắn với `<V2UserSettingsDrawer />` (2-column drawer với 4 `DrawerSection` bên trái: Cỡ chữ dùng `V2Slider`, Màu sắc giao diện Light/Dark, Múi giờ hiển thị `system` hoặc IANA timezone, và Trạng thái tải; bên phải là `SettingsLivePreviewPanel`).
- Store toàn cục `useV2UiSettingsStore` (`src/v2/shared/stores/useV2UiSettingsStore.ts`, persist `v2_ui_settings`) đồng bộ 2 chiều với `/api/v2/user-preferences` qua `v2ServerPreferences.ts` và `authStore.applyUserPreferences`.
- `v2FontScaleHelper.ts` đặt CSS variable `--app-font-scale` (`xs` 11px .. `6xl` 20px) và `data-v2-font-size` trên `documentElement`; `FontSizeSettingsSection` dùng atom `V2Slider` (`src/v2/shared/components/atoms/v2-slider/`, hỗ trợ kéo/vuốt `touch-none`, phím mũi tên, nút `+/-` và mốc chạm nhanh $\ge 44\text{px}$ trên mobile).
- `v2TimezoneHelper.ts` (`src/v2/shared/utils/v2TimezoneHelper.ts`) cung cấp `resolveEffectiveTimezone`, `getV2TimezoneOptions`, `getDateTimePartsInTimezone`, `getZonedWallClockDate`, và `formatV2FooterDateTime(date, locale, timezone)` cho `V2StatusBarUtilities` (đặt cụm ngày tháng năm + `HH:mm:ss` + `GMT+offset` ngoài cùng bên phải), đồng thời nối múi giờ cho `v2TableDate.ts` (timestamp), `V2DatePicker` presets và `V2DateTimePicker`.
- `loadingVariant` (7 biến thể `V2LoadingVariant`) áp dụng thống nhất cho `AppPageFallback` (`src/App.tsx`), `V2PageFallback`, và `DrawerStateGuard`; `topProgressBarEnabled` điều khiển hiển thị `TopProgressBar`.
- `V2PageIcon` dùng kích thước `h-10 w-10 sm:h-11 sm:w-11 [&>svg]:!h-5 [&>svg]:!w-5 sm:[&>svg]:!h-6 sm:[&>svg]:!w-6` (44×44px trên desktop, SVG 24×24px / 1.5rem); `PageHeader` (V1/`V2PageLayout`) không ghi đè size hay âm margin để đồng bộ kích thước và căn lề.
- Toàn bộ lề ngang của trang/tab (`V2PageLayout` `px-2 sm:px-5 pt-2`, `V2ModulePage` `px-2 sm:px-5`, `TabBarAppView` `px-3 sm:px-4`) giữ nguyên cho các theme Sidebar; riêng theme `*-modern` giữ `V2TopNavBar` `px-4 sm:px-6` (logo `-ml-2 px-2`) thẳng cột với `V2StatusBar` và dịch `.theme-modern .app-content` (`translateX(-4px)`) + `.theme-modern .v2-page-header-main` (`translateX(-6px)`) ở `@media (min-width: 640px)`. Đồng thời `.app-content` dùng `padding-bottom: 0 !important;` và `V2ShellLayout` bỏ `pb-1.5` để desktop sát đáy `0px` còn Mobile giữ nguyên `pb-16` (`64px`) phía trên `V2BottomNav`.
- `V2StatusBarUtilities` (kết hợp `V2StatusBarThemeLangControls`) bọc các nút `N tabs`, Theme và Ngôn ngữ trong `AppTooltip` (`triggerOnFocus={false}`):
  - Click `N tabs` mở `V2StatusBarTabsPopover` (`V2Popover`, `w-[340px] max-w-[calc(100vw-24px)]`, `hideCloseButton`, `side="top"`, `align="end"`) liệt kê `tabs`, chuyển tab, ghim/bỏ ghim (`onTabPinToggle`), mở liên kết mới (`onTabOpenExternal`), đóng tab (`onTabClose`) và nút **Toggle Tab Bar** (`showTabBar`).
  - Click nút Theme hoặc Ngôn ngữ mở `V2Popover` (`side="top"`, `align="end"`, `glass`, `hideCloseButton`) chứa `V2UserMenuDesktopSubPanel` (`standalone`, `subMenu="appearance"` / `"language"`), đồng bộ cả `useAppStore.setLocale` lẫn `useV2LocaleStore.setLocale`.
  - Khi tắt Tab Bar ở Sidebar themes, `V2RightPanel` giữ `V2QuickSearch` trong `statusActions` và đưa `topbarActions` (Bell) sang `endActions` (render ở `status-bar-bell-actions` ngoài cùng bên phải sau `V2StatusBarClock`, kèm thu gọn `.v2-notif-dot` để không che chuông).
- Trong các theme `*-modern` (`V2TopNavBar.tsx`, cao `44px`), `notificationNode` (nút chuông thông báo) được đặt bên phải cụm user avatar & name (`resolvedUserMenuNode`).

---

- **Tuân thủ Kiểm tra (2026-12)**: Mọi thay đổi ở Layout V2 đã bổ sung cặp theme `modern-light` / `modern-dark` (`src/styles/themes/modern.css`, `v2-theme.css`) kèm chế độ Top-Nav hợp nhất 1 khối liền mạch trên Desktop (`p-0 gap-0`, `V2TopNavBarVariant.SEAMLESS`, `V2RightPanelVariant.SEAMLESS`, `V2TopNavMegaMenu` phẳng gọn `min-h-[34px] gap-y-0.5`, `V2NavItem` + `formatV2TopNavLabel` tại `src/v2/shared/types/v2-nav.type.ts`), `V2PopoverSide` / `V2PopoverAlign` dùng chung tại `src/v2/shared/types/v2-popover.type.ts` cho `V2UserMenu` / `Popover` / `V2Dropdown` / `V2Tooltip`, `V2ThemeGroup` chia nhóm `Light` / `Dark` kiểu VS Code (`Midnight` ở cuối), chuyển `V2TabBar` (`V2TabBarVariant.APP`) xuống đáy (`tabBarPosition={V2TabBarPosition.BOTTOM}`) ngay trên `V2StatusBar`, ẩn `V2BranchBadge` góc phải `V2TopNavBar`, dùng `V2TopNavMegaMenuVariant` (`AUTO` / `COMPACT` 2 cột / `WIDE` 3 cột) cỡ chữ `14px` và tối ưu Mobile-First (`>= 44px` touch target, safe-area insets).

## 8. Quy Chuẩn Kiểm Thử & Quality Gate

Mỗi khi chỉnh sửa hoặc thêm component vào Layout V2, bắt buộc chạy chuỗi kiểm tra Zero-Miss:

```bash
# 1. Quét vi phạm No Blue Mandate (Phải trả về 0 kết quả)
grep -rn "blue-" src/v2/

# 2. Quét vi phạm giới hạn kích thước file > 180 LoC (Phải không có file nào)
find src/v2 -type f \( -name "*.tsx" -o -name "*.ts" \) -exec wc -l {} + | awk '$1 > 180 {print}'

# 3. Kiểm tra tính toàn vẹn kiểu dữ liệu TypeScript (Phải Exit Code 0)
cd erp/erp-web && bun run type:check

# 4. Chạy toàn bộ Unit Tests Co-located (Phải 100% PASS)
cd erp/erp-web && bun run test src/v2/

# 5. Kiểm tra build Storybook tĩnh (Phải Exit Code 0)
cd erp/erp-web && bun run build-storybook

# 6. Kiểm tra đóng gói Production Build của Vite
cd erp/erp-web && bun run build
```
