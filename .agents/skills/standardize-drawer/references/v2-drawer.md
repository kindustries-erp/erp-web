# 📋 Module Tri Thức: Chuẩn Hóa Drawer V2 (`V2StandardDrawer`) - Frontend (`erp-web`)

## 1. Tổng Quan Kiến Trúc & Trách Nhiệm Hệ Thống

`V2StandardDrawer` là component Drawer/Ngăn kéo chuẩn mực thế hệ mới của hệ thống **ERP Web V2**, lấy **ERP Invoice Drawer V1** (`StandardDrawer` + `slide-panel` trong `src/styles/panels.css`) làm chuẩn vàng (100% visual & feature parity), đồng thời tái cấu trúc sạch sẽ theo chuẩn **Atomic Design 5 Tầng**:

1. **Atomic Design 5 Tầng Phân Minh**:
   - **L1 (Atoms & UI Primitives)**:
     - `src/v2/shared/ui/sheet/`: Radix Dialog nâng cấp với keyframes `slide-in-from-right`, `slide-out-to-right`, `slide-in-from-bottom`, `slide-out-to-bottom` sử dụng đường cong gia tốc `cubic-bezier(0.16, 1, 0.3, 1)`. Biến thể `floating` (Desktop) và `fullscreen` (Esc/Maximize). `SheetOverlay` lấy màu từ `--overlay-bg`, không blur (xem mục Glass surface và theme tokens).
     - `src/v2/shared/components/atoms/v2-button/`: 100% buttons trong Drawer đều sử dụng `V2Button` (nút đóng, maximize, toggle right panel, chevron collapse, copy row, trigger action popover, actions footer).
     - `src/v2/shared/components/atoms/v2-text/`: 100% text/nhãn/title trong Drawer đều sử dụng `V2Text` (`drawer-title`, `drawer-subtitle`, `section-title`, `body-sm`).
   - **L2 (Molecules)**:
     - `<V2TabBar>` (`src/v2/shared/components/molecules/v2-tab-bar/`): Thành phần TabBar thống nhất toàn diện hỗ trợ 4 biến thể (`variant`):
       - `variant="header"`: Dải tabs điều hướng trên đỉnh đặt sticky ngay dưới Header và nằm ngoài scroll container, active tab nền đen `bg-slate-900 text-white dark:bg-primary dark:text-primary-foreground`, icon, badge tròn, hỗ trợ `extra`.
       - `variant="sub"`: Dải tab phụ dạng viên thuốc bo tròn toàn phần (`rounded-full bg-slate-100/90 dark:bg-zinc-800/80 border border-slate-200/70 p-[3px] h-8 gap-1 shadow-... overflow-x-auto overflow-y-hidden`), tích hợp **Sliding Pill Indicator** trượt mượt mà (`180ms ease-out`), triệt tiêu hoàn toàn lỗi cuộn dọc Linux `▲▼`. Các tab items sử dụng `V2Button` (`variant="pill-tab"`, `size="pill-sm"`, `h-6 px-3 text-xs rounded-full`), tạo khoảng hở (space) 3px–4px thông thoáng quanh viên thuốc active so với viền container (floating island y hệt V1), nhãn dùng `V2Text` (`variant="tab-pill"` `tracking-tight`), ẩn icon khi inactive (chỉ bung `w-3.5` khi tab active hoặc có `alwaysShowIcon: true` kèm transition mượt), badge đếm chuẩn hóa (`min-w-[16px] h-4 px-1.5 ml-1 rounded-full text-[10px] font-mono`). Hỗ trợ `leftTabs` và `rightTabs`.
       - `variant="button-group"`: Dải tab chuyển đổi chế độ xem bên phải (`leftTabExtra`), tab active nền đen phẳng `bg-slate-900 text-white font-semibold shadow-xs`, tab inactive thẻ trắng có viền `bg-white dark:bg-zinc-900 text-slate-700 border border-slate-200/80`, hỗ trợ icon, badge và chấm tròn trạng thái `dot` (emerald/amber/rose).
       - `variant="app"`: Dải tab đa nhiệm cấp ứng dụng với gạch chân `border-b-2 border-primary` và nút đóng `X`.
     - `<DrawerSection>`: Phân vùng nội dung kính mờ `backdrop-blur-[12px]`, cơ chế **Collapsible Arrow-Only** (click đúng icon mũi tên `V2Button` `ChevronDown`), `fitViewportHeight`, hỗ trợ `hideHeader`/`hideTitle`, dùng `V2Text variant="section-title"`.
     - `<DrawerField>`: Trường nhập liệu kèm nhãn (`V2Text variant="label"`), dấu `*` đỏ khi bắt buộc, helper text và thông báo lỗi.
     - `<DrawerRow>`: Cặp key-value tinh tế cho chế độ xem (View Mode), tích hợp nút copy nhanh giá trị (`V2Button variant="ghost"`).
     - `<DrawerHeader>`: Thanh tiêu đề kính mờ tích hợp `isScrolledTop` shadow, `V2Text variant="drawer-title"`, `V2Button variant="drawer-edit"`, **thanh divider dọc phân cách nút Chỉnh sửa với cụm controls**, Toàn màn hình (`Maximize2`/`Minimize2`), Thu gọn/Mở rộng Cột phải (`ChevronRight`/`ChevronLeft`), và nút Đóng `X`.
     - `<DrawerFooter>`: Chân trang cố định (sticky) với `isScrolledBottom` shadow, hỗ trợ `safe-area-inset-bottom`, tự động wrap nút trên mobile, dùng `V2Button` cho tất cả actions, và **tích hợp `V2Dropdown` mở menu nhóm tác vụ `[ Thao tác ⌄ ]` ở góc trái**.
     - `<V2Dropdown>` (`src/v2/shared/components/molecules/v2-dropdown/`): Molecule menu dropdown độc lập 2 tầng, **Desktop chạy trên nền tảng `AppPopover` (`V2Popover`)** giúp triệt tiêu hoàn toàn lỗi xung đột focus-trap / pointer-event bên trong Sheet/Dialog; Mobile mở dạng Bottom Sheet có grab handle.
     - `<DrawerAuditTimeline>`: Lịch sử thao tác dạng trục dọc (`spine`) liên tục, node tròn (`w-6 h-6`), không lồng viền card nặng nề, dùng `V2Text`.
     - `<DrawerRelatedDeck>`: Horizon Divider Bar (`border-t border-border/60`) và Connected Context Deck ở đáy Main Body (dùng `V2Button`, `V2Text`, thẻ kính mờ `backdrop-blur-md`, collapsible).
   - **L3 (Organisms)**: `src/v2/shared/components/organisms/v2-standard-drawer/`:
     - `V2StandardDrawer.tsx`: Switcher nền tảng (< 20 LoC) dùng `useViewport()`.
     - `desktop/V2StandardDrawer.desktop.tsx`: Floating Sheet Card (< 145 LoC) tích hợp `state-guard/DrawerStateGuard.tsx`, `desktop-columns/DrawerDesktopColumns.tsx`, `confirm-modal/DrawerConfirmCloseModal.tsx` và `DrawerRelatedDeck`.
     - `desktop-columns/DrawerDesktopColumns.tsx`: Bố cục 2 cột Desktop (< 80 LoC), điều khiển hiệu ứng **Smooth CSS Transition Expand/Collapse** cho cột phải (`transition-all duration-300 ease-in-out`, co giãn `gap-0` <-> `gap-4 lg:gap-6`, `w-0 opacity-0` <-> `w-72 xl:w-80 opacity-100`, inner wrapper `min-w-[280px]` chống vỡ layout) và hiệu ứng **Tab Content Fade Transition** (`animate-in fade-in-50 duration-200`).
     - `mobile-panels/DrawerMobilePanels.tsx`: Bố cục cột và tabs trên Mobile (< 75 LoC) tích hợp sub tabs, main content, stacked right panel và related deck.
     - `mobile/V2StandardDrawer.mobile.tsx`: Fullscreen Bottom Sheet (< 145 LoC, Grab Handle, Slide-up, Vertical Card Cascading Stack).
     - `state-guard/DrawerStateGuard.tsx`: Trình bao bọc trạng thái Loading spinner và Error banner tập trung (< 50 LoC) dùng chung cho cả Desktop và Mobile.
     - `confirm-modal/DrawerConfirmCloseModal.tsx`: Modal xác nhận đóng Drawer khi form bẩn / dirty state (< 40 LoC). Luôn render với `className="z-[700]"` và `overlayClassName="z-[699]"` để nằm trên mọi Drawer V2 đang xếp chồng (zIndex tầng ≤ 600 cộng bước 10). Không dùng `z-50` mặc định của `Dialog`, vì drawer ở tầng trên sẽ che hộp xác nhận và bấm "Đóng không lưu" không có tác dụng. Nếu thêm lớp z cao hơn 700 thì phải nâng hằng này.
     - `hooks/V2StandardDrawer.hook.ts`: Hook quản lý state tabs, fullscreen, right panel collapse, scroll detection, confirm close, multi-drawer stack coordination và phím tắt `Esc` 2 tầng (< 178 LoC).
     - `utils/v2DrawerStack.ts`: Module Stack Manager & hook `useV2DrawerStack` độc lập React tree, điều phối `depth`, `zIndex`, `isTopmost`, `isUnderlying`, `desktopShiftPx` (-20px) và `mobileTopOffsetPx` (+16px).
     - `utils/v2TabControl.ts`: Hook đồng bộ tab controlled/uncontrolled (< 25 LoC).
     - `mocks/V2StandardDrawer.mock.tsx` (thư mục `mocks/`, không import từ production): Mock data & components chuẩn vàng phục vụ Storybook và mô phỏng hóa đơn/chứng từ.
     - `V2StandardDrawer.stories.tsx`: Storybook stories minh họa trực quan (Single Column, Hóa đơn GSM, Tab switching & Right panel collapse animation).
     - `V2StandardDrawer.test.tsx`: 15 test cases Vitest co-located phủ 100% desktop/mobile/fullscreen/confirm-modal/tabs/multi-drawer stacking/Esc priority.
2. **Platform Split (Desktop vs Mobile)**:
   - **Desktop ($\ge 1024px$)**: Floating Card với 4 góc bo cong (`rounded-2xl`), viền 4 cạnh (`border border-border/80`), trượt êm từ phải sang trái. Khi bật fullscreen chuyển sang `inset-0 w-screen h-dvh rounded-none border-0`.
   - **Mobile & Tablet ($< 1024px$)**: Fullscreen Bottom Sheet chiếm `100vw` và `100dvh`, trượt từ dưới lên, có Grab Handle, bù padding an toàn (`env(safe-area-inset-top)` / `env(safe-area-inset-bottom)`), cột phải xếp dọc tự nhiên dưới cột trái.
3. **No Blue Mandate & 100% i18n**:
   - Tuyệt đối không dùng class `blue-*`. Toàn bộ màu sắc dùng neutral tokens, brand `primary`, semantic `emerald-*` (thành công), `amber-*` (tiến trình/cảnh báo) và `destructive` (lỗi/hủy).
   - Đa ngôn ngữ 100% qua từ điển `v2.drawer.*` trong `src/v2/shared/locales/` (`vi.ts`, `en.ts`).
4. **Kiểm Soát Kích Thước File (cảnh báo 180 / chặn 250 LoC)**:
   - Mục tiêu: file thành phần giữ dưới 180 LoC, không file nào vượt 250 LoC.

---

## 2. Quy Chuẩn Kích Thước Responsive theo `vw` (Desktop $\ge 1024px$)

| Size Preset | Responsive Width theo `vw` | Min Width | Max Width | Mục đích sử dụng thực tế |
| :--- | :--- | :--- | :--- | :--- |
| **`sm`** | `lg:w-[42vw] xl:w-[38vw] 2xl:w-[32vw]` | `420px` | `660px` | Form đơn giản 1 cột: Profile, Đổi mật khẩu, Gán nhãn tags |
| **`md`** | `lg:w-[60vw] xl:w-[54vw] 2xl:w-[48vw]` | `620px` | `980px` | Form 1 cột trung bình: Master data, Cấu hình danh mục kho |
| **`lg`** | `lg:w-[78vw] xl:w-[74vw] 2xl:w-[68vw]` | `840px` | `1380px` | Form 2 cột vừa phải: Đối tác, Khách hàng Garage |
| **`xl`** | `lg:w-[93vw] xl:w-[90vw] 2xl:w-[88vw]` | `1020px` | `1780px` | Chứng từ đa góc nhìn (~90vw): Hóa đơn ERP, Phiếu kho, PO, SO, Lệnh SX |
| **`full`** | `lg:w-[calc(100vw-36px)]` | `1020px` | `calc(100vw-36px)` | Toàn màn hình (không che Sidebar): Traceability Graph, Báo cáo lớn |

---

## 2.0. Bố cục phiếu chứng từ: thông tin hai hàng đầu, cột phải là khối phụ

Áp dụng cho phiếu kho và mua hàng (KINDU-6302), dùng lại khi làm phiếu chứng từ mới. Mọi phiếu mở từ bên phải, không có kiểu giữa màn hình.

1. **Cột trái, từ trên xuống:** thông tin chung, dòng hàng, rồi khối cần bề ngang (tệp đính kèm, lịch sử nhập). Không đặt thông tin chung ở cột phải, vì phiếu ít dòng sẽ trống cột trái.
2. **Khi xem:** thông tin chung dùng `V2DrawerInfoGrid` (nhận `DrawerRowConfig[]`): nhãn trên giá trị, bốn ô một hàng, màn hẹp hai ô. Giữ trong hai hàng, trừ khi ghi chú dài. Ô rộng gấp đôi đặt `className: "col-span-2"`.
3. **Khi sửa:** `V2DrawerFieldGrid columns={4}`, thứ tự ô giống lúc xem.
4. **Cột phải:** tổng quan, thanh toán, hóa đơn, nhật ký. Chỉ truyền `rightPanel` khi có nội dung; component có thể trả `null` thì phải kiểm trước ở drawer, nếu không sẽ còn một cột trống.
5. **Khung:** có cột phải thì `2-columns` + `xl`; không có thì `1-column` + `lg`.
6. **Không lộ mã nội bộ:** chưa có số chứng từ thì hiện `—`, không hiện UUID. Ngày qua `formatIsoDateForDisplay`.
7. **Khối đặt ở cột phải** rộng khoảng 320px: nút nằm trong thân khối, không nhồi vào `titleExtra`; tên dài cho xuống dòng.

---

## 2.1. Quy Chuẩn Xếp Tầng Multi-Drawer (Cascading Stack)

1. **Desktop ($\ge 1024px$)**:
   - Khoảng cách từ mép màn hình phải đến Drawer đầu tiên là `20px` (`md:right-5`).
   - Mỗi Drawer mở sau (`depth = 1, 2...`) tự động lùi sang trái đúng bằng khoảng cách này:
     `transform: translateX(-20px * depth)`.
   - Kết quả thị giác: Mép phải lộ ra đúng dải 20px của Drawer cha bên dưới, đồng nhất tuyệt đối với khoảng cách 20px từ mép màn hình đến Drawer đầu tiên.
   - `zIndex = 50 + depth * 10`, `overlayZIndex = zIndex - 1` đảm bảo Drawer con luôn nổi trên Drawer cha.

2. **Mobile Screen ($< 1024px$)**:
   - Áp dụng cơ chế **Vertical Card Cascading (Xếp tầng dọc từ dưới lên tương tự iOS Modal / Vaul)**:
   - Drawer cha bên dưới khi có Drawer con mở đè lên sẽ tự động thu nhỏ nhẹ và mờ dịu: `scale-[0.97] opacity-85 origin-bottom transition-all duration-300 ease-out`.
   - Drawer con mở từ dưới lên, mép trên hạ xuống `16px * depth`:
     `top: calc(env(safe-area-inset-top, 0px) + 16px * depth)`
     `height: calc(100dvh - env(safe-area-inset-top, 0px) - 16px * depth)`
     `rounded-t-2xl shadow-[0_-12px_32px_rgba(15,23,42,0.28)]`.
   - Đỉnh và Grab Handle của Drawer cha ló ra 16px ở trên cùng màn hình, giúp người dùng nhận biết trực quan mình đang ở cấp con.

3. **Esc Key & Click Outside Priority Guard**:
   - Chỉ duy nhất Drawer đang hiển thị ở trên cùng (`isTopmost === true`) mới lắng nghe sự kiện phím `Escape` và click outside overlay.
   - Bấm `Escape` lần 1 chỉ đóng Drawer con trên cùng, phục hồi Drawer cha nguyên vẹn.
   - Có hộp thoại, popover, combobox hoặc menu mở phía trên thì Esc thuộc về lớp đó; drawer bỏ qua nhờ `isEscapeClaimed` (`shared/utils/escapeLayer.ts`). Test: `desktop/V2StandardDrawer.escape-layer.test.tsx`, E2E `e2e:v2-esc-layers`.

---

## 3. Public API Contract (`V2StandardDrawerProps`)

```typescript
import type {
  V2TabItemData,
  DrawerAction,
  DrawerRelatedTabItem,
  V2DropdownGroup,
  V2DropdownEntry,
  V2DrawerSize,
  V2DrawerMode,
  V2DrawerLayout,
} from "@/v2/shared/components/organisms/v2-standard-drawer";

export interface V2StandardDrawerProps {
  open: boolean;
  mode?: V2DrawerMode; // "view" | "edit" (default: "view")
  onClose: () => void;
  onToggleEdit?: () => void; // Hiển thị nút Chỉnh sửa góc trên bên phải khi ở mode view
  onCancelEdit?: () => void; // Hiển thị nút Về chế độ xem góc trên bên phải khi ở mode edit (bản ghi có sẵn)
  confirmOnCancelEdit?: boolean; // Bật modal xác nhận của V2StandardDrawer trước khi gọi onCancelEdit

  title: string | React.ReactNode;
  titleExtra?: React.ReactNode; // Status badge kế bên tiêu đề
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;

  layout?: V2DrawerLayout; // "1-column" | "2-columns"
  size?: V2DrawerSize;      // "sm" | "md" | "lg" | "xl" | "full"

  // Điều khiển Toàn màn hình (Fullscreen)
  enableFullscreen?: boolean; // Mặc định true cho layout 2-columns
  isFullscreen?: boolean;
  onFullscreenChange?: (isFullscreen: boolean) => void;

  // Điều khiển Minimize, Pin & Resize
  enableMinimize?: boolean; // Mặc định true — thu nhỏ vào V2DrawerFloatingDock góc dưới phải
  isMinimized?: boolean;
  onMinimizeChange?: (minimized: boolean) => void;
  enablePin?: boolean; // Mặc định true trên desktop — ghim không khóa nền & giữ khi chuyển trang
  isPinned?: boolean;
  onPinChange?: (pinned: boolean) => void;
  enableResize?: boolean; // Mặc định true trên desktop — kéo mép trái đổi chiều rộng (double-click reset)
  widthPx?: number | null;
  onWidthChange?: (widthPx: number | null) => void;

  // Điều khiển Thu gọn / Mở rộng Cột phải
  collapsibleRightPanel?: boolean; // Mặc định true cho layout 2-columns
  isRightPanelCollapsed?: boolean;
  onRightPanelCollapseChange?: (collapsed: boolean) => void;
  stickyRightPanel?: boolean;

  // 1. Header Tabs (Toàn cục qua V2TabBar variant="header")
  // V2TabItemData.rightPanel có thể override panel riêng cho tab đang active.
  tabs?: V2TabItemData[];
  activeTabKey?: string;
  defaultTabKey?: string;
  onTabChange?: (tabKey: string) => void;
  tabBarExtra?: React.ReactNode;

  // 2. Left Sub-Tabs (Optional qua V2TabBar variant="underline" mặc định, tùy chỉnh bằng subTabVariant)
  leftTabs?: V2TabItemData[];
  activeLeftTabKey?: string;
  defaultLeftTabKey?: string;
  onLeftTabChange?: (subTabKey: string) => void;
  leftTabExtra?: React.ReactNode;

  // 3. Right Sub-Tabs (Optional qua V2TabBar variant="underline" mặc định, tùy chỉnh bằng subTabVariant)
  rightTabs?: V2TabItemData[];
  activeRightTabKey?: string;
  defaultRightTabKey?: string;
  onRightTabChange?: (subTabKey: string) => void;
  rightTabExtra?: React.ReactNode;
  subTabVariant?: V2TabBarVariant;

  // Content Panels
  leftPanel?: React.ReactNode;
  // Fallback khi tab không khai báo rightPanel; rightTabs.content được ưu tiên.
  rightPanel?: React.ReactNode;
  children?: V2DrawerChildren; // Hỗ trợ cả ReactNode và Render Props (context) => ReactNode

  // Horizon Divider & Related Deck
  relatedTabs?: DrawerRelatedTabItem[];
  defaultRelatedTabKey?: string;
  defaultRelatedCollapsed?: boolean;
  bottomPanel?: React.ReactNode;
  bottomPanelTitle?: React.ReactNode;
  onRelatedTabChange?: (tabKey: string) => void;
  deckCardClassName?: string;

  // Thao tác nút bấm & Chân trang
  actions?: DrawerAction[];
  actionGroups?: V2DropdownGroup[]; // Nhóm thao tác mở popover dropdown [ Thao tác ⌄ ]
  actionDropdownItems?: V2DropdownEntry[];
  actionDropdownTriggerLabel?: string; // Mặc định "Thao tác"
  footerLeft?: React.ReactNode;

  // Multi-Drawer Stacking Controls
  id?: string; // Định danh drawer trong stack, tự sinh ngẫu nhiên nếu không truyền
  stackOffsetPx?: number; // Bước dịch lùi Desktop (mặc định 20px) hoặc hạ đỉnh Mobile (mặc định 16px)
  disableStackOffset?: boolean; // Tắt hiệu ứng dịch lùi/hạ đỉnh nếu muốn đè phẳng hoàn toàn

  // Cảnh báo & Trạng thái
  loading?: boolean;
  error?: string | null;
  confirmOnClose?: boolean; // Hiển thị confirm modal khi đóng nếu mode === "edit"
}
```

---

## 4. Mẫu Sử Dụng Chuẩn (Code Examples)

### Ví dụ 1: Form Đơn Giản 1 Cột (`layout="1-column"`, `size="sm"`)

```tsx
import { V2StandardDrawer } from "@/v2/shared/components/organisms/v2-standard-drawer";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { DrawerField } from "@/v2/shared/components/molecules/v2-drawer-field";

export function UserProfileDrawer({ open, onClose }) {
  return (
    <V2StandardDrawer
      open={open}
      onClose={onClose}
      layout="1-column"
      size="sm"
      title="Hồ Sơ Cá Nhân"
      subtitle="Cập nhật thông tin tài khoản"
      actions={[
        { label: "Đóng", onClick: onClose, variant: "secondary" },
        { label: "Lưu thay đổi", onClick: handleSave, primary: true },
      ]}
    >
      <DrawerSection title="Thông Tin Cơ Bản">
        <DrawerField label="Họ và Tên" required>
          <input className="w-full px-3 py-1.5 rounded-lg border border-border bg-surface text-xs" />
        </DrawerField>
      </DrawerSection>
    </V2StandardDrawer>
  );
}
```

### Ví dụ 2: Chứng Từ Hóa Đơn 2 Cột với V2TabBar 2 Tầng (Golden Simulation)

```tsx
import { V2StandardDrawer } from "@/v2/shared/components/organisms/v2-standard-drawer";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { DrawerRow } from "@/v2/shared/components/molecules/v2-drawer-field";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { Badge } from "@/v2/shared/ui/badge";
import { FileText, CreditCard, Link2, BookOpen, History, Paperclip } from "lucide-react";

export function ErpInvoiceDetailDrawer({ open, onClose, invoice }) {
  return (
    <V2StandardDrawer
      open={open}
      onClose={onClose}
      layout="2-columns"
      size="full"
      title={`Thông tin nội bộ: ${invoice.number}`}
      titleExtra={<Badge variant="outline">Mới</Badge>}
      subtitle={`Người mua: ${invoice.buyerName} • Kỳ ngày: ${invoice.date}`}
      tabs={[
        { key: "details", label: "Chi tiết", icon: <FileText className="w-3.5 h-3.5" /> },
        { key: "financials", label: "Tài chính", icon: <CreditCard className="w-3.5 h-3.5" /> },
        { key: "linked_docs", label: "Chứng từ liên kết", icon: <Link2 className="w-3.5 h-3.5" /> },
        { key: "accounting", label: "Hạch toán kế toán", icon: <BookOpen className="w-3.5 h-3.5" /> },
        { key: "history", label: "Lịch sử & Kiểm duyệt", icon: <History className="w-3.5 h-3.5" />, badgeCount: 1 },
      ]}
      leftTabs={[
        { key: "detail", label: "Chi tiết" },
        { key: "target", label: "Chi tiết theo đối tượng", badgeCount: 20 },
        { key: "items", label: "Chi tiết HHDV" },
        { key: "analysis", label: "Biến động & Phân tích" },
      ]}
      leftTabExtra={
        <div className="flex items-center gap-2">
          <V2Button variant="outline" size="xs">
            <FileText className="w-3.5 h-3.5" /> Xem trước HĐ thuần
          </V2Button>
          <V2Button variant="outline" size="xs">
            <Paperclip className="w-3.5 h-3.5" /> Tài liệu & PDF
          </V2Button>
        </div>
      }
      leftPanel={<DrawerSection title="DANH SÁCH CHI TIẾT HÀNG HÓA & DỊCH VỤ">...</DrawerSection>}
      rightPanel={<DrawerSection title="THÔNG TIN CHUNG">...</DrawerSection>}
    />
  );
}
```

---

## 5. Danh Mục Kiểm Tra Chất Lượng (Quality Gate Checklist)

- [x] Lấy ERP Invoice V1 (`StandardDrawer` + `slide-panel`) làm chuẩn vàng (100% feature & visual parity).
- [x] Đổi tên triệt để `V2StandardFormDrawer` thành `V2StandardDrawer`.
- [x] 100% components trong Drawer sử dụng `V2Button`, `V2Text`, và `V2TabBar`.
- [x] Hợp nhất thanh TabBar: `V2TabBar` tại `src/v2/shared/components/molecules/v2-tab-bar/` hỗ trợ 4 variants: `header`, `sub`, `button-group`, `app` và prop `extra`.
- [x] Sliding Pill Indicator: Hook `useSlidingTabIndicator` cung cấp animation lướt trượt êm ái cho cả Header tabs và Sub tabs.
- [x] Platform Split cho TabBarPillView: Tách `TabBarPillView.desktop.tsx` và `TabBarPillView.mobile.tsx` với router mỏng `TabBarPillView.tsx` (< 20 LoC) dùng `useViewport()`.
- [x] Hệ Thống Global Scrollbar V2 Độc Lập: `src/v2/shared/styles/v2-scrollbar.css` mỏng 5px, rãnh trong suốt, bo tròn con nhộng, triệt tiêu 100% nút mũi tên thô nhọn `◀ ▶` cho toàn bộ V2 (Storybook & V2 App), giữ nguyên bản 100% cho V1.
- [x] Floating Card: 4 góc bo cong `rounded-2xl`, viền 4 cạnh `border border-border/80`, cách mép màn hình `top-2.5 right-4 bottom-4 md:right-5 md:bottom-4.5`.
- [x] Slide animation êm mượt: Sử dụng `cubic-bezier(0.16, 1, 0.3, 1)` với Tailwind keyframes `slide-in-from-right` và `slide-in-from-bottom`.
- [x] 2 Khối Card Kính Độc Lập: Cột trái và cột phải nằm trên canvas với `gap-4 lg:gap-6`, không dùng đường kẻ dọc `border-l` cứng nhắc.
- [x] Khống chế kích thước file: 100% file thành phần đều `< 178 LoC` (tuân thủ /erp-ui-structure < 180 LoC).
- [x] Tuân thủ No Blue Mandate: Không dùng class màu `blue-*`.
- [x] Phím tắt `Esc` 2 tầng: Esc lần 1 thu nhỏ toàn màn hình, Esc lần 2 đóng drawer (hỏi confirm nếu đang edit).
- [x] Multi-Drawer Stacking Store: `utils/v2DrawerStack.ts` quản lý active stack cross-tree qua `useSyncExternalStore`, tự động cấp phát `zIndex = 50 + depth * 10`, `depth`, `isTopmost`, `isUnderlying`.
- [x] Desktop Cascading Shift: Drawer con lùi sang trái `translateX(-20px * depth)` tạo hiệu ứng xếp lớp thẻ bài 3D, mép phải lộ dải thẻ 20px hòa hợp với `md:right-5`.
- [x] Mobile Vertical Stack: Drawer con hạ đỉnh `16px * depth` kết hợp hiệu ứng `scale-[0.97]` và dim overlay làm mờ cho drawer cha bên dưới, tránh cắt xén mép ngang.
- [x] Priority Guard: Phím `Escape` và click outside overlay chỉ áp dụng cho duy nhất drawer trên cùng (`isTopmost === true`), không đóng drawer cha bên dưới.
- [x] 100% unit tests Vitest co-located pass (bao gồm 5 unit tests stack + 4 integration tests multi-drawer) và Storybook stories mô phỏng đầy đủ.



## Component dùng chung trong V2StandardDrawer

### Glass surface và theme tokens

- `SheetContent` dùng `--drawer-bg` cho bề mặt gần như đặc (độ đục `0.96`), `--drawer-blur: 8px`, saturate `140%`, contrast `101%`, shadow nhẹ theo theme (`--drawer-shadow`). Cả light surface và dark surface đều dùng alpha `0.96` để tránh lộ chữ/bảng phía sau.
- Lớp phủ nền dùng `FLOATING_OVERLAY_CLASS` (`--overlay-bg`): sáng 20%, tối 45%, màu theo theme, không blur, nhạt hơn modal (32% và 60%) để modal mở trên drawer vẫn nổi. `--drawer-overlay-bg` là token của drawer V1.
- `V2DrawerSheet` render lớp phủ qua `SheetPortal`. Không vẽ inline, vì khung nội dung của theme Modern giới hạn vùng `fixed`.
- Drawer chồng nhau chỉ phủ một lớp: drawer có `isUnderlying` nhận `isOverlayTransparent`. Drawer thu nhỏ không có lớp phủ.
- Thêm hoặc đổi token phải sửa cả `src/v2/shared/styles/v2-theme.css` (chỉ nạp ở route `/v2`) và `src/styles/themes/*.css` (app chính). `--drawer-shadow` còn bị ghi đè trong `src/styles/panels.css`. Theme Modern trên desktop giữ bóng gọn, vì `clip-path` cắt bóng rộng thành vệt.
- Light và dark theme định nghĩa alpha background riêng để giữ độ đọc tối đa. V2 drawer mount trên route V1 nhận fallback token từ `src/styles/panels.css`.
- OrcaQ dùng cùng blur `8px` theo chuẩn glass tinh gọn đồng nhất giữa theme.
- `SheetOverlay` là lớp phủ độc lập (`FLOATING_OVERLAY_CLASS`), tách biệt với blur `8px` trên Sheet content.

- `V2TabItemData.rightPanel` chọn panel phải theo tab active; nếu không đặt, drawer dùng `V2StandardDrawerProps.rightPanel` làm fallback. `rightTabs` vẫn có ưu tiên nội dung riêng của sub-tab phải. Quy tắc áp dụng đồng nhất trên Desktop và Mobile.
- ERP Invoice detail drawer dùng API này để giữ panel chung theo tab và chuyển sang panel đối soát khi sub-tab Chứng từ liên kết được chọn. Luồng nghiệp vụ vẫn do module invoice hiện tại quản lý.

- Vỏ Sheet của cả desktop và mobile dùng molecule `V2DrawerSheet` (Esc và bấm nền đi qua `onRequestClose`, có tiêu đề sr-only).
- Trạng thái loading dùng atom `V2Spinner`; lỗi dùng molecule `V2AlertBanner` (`role="alert"`).
- Vạch kéo trên bottom sheet mobile dùng atom `V2GrabHandle`.
- Khối bố cục dùng `V2Stack` (có `shrink-0` khi nằm trong vùng cuộn `flex-col`, vì `V2Stack` có `min-h-0`); vạch ngăn trong panel mobile dùng `V2Divider`.

## Nút hành động ở footer (bắt buộc)

- Hành động chính của drawer (Lưu, Hủy, Cấn trừ, Áp dụng…) truyền qua `actions` của `V2StandardDrawer`, không đặt nút trong thân. Nút của từng dòng và nút phụ trong khối (gỡ, chọn nhanh, tải file) giữ tại chỗ.
- Drawer giữ state (form, phiếu nháp, lựa chọn) rồi truyền xuống panel của core qua props. Nhờ vậy đổi tab không mất dữ liệu. Mẫu: `CashflowManagementDrawer.hook.ts`, `ReconciliationFinanceDrawer`.
- Mobile không có nút sửa ở header: drawer có chế độ sửa phải đưa nút "Chỉnh sửa" xuống footer khi `isMobile`.

## Tìm kiếm server trong `V2Combobox`

- `onSearchChange` đã được trì hoãn 300ms trong component (`searchDebounceMs`, chuỗi rỗng báo ngay, đang chờ thì hiện đang tải). Nơi dùng không tự debounce thêm.

## DrawerSection (molecule) — đủ chuẩn

- Thu gọn/mở rộng giống DrawerSection V1: nội dung luôn nằm trong DOM, animate `grid-template-rows` và `opacity` (300ms). Khi thu gọn: `aria-hidden` và `inert` để không focus/tương tác được.
- Chỉ bấm nút mũi tên mới đổi trạng thái; nút có `aria-expanded`, `aria-controls` (id của vùng nội dung) và nhãn i18n (`v2.drawer.expandSection` / `v2.drawer.collapseSection`).
- Prop `count` hiển thị `(N)` cạnh tiêu đề (ví dụ số dòng bảng).
- Ô thả xuống `absolute` (autocomplete, gợi ý) không bị cắt (KINDU-3095): thân section chỉ `overflow-hidden` khi thu gọn hoặc đang chạy hiệu ứng; mở xong (`transitionend`, dự phòng 350ms khi không có hiệu ứng) thì `overflow-visible`. Thẻ section có `relative focus-within:z-10` để danh sách nổi trên section kế tiếp (mỗi section có `backdrop-blur` nên tự tạo stacking context). Section `fitViewportHeight` vẫn cắt và cuộn trong thân.
- Xác nhận khi đóng: `confirmOnClose` của `V2StandardDrawer` chỉ chặn nút X và Esc. Nút Đóng ở footer phải tự gọi `requestClose` và mở `V2ConfirmModal` (key `v2.drawer.closeConfirmTitle/Desc`, `closeWithoutSaving`, `continueEdit`, `variant="danger"`, `z-[700]`). Mẫu: `RoleDrawer`, `GarageCashflowDrawer`. Thay đổi do form tự điền (giá trị mặc định) không tính là "đã sửa".
- Có story trong Storybook: `Components/Molecules/Overlay & Menu/V2DrawerSection`.
- Prop `sectionKey` (KINDU-3186): gắn `data-section-key` và `scroll-mt-14` lên thẻ section để `V2SectionNav` cuộn tới; section đang thu gọn tự mở khi nhận sự kiện `v2-section-reveal` (hook `useDrawerSection`).

## Chọn tab hay mục lục (KINDU-3186)

Mỗi thanh điều hướng trong drawer chỉ dùng cho một việc:

| Cấp | Dùng khi | Thành phần |
|---|---|---|
| Tab chính (`tabs`, header) | Dữ liệu khác nhau, xem riêng (Chi tiết, Trừ công nợ, Lịch sử, Chứng từ liên kết) | `V2TabBar variant="header"` qua `V2StandardDrawer.tabs` |
| Tab phụ (`leftTabs`/`rightTabs`) | Chỉ ở layout 2 cột: tập dữ liệu riêng bên trong một panel | `V2TabBar variant="sub"` |
| Mục lục (`V2SectionNav`) | Các nhóm của **một form lưu cùng nhau** (thông tin, đối tượng, chuyển khoản, đính kèm, ghi chú) | molecule `v2-section-nav` + `DrawerSection sectionKey` |

- Không tách một form ra nhiều tab: tab ẩn làm người dùng không thấy lỗi và dễ quên ô ở tab kia. Dùng một form dài có mục lục.
- Không quá 2 thanh điều hướng cùng hiện trong drawer (ví dụ tab chính + mục lục trong tab Chi tiết). Chế độ tạo/sửa chỉ có form thì bỏ tab (`tabs={[]}`).
- `V2SectionNav` là `<nav aria-label>` dính đầu khung cuộn (`sticky top-0`). Nền là `--drawer-bg` (dự phòng `--background`, gán qua biến `--v2-section-nav-bg` vì giá trị tùy ý có dấu phẩy làm hỏng class shadow) cộng bóng cùng màu 18px che khe padding của khung cuộn phía trên thanh.
- Mục lục trên header drawer (đợt 2 của Thu chi garage): `V2StandardDrawer` nhận `headerNav` (desktop render trong hàng header giữa tiêu đề và nút điều khiển; mobile không render, nav vẫn ở thân). Nav trên header dùng `variant="header"`: nút `h-7`, không `sticky`, thanh cuộn không `py-1`, và cần `scrollRootRef` (vùng cuộn thật, vì nav không còn nằm trong vùng cuộn) để scroll-spy và `revealV2Section` hoạt động. Header có `headerNav` dùng `py-2` thay `py-2.5`. Mẫu: `GarageCashflowDrawer` (`viewNav.ts`, `inlineNav={isMobile}`).
- Kiểu dòng chữ (KINDU-3200, nâng cấp KINDU-3210, KINDU-3240, KINDU-3256), không giống tab và không có tiêu đề hiển thị (`ariaLabel` chỉ cho trình đọc màn hình). Mỗi mục là nút thường (không role `tab`) gồm vòng trạng thái + nhãn ngắn `shortLabel` (tên đầy đủ `label` ở tooltip, chữ ẩn và `data-label`). Giữa hai mục có vạch nối `V2Divider` (`data-section-nav-connector="done|todo"`), tô dần màu success khi mục trước đã đủ.
- Mục đang xem: `aria-current="location"`, chữ đậm, vòng đặc `primary`, nền pill trượt sau mục (`v2-section-nav-indicator`, hook `useV2SectionIndicator(scrollerRef, active, layoutKey)`); hover nền `muted`, focus-visible ring, nhấn co nhẹ. Bàn phím: roving tabindex (chỉ mục đang xem nhận Tab), ←/→/Home/End chuyển focus (`useV2SectionNavKeyboard`), Enter cuộn tới nhóm.
- Tự thu gọn (`useV2SectionCompact`): dạng đầy đủ không vừa khung thì `data-compact="true"`, chỉ mục đang xem có chữ; khung rộng lại đủ thì mở lại. Mobile: nút ≥ 44px, hai mép mờ, mục đang xem tự kéo vào giữa.
- Cuối thanh có ô tổng kết (`V2SectionNavSummary`, `v2-section-nav-summary`): không lỗi là badge "đã có/tổng" (`data-kind="done"`), có lỗi là nút "N lỗi" (`data-kind="errors"`) bấm cuộn tới nhóm lỗi đầu tiên; không mục nào có `status` thì ẩn. Không có vạch tiến độ cuộn (đã bỏ ở KINDU-3256). Hiệu ứng tắt khi `prefers-reduced-motion`.
- Trạng thái mục: `item.status` (`V2SectionStatus`): `empty` số trong vòng nét đứt, `partial` vòng tiến độ màu warning theo `item.progress` (0–1, tỉ lệ ô bắt buộc đã điền), `complete` vòng success có ✓, `error` vòng danger "!" nảy và nhấp nháy viền (keyframe `v2-ring` dùng `--destructive`), chữ `text-destructive`. Màu lấy từ `v2Tone` (xem `erp-web-truth/references/ui-shell-and-theme.md` mục 4), không viết cứng. `item.hint` hiện trong tooltip và chữ ẩn (`<label>, <trạng thái>: <hint>, đang xem`). Không truyền `status` thì chỉ có số thứ tự. Thuộc tính để test: `data-section-nav-item=<key>`, `data-label`, `data-status`, nhãn `[data-section-nav-label]` (nhãn ngắn, không có khi mục bị thu gọn).
- Phân tầng: shared chỉ vẽ trạng thái; luật tính trạng thái nằm ở core của họ (mẫu `garageVoucherSectionStates` trong `GarageCaseVoucherForm.status.ts`); module ghép dữ liệu riêng (QR, số tệp) vào luật đó (mẫu `useGarageCashflowSectionNav`).
- Mục đang xem tính theo vị trí cuộn (không dùng IntersectionObserver); cuộn hết thì chọn mục cuối.
- Bấm mục (KINDU-3240): `jump` khóa scroll-spy vào mục vừa bấm (`createV2SectionLock` trong `v2SectionNav.lock.ts`) để sự kiện cuộn trung gian của `scrollIntoView` mượt không kéo mục đang xem về mục cũ. Mở khóa khi `scrollend`, khi hết cuộn 120ms (chưa cuộn sau 300ms), chậm nhất 1,2s, hoặc khi người dùng tự lăn chuột/chạm/bấm phím ngoài thanh. Nếu trước khi cuộn đo được vùng cuộn còn phải đi (`v2SectionScrollDistance` > 2px, đã trừ phần chạm đáy) thì bỏ mốc chờ 300ms: cuộn mượt có thể bắt đầu muộn khi drawer bận vẽ, mở khóa sớm làm mục đang xem giật về mục giữa đường (KINDU-4982). Mở khóa không dò lại ngay; lần cuộn kế tiếp mới dò. Tiến độ cuộn vẫn cập nhật trong lúc khóa.
- Pill trượt bằng `transform: translate3d` + width/height (220ms, `cubic-bezier(0.22,1,0.36,1)`), không đổi `left/top`; lần đặt đầu không có hiệu ứng (`data-ready`). Pill, nút mục và ô tổng kết bo `rounded-md` (8px) như nút và badge của app; số/✓ trong vòng giữ tròn.
- Khoảng cách và viền (KINDU-3256): khung cuộn ngang có `px-px` để viền `ring-1` của pill ở mục đầu/cuối không bị `overflow` cắt. Nav dùng `-mt-1 sm:-mt-2 md:-mt-[10px]` kèm mốc dính `-top-*` bằng đúng lề đó (sticky `top-0` giữ nav ở mép padding nên lề âm mất tác dụng) và `-mb-1`: nút mục cách mép trên khung cuộn và cách nhóm đầu đều 12px, bằng `gap-3` của form. Các con số này bù padding `V2StandardDrawer` (12/16/18px); dùng nav ở khung có padding khác thì chỉnh lại.
- Cuộn từ code: `revealV2Section(key, scope)` (helper của `v2-section-nav`) phát sự kiện mở nhóm rồi `scrollIntoView` ở frame sau; trả `false` khi không tìm thấy nhóm. Lưu bị chặn: tính nhóm lỗi đầu tiên, gọi reveal **sau** lần render có lỗi (mẫu `useGarageCashflowSectionNav.requestReveal`).
- Ô nhập của mọi nhóm luôn nằm trong DOM nên `dirty`, close-confirm và payload không cần xử lý riêng theo tab.
- Mẫu: `GarageCashflowDrawer`, `CashflowManagementDrawer` (KINDU-6519): tạo/sửa là một form hai cột có mục lục, không chia tab để ô báo lỗi không bị giấu; xem là lưới thông tin + tab con, không có mục lục. Hai bên dùng chung `CashflowVoucherFormLayout`, `CashflowVoucherDetailPane` của `core/cashflow-vouchers`. Drawer tiếp nhận xe (`ReceptionOnePage`) chưa chuyển sang `V2SectionNav` (để Story sau).

## Bổ sung: nhúng bảng, xem trước tệp, xếp tầng

- Bảng nhúng: `DrawerSection fitViewportHeight bodyClassName="flex flex-col overflow-hidden"` bao `V2StandardTable` (story `WithEmbeddedTable`). Không có `bodyClassName` thì thanh phân trang bị cắt và header không dính.
- Panel phải xem trước hóa đơn/chứng từ: `V2FilePreviewPanel` (organism `v2-file-preview-panel`), module tải tệp rồi truyền `url` hoặc `text`.
- Xếp tầng nhiều drawer được điều phối bằng `id` của drawer; trạng thái mở nên lấy từ `useV2OverlayState` để link/Back/tải lại giữ đúng chồng. Mẫu (use case finance-invoice): `src/v2/modules/finance-invoice/` (drawer chi tiết + drawer hạch toán). Xem `v2-foundation`.


## Cấu trúc thư mục (cập nhật)
- Mỗi sub-component nằm trong folder riêng kebab-case, có `index.ts` và test co-located: `confirm-modal/`, `state-guard/`, `desktop-columns/`, `mobile-panels/`.
- Dữ liệu demo và mock nằm trong `mocks/` (chỉ story và test import). Story `V2StandardDrawer.stories.tsx` import từ `./mocks/`.
- Sub-component không có story riêng; được minh họa qua story của `V2StandardDrawer`.

## Cấu trúc thư mục (cập nhật, mỗi component một folder)
- Gốc: `V2StandardDrawer.tsx` (switcher), `V2StandardDrawer.type.ts`, `index.ts`, stories.
- Component con, mỗi folder có `index.ts` hoặc file chính: `desktop/`, `mobile/`, `confirm-modal/`, `state-guard/`, `desktop-columns/`, `mobile-panels/`.
- `hooks/`: hook state của drawer. `utils/`: stack đa drawer và tab controlled. `mocks/`: dữ liệu demo (không import từ production).

## Dark mode & drawer surfaces
- Sheet surface, border, drawer header/footer và DrawerSection lấy màu từ token theme V2 (`--drawer-bg`, `--drawer-border`, `--drawer-header-*`, `--drawer-footer-*`, `--drawer-section-bg`); tránh hardcode màu sáng ở shell dùng chung.
- Floating drawer dùng `--panel-shadow`, để theme tối có thể tăng độ sâu/tách nền; header/footer có shadow tối riêng khi nội dung cuộn.
- Nhóm tab button dùng `--primary`/`--primary-fg` cho active; inactive dùng nền/viền trong suốt và chỉ đổi màu chữ khi hover.
- Inactive tab của `button-group` để nền và viền trong suốt; chỉ active tab có nền fill.
- Drawer có thể được mở từ route V1, nơi `v2-theme.css` không được import. Sheet mang `data-v2-standard-drawer`; `src/styles/panels.css` cung cấp Midnight drawer tokens theo marker này để portal content vẫn nhận dark surface.

### View mode: render thông tin, không render ô nhập (bắt buộc)

Drawer V2 ở `mode="view"` hiển thị **nhãn - giá trị** (từng dòng, không viền ô), giống section "Thông tin đơn" của drawer `garage-procurement?tab=requests`. Không dựng control nhập rồi khóa lại.

- **View mode**: dùng `V2DrawerRowList` + `DrawerRowConfig` (`@/v2/shared/components`). `value` là `ReactNode` (badge trạng thái, link, text). `copyable` cho mã/email/SĐT, `multiline` cho văn bản dài, `hidden` để ẩn dòng theo điều kiện. Giá trị rỗng hiển thị `—`.
- **Edit/create mode**: dùng `V2DrawerFieldGrid` hoặc `DrawerField` + control nhập (`V2TextField`, `V2Combobox`, `V2DatePicker`...).
- **Tách file**: `<Section>View.tsx` (chỉ `V2DrawerRowList`) riêng với `<Section>.tsx` (edit). `<Section>.tsx` trả `<Section>View />` khi `viewing`. Mẫu: `src/v2/core/procurement/components/organisms/procurement-request-drawer/sections/ProcurementRequestHeaderView.tsx` và `ProcurementRequestHeaderSection.tsx`.
- **Cấm ở view mode**: `V2TextField viewing`, `V2ReadValue`, `V2Input` hay `V2Textarea` `disabled`/`readOnly`, `V2Combobox`/`V2DatePicker` chỉ để hiển thị. `V2ReadValue` có hình ô nhập (viền, nền, cao 32px trên máy tính, 40px trên điện thoại như ô nhập) nên chỉ dùng cho trường bị khóa **trong edit mode** (ví dụ mã tự sinh) khi cần giữ bố cục ô.
- **Section chỉ đọc cả hai mode** (ví dụ tài khoản liên kết): dùng `V2DrawerRowList`, không dùng `V2ReadValue`.
- **Test bắt buộc**: render view mode và khẳng định không có `role` `textbox`, `combobox`, `spinbutton`; render edit mode vẫn có control. Mẫu: `UserFormView.test.tsx`, `EmployeeProfileView.test.tsx`.
- **Audit bằng grep**: `/usr/bin/grep -rnE "V2ReadValue|V2TextField[^>]*viewing" src/v2/core src/v2/modules` (chỉ file `*View.tsx` và code edit mode có chủ đích mới được còn).

### Field trong card & focus ring

- Field (input, textarea, combobox trigger, multi-select, date picker) dùng `bg-background` và `border-input`, lấy từ token theme. Không dùng `bg-white`, `border-white`, `bg-slate-*` không kèm cặp `dark:`.
- Focus dùng `V2_DRAWER_FOCUS_RING_CLASS` (`src/v2/shared/utils/v2FocusRing.ts`): ring 1px `--primary` 40%, `ring-offset-0`. Không dùng `focus-visible:ring-ring` đứng một mình, vì ring đậm và offset mặc định trắng làm viền trắng trong dark theme.
- Cấm `ring-offset-<n>` nếu dòng đó không có `ring-offset-background` hoặc `ring-offset-0`. Test `src/v2/shared/utils/v2FocusRing.guard.test.ts` kiểm tra điều này cho toàn bộ `src/v2`.
- Input trong popover tự focus (ví dụ ô tìm kiếm của `V2Combobox`) cũng theo cùng chuẩn. Variant `search` và `ghost` tắt ring bằng `focus:ring-0 focus-visible:ring-0`.
- **Cuộn trong popover khi nằm trong drawer (KINDU-2154)**: `V2Popover` (desktop) portal ra `<body>`, nằm ngoài vùng khóa cuộn của Dialog modal; `react-remove-scroll` chặn `wheel`/`touchmove` ở `document`. `V2PopoverDesktop` dừng lan hai sự kiện này tại `PopoverContent` (`stopScrollPropagation`) nên danh sách trong `V2Combobox`, `V2MultiCombobox`, `V2MultiSelect`, `V2DatePicker`… cuộn được trong drawer. Không bật `modal` cho popover để sửa việc này (đổi hành vi bấm ra ngoài của mọi picker). Test: `V2Popover.test.tsx` (wheel trong popover không tới document).
- Khi đụng field trong drawer/card, kiểm tra ít nhất 3 theme: `default`, `classic-dark`, `midnight` (Storybook hoặc app thật).

### Form gọn: switch, radio ngang, lưới 4 cột, tệp chờ (KINDU-3124)
- Ô `SWITCH` của `V2FormField` chỉ có nhãn cạnh công tắc (không in nhãn `DrawerField` phía trên). Không truyền thêm nhãn trùng.
- Radio ít lựa chọn (Thu/Chi, KH/BH): `optionsLayout: V2RadioCardLayout.INLINE` (field config hoặc `V2FormGrid`) thay cho thẻ dọc; mặc định vẫn `STACK`.
- Drawer rộng (MD trở lên) có nhiều ô ngắn (số tiền, ngày): lưới `grid-cols-1 sm:grid-cols-2 xl:grid-cols-4`, ô dài dùng `sm:col-span-2` hoặc `col-span-full`; nhóm ô con trong cùng lưới dùng `V2FormGrid gridClassName="contents"`. Mẫu: `GarageCaseVoucherForm.layout.ts`.
- Form cần vừa một màn hình: ô tải tệp dùng `compact` (`V2FileUpload`, `V2PendingFilesField`; `V2AttachmentsPanel` là `compactUpload`), ô có nhãn trùng tiêu đề nhóm dùng `hideLabel` của `V2FormGrid` (nhãn vẫn đọc được bằng trình đọc màn hình).
- Mô tả phụ của một ô (công tắc, lựa chọn) không in thành helper dài: dùng `V2InfoHint` (shared molecule, icon chấm than; desktop hover/focus hiện tooltip, mobile chạm hiện popover). Công tắc đi kèm radio ít lựa chọn thì đặt cùng hàng, đóng khung giống thẻ radio inline (mẫu `GarageCaseVoucherForm.typeRow.tsx`, KINDU-3159).
- Báo lỗi trên tab: dùng `dot`/`dotColor` của `V2TabItemData`, không truyền `label` là `V2Text` (base `text-foreground` đè màu chữ tab đang chọn, lệch theme).
- Nhóm phụ dài (QR, chuyển khoản) đưa sang tab riêng của drawer thay vì kéo dài form; khi tạo/sửa giữ cả hai tab mount (`hidden`) để không mất dữ liệu, lưu lỗi thì quay về tab chứa ô lỗi.
- Đính kèm khi tạo chứng từ: `V2PendingFilesField` (shared, `maxFiles`) giữ tệp chờ, tải lên sau khi tạo thành công; lỗi tải không hủy chứng từ, báo toast cảnh báo. Khi sửa/xem: `V2AttachmentsPanel` với `maxFiles` (đủ thì ẩn ô tải, hiện `v2-attachments-full`); server phải chặn bằng `maxFilesPerOwner()` của owner policy.

## 3. Mở V2 drawer chồng lên drawer v1 (DrawerModal)

- Popover, bottom sheet portal ra `<body>` nên lấy lớp của drawer chứa nó qua `useV2OverlayZIndex` (`@/v2/shared/context/V2DrawerLayerContext`); drawer truyền lớp thực tế, kể cả toàn màn hình. Overlay mới mở từ trong drawer phải dùng hook này, không đặt z-index cứng.
- `V2StandardDrawer` nhận prop `baseZIndex`. Mặc định z-index tầng đầu là `V2_BASE_DRAWER_Z_INDEX` (50), đủ cho các trang V2.
- Drawer v1 (`DrawerModal`) có overlay z = 400 + 50 mỗi tầng. Mở V2 drawer trong drawer v1 thì phải truyền `baseZIndex={V2_ABOVE_V1_DRAWER_Z_INDEX}` (600), nếu không drawer V2 sẽ nằm sau drawer v1.
- Lưu ý: z 600 cao hơn `V2Popover` (450), nên popover/dropdown V2 mở từ bên trong drawer này sẽ bị che. Chưa đặt popover/dropdown trong drawer này cho đến khi đổi mức z.
- Esc: `DrawerModal` bỏ qua phím Esc khi có phần tử `[data-v2-standard-drawer]` trong DOM, nên Esc đóng drawer V2 trước, drawer v1 đóng ở lần Esc sau.
- Ví dụ: `src/v2/modules/invoice-debts/drawers/DebtNetOffDrawer.tsx`.

## 4. Floating Mini View System & Tối Ưu Hiệu Năng (60fps rAF, Zero Full-Page Keep-Alive)

- **Kiến trúc Floating Mini View (chỉ View, gọn nhẹ, không lag)**:
  - Trên Full Drawer (`V2StandardDrawer` & `DrawerModal` V1), nút **Thu sang Mini View** (`PictureInPicture2`, hiện khi không ở chế độ Sửa) đóng Full Drawer nặng và bật thẻ **Mini View Card** (`V2MiniViewCard`, quản lý bởi `useV2MiniViewStore` tại cấp root thông qua `<V2MiniViewHost />`).
  - Không dùng Keep-Alive giữ sống toàn bộ trang nguồn ở `v2Routes.tsx` / `src/App.tsx`: khi user chuyển trang, chỉ có thẻ Mini View nhẹ tự sống độc lập ở root App + pill thu nhỏ trong `V2DrawerFloatingDock`.
  - **Drag & Resize 60fps không re-render**: `useMiniCardTransform` và `useDrawerResize` mutate trực tiếp `el.style.transform = translate3d(...)` / `el.style.width` bên trong `requestAnimationFrame` suốt lúc kéo chuột, chỉ commit state vào store 1 lần duy nhất lúc `pointerup`. Thẻ Mini Card dùng nền `bg-card` không gắn `backdrop-blur` nặng.
  - **Pin (chỉ áp dụng cho Mini View), Minimize & Multi-Popover Click-to-Open**:
    - Pin bị loại bỏ khỏi mọi Full Drawer (`V2StandardDrawer`, `DrawerModal`), chỉ giữ trên `V2MiniViewCard` / `useV2MiniViewStore` (huy hiệu `Đã ghim`, khóa nút đóng `X`/`Esc`, lớp `z-615` nổi trên Floating Drawer thường; thẻ chưa ghim ở lớp `30..48`).
    - `V2TopNavBar` dùng `z-[440]` khi đóng và `z-[640]` khi Mega Menu đang mở để `V2TopNavMegaMenu` luôn nằm trên mọi Drawer thường, Mini View và Popover (chỉ dưới Fullscreen Drawer `z-[660]` và ConfirmModal `z-[700]`).
    - Nút **Xem nhanh chi tiết** mở `V2Popover` chế độ `persistent` khi click (bỏ hover), cho phép mở song song nhiều Popover neo theo thẻ cha và chỉ đóng khi user bấm Close (`X`).
    - Header Mini View bỏ `Maximize2`, footer lọc bỏ tab mặc định đầu tiên (chỉ hiển thị tab phụ + 1 nút **Mở Full Drawer**).
  - **Custom Stats Props & Global Full Drawer Host (`V2GlobalDocumentHost`) + RBAC**:
    - Caller/Adapter có thể truyền `extraProps`, `renderStats`, `renderPopover`, `statsLayout` hoặc `MiniViewFieldItem` nâng cao (`tone`, `badge`, `colSpan`, `hint`, `renderValue`) qua `V2StandardDrawerProps["miniView"]`, `openMiniView(...)` hoặc `V2MiniViewCardProps`.
    - Bấm **Mở Full Drawer** / tab phụ gọi `useV2GlobalDocumentDrawerStore.openGlobalDocument` + kiểm tra quyền RBAC (`canReadMiniViewDoc` trong `miniViewPermissions.ts`), lazy-mount đúng Drawer qua `<V2GlobalDocumentHost />` ngay tại trang hiện tại (không đổi URL).
  - **Adapter nhẹ theo `docType` (`V2MiniViewRegistryContext` / `v2MiniViewRegistry` / `fullMiniViewRegistry`)**: Chỉ gọi 1 query chi tiết cơ bản (`useCaseDetailQuery`, `useInvoiceDetailQuery`, `useGarageCashflowDetailQuery`, `procurement.get`, V1 PO/SO `get`), **tuyệt đối không gọi API tài chính, cấn trừ, traceability hay đính kèm**. Các drawer khác tự fallback về `generic` từ `snapshot`.
- **Nền tảng Multi-slot & Resize của Full Drawer**:
  - `useV2DockedDrawerSlots<T>` (`src/v2/shared/hooks/useV2DockedDrawerSlots.ts`) + `V2DrawerSlotProvider` vẫn hỗ trợ mở nhiều slot song song trên cùng trang, đồng thời **Resize handle** ở mép trái của `V2StandardDrawer` / `DrawerModal` vẫn giữ nguyên (được tối ưu `requestAnimationFrame`).

## Ô ghi chú và chiều cao ô (2026-12-25, KINDU-6337)

- Ghi chú trong form drawer dùng `V2DrawerNoteField`, không dùng `V2Textarea` nhiều dòng cố định. Đặt cuối lưới, cho chiếm phần còn lại của hàng.
- Mọi ô và nút trong cùng hàng lấy cỡ từ `shared/utils/v2FieldSize.ts` (`V2_FIELD_SIZE_CLASS`, `V2_FIELD_ICON_BUTTON_CLASS`), không tự đặt `h-*`.
- Bảng dòng trong drawer cần tô nổi dòng: `V2DrawerLinesTable` có `isRowHighlighted`.
