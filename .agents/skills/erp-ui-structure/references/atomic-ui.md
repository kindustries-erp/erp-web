
# ⚛️ UI Atomic Component & Architectural Standards (`/erp-ui-structure`)

> 📋 **EXECUTION WORKFLOW**: Để thực thi chuẩn hóa UI từng bước chuẩn xác, không bỏ sót tiêu chí và chạy bộ lệnh Grep Audit tự động, hãy tuân thủ workflow:
> 👉 [`.agents/workflows/erp-ui-structure.md`](../../../workflows/erp-ui-structure.md)

> ⚡ **Mục tiêu cốt lõi**: Đảm bảo toàn bộ mã nguồn giao diện trong `erp-web` được tổ chức mạch lạc, phân lớp rõ ràng theo đúng chuẩn **5 Tầng Atomic Design (Brad Frost) kết hợp Domain-Driven Design (DDD)**. Tuyệt đối không để xảy ra tình trạng các file Component phình to thành hàng ngàn dòng code (God Components / Monolithic Files) hoặc thư mục `shared` biến thành bãi rác không kiểm soát.

---

## 🏛️ 1. Mô Hình Kiến Trúc Phân Lớp Toàn Diện (5-Stage Atomic Design)

```mermaid
graph TD
  subgraph Level 1: Atoms [1. ⚛️ Atoms / UI Primitives - @/shared/components/ui & @/shared/components/atoms]
    A1[Button, Dialog, Input, Badge, Checkbox, Calendar, Tooltip, Popover, Icons...]
    A1_Note[0% Logic nghiệp vụ, Pure UI, Stateless, Props-driven]
  end

  subgraph Level 2: Molecules [2. 🧬 Molecules - @/shared/components/molecules]
    M1[PillTabs, Combobox, BufferedTextarea, DatePicker, CopyButton, TabItem...]
    M1_Note[UI + Local UI State only: useState/useRef, 0% API/Store]
  end

  subgraph Level 3: Organisms [3. 🧫 Organisms - @/shared/components/organisms & @/core/components/organisms]
    O1[StandardTable, DataTable, StandardFormDrawer, ConfirmModal, FilterPanel, Sidebar, custom-fields...]
    O1_Note[Khối UI phức hợp hoàn chỉnh, có Store/RBAC/Form/API kết nối qua Hooks]
  end

  subgraph Level 4: Templates [4. 📄 Templates - @/shared/components/templates]
    T1[SpreadsheetPageTemplate, DashboardTemplate, PageLayout, PageWithTabsLayout...]
    T1_Note[Khung xương layout trang/bảng/drawer mẫu chưa gắn dữ liệu nghiệp vụ]
  end

  subgraph Shared Non-UI Foundations [📦 Shared Non-UI Foundations - @/shared/types, constants, hooks, utils]
    N1[types/customFields.ts, constants/customFields.tsx, hooks/useModuleConfigQuery.ts, utils/customFieldHelper.ts...]
  end

  subgraph Level 5: Pages / Modules [5. 📑 Pages & Domain Modules - @/modules & @/pages]
    P1[erp-invoices-core, inventory-core, garage, accounting, settings, warehouse...]
  end

  Level 5 -->|Import| Level 4
  Level 5 -->|Import| Level 3
  Level 5 -->|Import| Level 2
  Level 5 -->|Import| Level 1
  Level 5 -->|Import| Shared Non-UI Foundations
  Level 4 -->|Import| Level 3
  Level 4 -->|Import| Level 2
  Level 4 -->|Import| Level 1
  Level 3 -->|Import| Level 2
  Level 3 -->|Import| Level 1
  Level 3 -->|Import| Shared Non-UI Foundations
  Level 2 -->|Import| Level 1
  Level 2 -->|Import| Shared Non-UI Foundations

  subgraph Module Import Rule [🔍 Module vs Shared Same-Level Exception]
    M_Org[Module Organisms] -.->|Allowed Import| O1
    M_Mol[Module Molecules] -.->|Allowed Import| M1
    M_Atm[Module Atoms] -.->|Allowed Import| A1
  end
```

---

## 🔄 2. Quy Tắc Thứ Tự Phân Cấp Import & Ràng Buộc Phụ Thuộc (Strict Import Hierarchy Mandate)

> [!IMPORTANT]
> **THỨ TỰ PHỤ THUỘC BẮT BUỘC: `TEMPLATES > ORGANISMS > MOLECULES > ATOMS`**.
> Chiều phụ thuộc là **MỘT CHIỀU DUY NHẤT (Unidirectional Top-Down Flow)**. Tầng cao hơn được phép import tầng thấp hơn, tầng thấp hơn **TUYỆT ĐỐI KHÔNG ĐƯỢC** import tầng cao hơn.

### A. Chiều Phân Cấp Import Chi Tiết:
1. **Templates (Level 4)**: Được phép import `Organisms` (Level 3), `Molecules` (Level 2), `Atoms` (Level 1).
2. **Organisms (Level 3)**: Được phép import `Molecules` (Level 2), `Atoms` (Level 1), và `Shared Non-UI Foundations`. **CẤM** import ngược lên `Templates` hoặc `Pages`.
3. **Molecules (Level 2)**: Chỉ được phép import `Atoms` (Level 1) và `Shared Non-UI Foundations`. **CẤM** import ngược lên `Organisms`, `Templates`, hoặc `Pages`.
4. **Atoms (Level 1)**: Pure UI Primitives, độc lập hoàn toàn. **CẤM** import bất kỳ tầng nào phía trên (`Molecules`, `Organisms`, `Templates`, `Pages`).
5. **Pages / Domain Modules (Level 5)**: Đỉnh của cây phụ thuộc, được phép import bất kỳ tầng nào bên dưới (`Templates`, `Organisms`, `Molecules`, `Atoms`).

### B. Quy Tắc Cấm Import Ngang Cấp (No Lateral / Sibling Imports):
* **CẤM IMPORT NGANG CẤP TRONG CÙNG SCOPE**: Các component cùng một level (giữa các `Atoms` với nhau, giữa các `Molecules` với nhau, giữa các `Organisms` với nhau) **KHÔNG ĐƯỢC** import trực tiếp lẫn nhau để tránh circular dependency, coupling chặt và khó bảo trì.
* *Cách xử lý chuẩn khi cần phối hợp*:
  * Nếu cần kết hợp 2 `Atoms` $\rightarrow$ Tạo 1 `Molecule` để compose.
  * Nếu cần kết hợp 2 `Molecules` $\rightarrow$ Tạo 1 `Organism` để compose.
  * Nếu cần dùng chung logic/state $\rightarrow$ Trích xuất ra `hooks/` hoặc `utils/` dùng chung.

### C. Quy Tắc Ngoại Lệ: Cùng Level trong Modules ĐƯỢC PHÉP Import Cùng Level trong Shared (`modules/level_X -> shared/level_X`):
* **NGOẠI LỆ HỢP LỆ VÀ ĐƯỢC KHUYẾN KHÍCH**: Một component tại Level $X$ bên trong một Domain Module (`src/modules/<module-name>/components/...`) **ĐƯỢC PHÉP** import component tại cùng Level $X$ từ Shared Core (`@/shared/components/...`):
  * **Module Organism** $\rightarrow$ Được phép import **Shared Organism** (Ví dụ: `InvoicePaymentDrawer` import `@/shared/components/organisms/StandardFormDrawer` hoặc `StandardTable`).
  * **Module Molecule** $\rightarrow$ Được phép import **Shared Molecule** (Ví dụ: `InventoryStatusFilter` import `@/shared/components/molecules/PillTabs` hoặc `Combobox`).
  * **Module Atom** $\rightarrow$ Được phép import **Shared Atom** (Ví dụ: `ModuleStatusDot` import `@/shared/components/atoms/RequiredIndicator` hoặc `@/shared/components/ui/Badge`).
* *Lý do kiến trúc*: Thư mục `@/shared` đóng vai trò là **Generic Base Library / Foundation** dùng chung toàn hệ thống, trong khi `modules` là **Domain Implementations**. Việc Module component tái sử dụng Shared component cùng cấp là hoàn toàn tự nhiên và đúng chuẩn OOP/Component Inheritance.

### D. Ma Trận Quyền Import (Component Import Permission Matrix):

| Caller (Thành phần gọi) | Gọi Atom (`L1`) | Gọi Molecule (`L2`) | Gọi Organism (`L3`) | Gọi Template (`L4`) | Gọi Shared Non-UI | Gọi Ngang Cấp Cùng Scope | Gọi Ngang Cấp Sang Shared |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Page / Module Page** (`L5`) | ✅ Cho phép | ✅ Cho phép | ✅ Cho phép | ✅ Cho phép | ✅ Cho phép | ⚠️ Tránh | ✅ Cho phép |
| **Template** (`L4`) | ✅ Cho phép | ✅ Cho phép | ✅ Cho phép | ❌ CẤM | ✅ Cho phép | ❌ CẤM | ✅ Cho phép |
| **Organism (Shared)** (`L3`) | ✅ Cho phép | ✅ Cho phép | ❌ CẤM | ❌ CẤM | ✅ Cho phép | ❌ CẤM | — |
| **Organism (Module)** (`L3`) | ✅ Cho phép | ✅ Cho phép | ❌ CẤM (Module) | ❌ CẤM | ✅ Cho phép | ❌ CẤM (Module) | ✅ Cho phép (Shared Organism) |
| **Molecule (Shared)** (`L2`) | ✅ Cho phép | ❌ CẤM | ❌ CẤM | ❌ CẤM | ✅ Cho phép | ❌ CẤM | — |
| **Molecule (Module)** (`L2`) | ✅ Cho phép | ❌ CẤM (Module) | ❌ CẤM | ❌ CẤM | ✅ Cho phép | ❌ CẤM (Module) | ✅ Cho phép (Shared Molecule) |
| **Atom (Shared)** (`L1`) | ❌ CẤM | ❌ CẤM | ❌ CẤM | ❌ CẤM | ✅ Types/Utils | ❌ CẤM | — |
| **Atom (Module)** (`L1`) | ❌ CẤM | ❌ CẤM | ❌ CẤM | ❌ CẤM | ✅ Types/Utils | ❌ CẤM (Module) | ✅ Cho phép (Shared Atom) |

---

## 🧱 2.1. Mandate: Dùng V2 Atom, cấm thẻ HTML trần (V2 Atom Mandate)

> [!IMPORTANT]
> **Trong `src/v2/**`, mọi phần tử UI phải dùng V2 Atom có sẵn. CẤM thẻ HTML trần khi đã có atom tương ứng.**

**M1. Bảng thay thế bắt buộc**

| Thẻ trần | Dùng thay | Ghi chú |
| :--- | :--- | :--- |
| `<button>` | `V2Button` (icon-only: `V2ToolbarIconButton`) | |
| `<span>` / `<p>` / `<label>` chứa chữ | `V2Text` | |
| `<input>` | `V2Input` / `V2NumberInput` / `V2Switch` | |
| `<textarea>` | `V2Textarea` | |
| Pill / badge tự dựng | `V2Badge` | |
| `<hr>`, viền ngăn tự dựng | `V2Divider` | |
| Thanh tiến trình tự dựng, `role="progressbar"` | `V2Progress` | |
| Wrapper flex / gap thuần bố cục | `V2Stack` (ưu tiên); `<div>` bố cục vẫn được | |

**M2. Chưa có atom thì tạo trong V2** (không dùng thẻ trần, không tạo ở V1 hay trong module):

1. Xác nhận thật sự chưa có: `/erp-find-ui-patterns` và `ls src/v2/shared/components/atoms/`, kể cả molecule hoặc `shared/ui` tương đương.
2. Tạo bằng generator: `bun run plop v2-component`, chọn tầng `atoms`. Kết quả: folder kebab-case `src/v2/shared/components/atoms/v2-<tên>/` gồm `V2<Tên>.tsx`, `V2<Tên>.type.ts`, `index.ts`, `V2<Tên>.stories.tsx` (`title: "Components/Atoms/V2<Tên>"`). Generator tự nối barrel `atoms/index.ts`. Test chỉ viết khi atom có logic riêng. Sau khi sinh, thêm key i18n theo mục 6.1 (I2).
3. Atom bọc primitive từ `@/v2/shared/ui` (một chiều: `ui` không import ngược). Props kế thừa kiểu primitive. Không `blue-*`. Touch target ≥ 44px; input font ≥ 16px trên mobile.
4. Task tạo atom đi **trước** task dùng atom đó (thứ tự UI: atom → molecule → organism → page). Ghi vào plan: `Reuse-check: không có atom, lý do tạo mới`.
5. Ưu tiên mở rộng atom có sẵn (thêm variant hoặc prop) khi không đổi hành vi hiện có. Không fork atom song song.

**Card trang tổng quan V2** (2026-12-30, KINDU-6748): khung card (nền, viền, bo góc, bóng) lấy từ `V2_ELEVATED_SURFACE_CLASS` (`src/v2/shared/constants/v2Surface.ts`). `V2OverviewCard` luôn dùng khung này; `V2StatCard`, `V2Panel` bật bằng prop `elevated`, chỉ ở trang tổng quan. Trong drawer, hoặc card nằm trong một card khác, để phẳng. Không chép lại chuỗi class.

**M3. Ngoại lệ hợp lệ** (ghi lý do trong task hoặc báo cáo audit):

- (a) Chính file atom và `shared/ui` đang bọc primitive.
- (b) File test và stories.
- (c) `<span className="sr-only">` và phần trang trí thuần (chấm, gạch chân) không có atom tương ứng.
- (d) V1 (`src/`) chưa được task chạm tới.
- (e) Bản in giấy (component chỉ render cho `react-to-print`, folder `*-print-sheet/`): được dùng `<table>`, `<span>`, `<p>`, `<h1>`… và màu in `black`/`neutral-*` để giữ cỡ chữ mm/px và bố cục A4 cố định. Không áp cho phần hiển thị trên màn hình (nút In, khung xem trước).

**M4. Mức độ**: `must` cho code mới và file đang sửa trong `src/v2`. File V2 cũ chưa chạm thì miễn đến khi task chạm tới, không migrate hàng loạt.

**Ví dụ**

```tsx
// ❌ Thẻ trần
<button onClick={save} className="rounded bg-primary px-3">{t("v2.common.save", "Lưu")}</button>
<span className="rounded-full bg-muted px-2 text-xs">{status}</span>

// ✅ V2 Atom
<V2Button onClick={save}>{t("v2.common.save", "Lưu")}</V2Button>
<V2Badge>{status}</V2Badge>
```

---

## 📐 3. Quy Chuẩn Đặt Tên & Cấu Trúc Thư Mục (Folder-per-Component Standard)

> [!IMPORTANT]
> **QUY TẮC BẮT BUỘC: MỖI COMPONENT PHẢI NẰM TRONG 1 THƯ MỤC RIÊNG BIỆT (`kebab-case`)**.

| Thành Phần | Định Dạng (Case) | Quy Ước Đặt Tên (Số Ít Chuẩn Xác) | Ví Dụ Chuẩn ✅ | Sai ❌ |
| :--- | :--- | :--- | :--- | :--- |
| **Thư mục Component** | `kebab-case` | Mỗi component nằm trong 1 folder riêng | `env-stamp/`, `tab-item/`, `sidebar/`, `top-bar/` | `EnvStamp/`, `tabItem/` |
| **File Component TSX** | `PascalCase.tsx` | Tên file component chính | `EnvStamp.tsx`, `TabItem.tsx`, `TopBar.tsx` | `envStamp.tsx`, `tab-item.tsx` |
| **File Component Icons** | `PascalCase.tsx` | Nhóm hoặc file icon SVG | `NavigationIcons.tsx`, `UiIcons.tsx` | `navigation-icons.tsx` |
| **File Co-located Hook** | `<ComponentName>.hook.ts` | Bám theo tên component, dạng số ít `.hook.ts` | `TabItem.hook.ts`, `InvoiceDetailDrawer.hook.ts` | `*.hooks.ts` (số nhiều), `useTab.ts` |
| **File Co-located State** | `<ComponentName>.state.ts` | Chứa initial values, reducers, form draft, dạng số ít `.state.ts` | `InvoiceDetailDrawer.state.ts`, `Sidebar.state.ts` | `*.states.ts` (số nhiều), `store.js` |
| **File Co-located Type** | `<ComponentName>.type.ts` | Props, event types, local interfaces, dạng số ít `.type.ts` | `TabItem.type.ts`, `InvoiceDetailDrawer.type.ts` | `*.types.ts` (số nhiều), `interface.ts` |
| **File Co-located Schema**| `<ComponentName>.schema.ts`| Zod / Yup validation schemas, dạng số ít `.schema.ts` | `InvoiceForm.schema.ts`, `EditDrawer.schema.ts` | `*.schemas.ts` (số nhiều) |
| **File Co-located Helper**| `<ComponentName>.helper.ts`| Parsers, formatters cục bộ, dạng số ít `.helper.ts` | `InvoiceTable.helper.ts` | `*.helpers.ts` (số nhiều), `utils.ts` |
| **File Public Export** | `index.ts` | Public API barrel export của component folder | `index.ts` | `Index.ts`, `export.ts` |
| **Shared Global Hook** | `camelCase.ts` | Bắt đầu bằng tiền tố `use` (dùng chung trong `hooks/`) | `useModuleConfigQuery.ts`, `useAppStore.ts` | `UseModuleConfigQuery.ts` |

---

### 🧠 Quy Tắc Phân Định Ranh Giới Hook & State Giữa Các Tầng:

1. **Atoms (`Level 1`) & Molecules (`Level 2`)**:
   - **CHỈ CHỨA HOOK LOGIC CỦA COMPONENT UI THUẦN TÚY (`Pure UI Logic Hooks`)**.
   - Chỉ được phép quản lý: Local UI state (`useState`, `useRef`, `useCallback`), UI toggles, keyboard navigation, popover positioning, drag-and-drop UI, scroll position, animations.
   - **TUYỆT ĐỐI CẤM BUSINESS LOGIC**: Không gọi API, không dùng `@tanstack/react-query` mutations, không kết nối Global Domain Stores, không tính toán tài chính/nghiệp vụ hệ thống.
   - Đặt tên: `<ComponentName>.hook.ts` hoặc `<ComponentName>.ui.hook.ts`.
   - Types: `<ComponentName>.type.ts`.

2. **Organisms (`Level 3`)**:
   - **ĐƯỢC PHÉP CHỨA CẢ UI LOGIC HOOKS VÀ BUSINESS LOGIC HOOKS**:
     - **UI Logic Hook (`<ComponentName>.ui.hook.ts` hoặc kết hợp trong `<ComponentName>.hook.ts`)**: Quản lý drawer open/close, active sub-tabs, collapsible sections, modal toggle state, UI selection checklist.
     - **Business Logic Hook (`<ComponentName>.biz.hook.ts` hoặc kết hợp trong `<ComponentName>.hook.ts`)**: Kết nối REST API, TanStack Queries/Mutations, đồng bộ GDT, hạch toán kép, cấn trừ chứng từ, form validation, RBAC permissions check.
     - **State File (`<ComponentName>.state.ts`)**: Quản lý draft form values, initial state, form errors, filter presets, action payload builders.
     - **Validation Schema (`<ComponentName>.schema.ts`)**: Schema kiểm tra dữ liệu form nếu có.
     - **Type Contract (`<ComponentName>.type.ts`)**: Đặt toàn bộ interface, props, action types.



---

## 🧪 4. Nguyên Tắc Co-located Testing Bắt Buộc (2-Tier Colocation Testing Mandate)

> [!CAUTION]
> **TUYỆT ĐỐI KHÔNG DỒN TEST VÀO THƯ MỤC ROOT `__tests__` TẬP TRUNG**.
> Mọi Unit Test và Integration Test bắt buộc phải nằm **Co-located (đi kèm)** với component/feature tương ứng.

### Quy tắc phân định 2 cấp độ Co-located Test:

```
1. Component Folder Đơn Lẻ (Atoms, Molecules, Single Organisms):
   └── tab-item/
       ├── TabItem.tsx              # Component TSX
       ├── TabItem.stories.tsx      # Co-located Storybook Stories (bắt buộc cho component mới có UI: shared/v2, core, modules)
       ├── TabItem.test.tsx         # Test đặt TRỰC TIẾP CÙNG CẤP
       └── index.ts                 # Public Export

2. Multi-Component Organisms / Complex Organism Test Suites:
   └── src/shared/components/organisms/__tests__/  (hoặc src/core/components/organisms/sidebar/__tests__/)
       ├── ModuleCustomFieldConfigDrawer.test.tsx
       └── ModuleEntityCustomFieldsSection.test.tsx
```

| Cấp Độ | Vị Trí File Test | Lý Do Kiến Trúc |
| :--- | :--- | :--- |
| **Component Đơn Lẻ**<br>*(Atoms, Molecules, Single Organisms)* | **Trực tiếp cùng cấp (`ComponentName.test.tsx`)** | Tinh gọn, không tạo thư mục con `__tests__` lồng nhau vô nghĩa khi chỉ có 1-2 files. Mang folder đi đâu test đi theo đó (Plug-and-Play). |
| **Organism Test Suites**<br>*(Có $\ge 3$ sub-components / mock phức hợp)* | **Thư mục `__tests__/` nội bộ của tầng Organisms** | Phân tách rõ ràng giữa mã nguồn runtime và bộ test tích hợp (mock data, fixtures, integration specs). |
| **Pure Non-UI Helpers / Utils** | **Trực tiếp cùng cấp (`helperName.test.ts`)** | Co-located với utility functions trong `src/shared/utils/`. |
| **Root Setup & Global Flow Tests** | `src/test/` | Chỉ dùng cho `setup.ts`, `test-utils.tsx`, `server.ts` (MSW) và Test luồng toàn cục (`App.routing.test.tsx`). |

---

## 📏 5. Giới Hạn File (180 cảnh báo / 250 chặn) & Cấu Trúc Phân Lớp Thư Mục Chuẩn

### A. Quy tắc Bóc Tách Non-UI vs UI Components
- **Chỉ chứa UI Components**: Các thư mục `src/shared/components/` (bao gồm `atoms/`, `molecules/`, `organisms/`, `templates/`) **CHỈ CHỨA 100% UI PRESENTATION CODE** và cục bộ UI tests/hooks.
- **Bóc tách Non-UI Files**:
  - `src/shared/types/`: Toàn bộ TypeScript interfaces & types dùng chung (`customFields.ts`, `table.ts`, ...).
  - `src/shared/constants/`: Toàn bộ Constants & Registry tĩnh (`customFields.tsx`, `routes.ts`, ...).
  - `src/shared/hooks/`: Toàn bộ React Hooks dùng chung (`useModuleConfigQuery.ts`, `useCustomFieldMutations.ts`, ...).
  - `src/shared/utils/`: Toàn bộ Pure Helpers, Parsers, Validations (`customFieldHelper.ts`, `validateModuleRequiredFields.ts`, ...).
- **Core Framework Rules**:
  - Hooks cục bộ của một Organism: Đặt tại `src/core/components/organisms/<name>/hooks/` hoặc cùng cấp file organism.
  - Hooks dùng chung toàn hệ thống Core: Đặt tại `src/core/hooks/`.
  - **Tuyệt đối cấm**: Không tạo thư mục `src/core/components/hooks/`.

### B. Cấu trúc Phân Tầng Ngang Hàng (Parallel Atomic Layers)

> [!IMPORTANT]
> **ATOMS, MOLECULES, VÀ ORGANISMS PHẢI NẰM CÙNG CẤP DƯỚI `src/shared/components/`**:
> Tuyệt đối KHÔNG lồng thư mục `atoms/` hoặc `molecules/` vào bên trong một thư mục con của `organisms/`.

```
src/shared/components/
├── atoms/                                          # Level 1: Atoms (Pure UI, stateless, 0% logic)
│   ├── attribute-field-label/
│   ├── attribute-type-badge/
│   ├── attribute-tree-branch/
│   ├── attribute-view-box/
│   ├── buffered-text-input/
│   ├── neutral-count-badge/
│   ├── required-indicator/
│   ├── icons/
│   └── index.ts
├── molecules/                                      # Level 2: Molecules (UI + Local UI state)
│   ├── attribute-field-renderer/
│   ├── attribute-field-row/
│   ├── attribute-form-fields/
│   ├── attribute-option-builder/
│   ├── attribute-tree-list/
│   ├── category-attributes-section/
│   ├── global-attributes-section/
│   ├── module-live-preview-panel/
│   └── index.ts
├── organisms/                                      # Level 3: Organisms (Khối UI phức hợp)
│   ├── module-custom-field-config-content/
│   ├── module-custom-field-config-drawer/
│   ├── module-entity-custom-fields-section/
│   ├── custom-fields/ (Facade re-export)
│   ├── __tests__/ (Integration tests)
│   └── index.ts
└── templates/                                      # Level 4: Templates
```

---

## 🌐 6. Bắt Buộc 100% Đa Ngôn Ngữ (i18n Translation Mandate)

> [!IMPORTANT]
> **TUYỆT ĐỐI KHÔNG HARDCODE CHUỖI VĂN BẢN (Text Strings)** trực tiếp trong mã nguồn TSX/JSX.

1. **Luôn sử dụng `useTranslation`**:
   ```tsx
   import { useTranslation } from "react-i18next";
   
   export function MyComponent() {
     const { t } = useTranslation("erpInvoices");
     return <span>{t("tabDetails", "1. Chi tiết")}</span>;
   }
   ```
2. **Đồng bộ song ngữ 1-1**: Cập nhật đồng thời cả `locales/vi.ts` và `locales/en.ts`.
3. **Fallback mặc định**: Luôn cung cấp fallback tiếng Việt rõ ràng: `t("key", "Fallback tiếng Việt")`.

---

### 6.1. i18n cho V2 và Atom mới (V2 i18n Mandate)

> [!IMPORTANT]
> Trong `src/v2/**` **không dùng `react-i18next`**. Dùng `useV2Translation` (`@/v2/shared/hooks/useV2Translation`), key bắt buộc có prefix `v2.`, và **mỗi key phải có đủ vi và en cùng lúc**.

- **I1**: chuỗi hiển thị (kể cả `aria-label`, `title`, `placeholder`, trạng thái loading/empty) đi qua `t()`, có fallback tiếng Việt. Ví dụ: `t("v2.table.removeFilter", "Gỡ bộ lọc")`.
- **I2**: vị trí khai báo:
  - Atom và shared dùng chung → `src/v2/shared/locales/vi.ts` + `en.ts` (nhóm bảng → `vi.table.ts` + `en.table.ts`).
  - Core và module → `<họ>.locale.ts` qua `registerV2ModuleLocale(namespace, { vi, en })`.
  - Không đặt key của atom trong module.
- **I3**: ưu tiên nhận chữ qua `children` hoặc props (caller truyền `t()`). Chỉ giữ chuỗi cố định trong atom khi là chữ chung (aria-label, trạng thái) và khi đó phải có key theo I2.
- **I4 (DoD khi tạo atom V2)**: đã thêm đủ key vi và en; stories hiển thị đúng cả hai ngôn ngữ nếu atom có chuỗi cố định; không còn chuỗi thô trong JSX.

**Audit**: `grep -nE "t\(\s*\"v2\.[^\"]+\"" <file>` rồi đối chiếu từng key ở cả `vi*.ts` và `en*.ts` (hoặc `.locale.ts` của họ). Chuỗi thô: `grep -nP "[>\"'](?=[^<>\"']*[À-ỹ])" <file>`.

**Ví dụ**

```tsx
// ❌ V1 pattern, không dùng trong V2
import { useTranslation } from "react-i18next";

// ✅ V2
const { t } = useV2Translation();
<V2Text>{t("v2.common.save", "Lưu")}</V2Text>
```

---

## 🎨 7. Quy Tắc Bảng Màu & Tuyệt Đối Cấm Màu Xanh Dương (No Blue Mandate)

- **TUYỆT ĐỐI KHÔNG SỬ DỤNG MÀU XANH DƯƠNG (`blue-*`, `bg-blue-*`, `text-blue-*`, `border-blue-*`)** trong toàn bộ giao diện Component, Cards, Badges, Tabs, Icons.
- **Thay thế bằng:**
  - **Neutral**: `slate-*`, `zinc-*`, `muted`, `border` (Thông tin chung, metadata, mã hiệu).
  - **Brand Primary**: `primary`, `text-primary`, `bg-primary` (Nút bấm chính, tab active).
  - **Success / Positive**: `emerald-*` (Hoàn thành, số tiền dương, trạng thái hợp lệ).
  - **Warning / Negative / Progress**: `amber-*` (Chờ xử lý, số tiền âm, chênh lệch giảm).
  - **Destructive**: `red-*` / `destructive` (Lỗi, hủy bỏ, xóa).

---

## 📱 8. Tiêu Chuẩn Toàn Diện Mobile-First & Web Responsive (Mobile 1st Ergonomics)

> [!IMPORTANT]
> **TRIẾT LÝ MOBILE-FIRST**: Mọi giao diện phải được thiết kế và viết CSS ưu tiên cho thiết bị di động trước (Mobile-First CSS), sau đó mới nâng cấp dần lên màn hình lớn bằng Tailwind breakpoints (`sm:`, `md:`, `lg:`).

### A. Quy Tắc Mobile-First Styling & Breakpoints
1. **Style Gốc Không Prefix Dành Cho Mobile (`< 768px`)**:
   - Mặc định: `w-full flex-col p-3 gap-2.5 text-base`.
   - Tiến dần lên Tablet/Desktop: `sm:p-4 md:flex-row md:text-sm lg:gap-4`.
   - **TUYỆT ĐỐI TRÁNH**: Viết code kiểu Desktop-first rồi dùng `max-sm:`, `max-md:` để vá víu.

### B. Chuẩn Công Thái Học Di Động (Mobile Ergonomics)
1. **Touch Target Tối Thiểu $\ge 44 \times 44\text{px}$**:
   - Tất cả các nút bấm, icon button, tab bar items, checkbox container phải đạt diện tích chạm ngón tay tối thiểu $44 \times 44\text{px}$.
   - Với các icon trực quan kích thước nhỏ ($16 - 20\text{px}$), bắt buộc bọc trong container có kích thước chạm an toàn:
     `min-h-[44px] min-w-[44px] flex items-center justify-center p-2` hoặc dùng class `touch-manipulation`.
2. **Chống Auto-Zoom trên iOS Safari (Input Font Size $\ge 16\text{px}$)**:
   - Trình duyệt iOS Safari sẽ tự động phóng to toàn bộ màn hình khi người dùng focus vào ô nhập có `font-size < 16px`, gây vỡ bố cục ứng dụng.
   - **Quy tắc bắt buộc**: Mọi `<input>`, `<select>`, `<textarea>` trên mobile phải có font size $\ge 16\text{px}$.
   - **Pattern chuẩn**: `text-base sm:text-sm` (Mobile hiển thị 16px chống zoom, Desktop co về 14px chuẩn nghiệp vụ).
3. **Safe Area Insets (Xử lý Tai thỏ & Thanh Home Indicator iOS/Android)**:
   - Header / Topbar: Bổ sung padding-top an toàn `pt-[env(safe-area-inset-top,0px)]`.
   - Sticky Bottom Bars / Bottom Sheet Footer / Bottom Nav: Bổ sung padding-bottom an toàn:
     `pb-[calc(env(safe-area-inset-bottom,0px)+0.75rem)]`.
4. **Vùng Thao Tác Ngón Cái (Thumb Zone)**:
   - Trên mobile, người dùng chủ yếu thao tác bằng 1 tay (ngón cái).
   - Nút hành động chính (Submit, Lưu, Tạo mới, Xác nhận) phải được ghim ở nửa dưới màn hình hoặc ghim cố định tại **Sticky Bottom Action Bar** (`fixed bottom-0 left-0 right-0`).
5. **Touch Feedback Thay Thế Hover-Only**:
   - Màn hình cảm ứng **không có trạng thái hover**. Tuyệt đối không giấu thông tin hoặc nút quan trọng chỉ hiển thị khi `group-hover:block`.
   - Bổ sung hiệu ứng phản hồi xúc giác/thị giác khi chạm: `active:scale-[0.98] transition-transform` hoặc `active:bg-muted`.

### C. Tránh Tràn Chiều Rộng & Tối Ưu Cuộn
- **Thanh Tabs & Toolbars**: Luôn bọc trong container cuộn ngang cảm ứng:
  `overflow-x-auto scrollbar-none max-w-full pb-1 -mb-1 shrink-0 touch-pan-x`
- **Lưới Thẻ Chỉ Số / Form Controls**: Áp dụng breakpoints `grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5`.
- **Tránh Tràn Chiều Rộng**: Sử dụng `w-full min-w-0 max-w-full`, không dùng `w-[px]` cố định lớn (> 350px). Không dùng `overflow-x-hidden` ở cấp root để che giấu layout bị tràn.

---

## 🎯 9. Cây Quyết Định (Decision Tree): Lưu Trữ Component Ở Đâu?

```
Khi tạo mới một Component:
├── Có dính dáng tới API hoặc dữ liệu nghiệp vụ cụ thể không?
│   ├── KHÔNG (Thuần túy UI/Presentation):
│   │   ├── Là phần tử nguyên tử cơ bản (Button, Input, Badge, Dialog, Popover, Tooltip, Icons)?
│   │   │   └── 👉 Đặt vào `src/shared/components/ui/` hoặc `src/shared/components/atoms/` (Level 1: Atoms)
│   │   ├── Là cụm nhập liệu/chức năng nhỏ (Combobox, PillTabs, DatePicker, TabItem)?
│   │   │   └── 👉 Đặt vào `src/shared/components/molecules/` (Level 2: Molecules)
│   │   ├── Là khối UI phức hợp hoàn chỉnh (StandardTable, StandardFormDrawer, FilterPanel)?
│   │   │   └── 👉 Đặt vào `src/shared/components/organisms/` (Level 3: Organisms)
│   │   └── Là khung xương bố cục trang/bảng/drawer mẫu (SpreadsheetPageTemplate, PageLayout)?
│   │       └── 👉 Đặt vào `src/shared/components/templates/` (Level 4: Templates)
│   │
│   └── CÓ (Có gọi API, có State nghiệp vụ, có Domain Models):
│       ├── Là thành phần khung vỏ cốt lõi của ứng dụng (Sidebar, TopBar, TabBar, Settings, Changelog)?
│       │   └── 👉 Đặt vào `src/core/components/organisms/<component-folder>/`
│       │       ├── Hook cục bộ: `src/core/components/organisms/<component-folder>/hooks/`
│       │       └── Hook dùng chung Core: `src/core/hooks/`
│       ├── UI Widget dùng chung đa module (Custom fields, Traceability, Attachments)?
│       │   ├── UI Components: 👉 `src/shared/components/organisms/<widget-name>/`
│       │   ├── TypeScript Types: 👉 `src/shared/types/`
│       │   ├── Static Constants: 👉 `src/shared/constants/`
│       │   ├── Data Hooks: 👉 `src/shared/hooks/`
│       │   └── Pure Utils: 👉 `src/shared/utils/`
│       └── Tính năng chỉ phục vụ riêng 1 phân hệ (Hóa đơn, Kho, Garage, Kế toán)?
│           └── 👉 Đặt vào `src/modules/<module-name>/` (Level 5: Pages/Module Components)
```

---

## 📋 10. Checklist Kiểm Tra Hoàn Thành (Atomic DoD)

- [ ] **Thứ tự Import Chuẩn**: Tuân thủ nghiêm ngặt `Templates > Organisms > Molecules > Atoms` (không import ngược dòng)?
- [ ] **Không Import Ngang Cấp**: Không import lẫn nhau giữa các component cùng cấp trong cùng scope (ngoại trừ Module import Shared cùng cấp)?
- [ ] **Mỗi Component 1 Folder**: Tất cả các component đều nằm trong thư mục `kebab-case` riêng có `index.ts`?
- [ ] **Đặt tên chuẩn (Số Ít Đồng Nhất)**: Component `PascalCase.tsx`, co-located files chuẩn số ít: `<ComponentName>.hook.ts`, `<ComponentName>.state.ts`, `<ComponentName>.type.ts`, `<ComponentName>.schema.ts`, `<ComponentName>.helper.ts`?
- [ ] **Ranh giới Hook Đúng Tầng**: Atoms & Molecules CHỈ chứa UI Logic hooks (0% API/Store). Organisms chứa UI Logic hooks + Business Logic hooks?
- [ ] **Kích thước file**: không file nào vượt 250 dòng; file vượt 180 dòng có kế hoạch tách?
- [ ] **Tách biệt Logic & UI**: Toàn bộ TanStack Query, mutations, và form state nằm trong hook/state files riêng biệt?
- [ ] **Co-located Stories**: Có file `[ComponentName].stories.tsx` đối với mọi component mới có UI (shared/v2, `core/<họ>`, `modules/<module>`)? Ngoại lệ: page ghép và hook thuần, ghi lý do. Title: `Components/<Tầng>/<Name>`, `Core/<Họ>/<Name>`, `Modules/<Module>/<Name>`.
- [ ] **Co-located Tests**: Test nằm trực tiếp cùng cấp trong component folder đơn lẻ hoặc trong `__tests__/` của multi-component feature/organism?
- [ ] **Đa ngôn ngữ 100%**: Sử dụng `useTranslation` có fallback tiếng Việt và đồng bộ VI/EN?
- [ ] **No Blue Mandate**: Tuyệt đối không còn class `blue-*` nào trong giao diện?
- [ ] **A11y cho primitive/control (`prefer`)**: control tương tác thấy được focus bàn phím (`focus-visible:ring-*`, không thêm `outline-none` mà thiếu thay thế); nút chỉ có icon có `aria-label` qua `t()`; overlay (Dialog/Sheet/Drawer) có Title (`sr-only` nếu ẩn); field lỗi có `aria-invalid` và `aria-describedby` trỏ tới text lỗi; animation có `motion-reduce:*` khi chuyển động lớn?
- [ ] **Mobile-First & Công Thái Học Di Động**:
  - [ ] Viết CSS Mobile-First: Style gốc cho Mobile, dùng `sm:`, `md:`, `lg:` để mở rộng lên Desktop.
  - [ ] Touch target $\ge 44 \times 44\text{px}$ cho tất cả button, icon tap, interactive controls.
  - [ ] Input font-size $\ge 16\text{px}$ (`text-base sm:text-sm`) chống iOS auto-zoom khi focus.
  - [ ] Xử lý Safe Area insets (`env(safe-area-inset-top/bottom)`) tại Header, Bottom Nav, Sticky Footer.
  - [ ] Không có overflow tràn ngang do hardcoded fixed width lớn.
  - [ ] Nút hành động chính ưu tiên ghim ở nửa dưới màn hình (Thumb Zone).
- [ ] **Type Check & Tests**: `bun run type:check` 0 lỗi, unit tests pass 100% và `bun run build-storybook` thành công?

> [!NOTE]
> CSS toàn cục (`src/styles/base.css` và khối `@layer utilities` trong `src/index.css`) đang đặt `outline: none !important` và `--tw-ring-shadow: 0 0 #0000 !important` cho `:focus`/`:focus-visible`/`:focus-within`/`:active`. Theo cascade CSS, các class `focus-visible:ring-*` có thể không hiển thị. Khi làm việc về focus/a11y, kiểm tra thực tế bằng phím Tab trong trình duyệt thay vì tin vào class, và không giả định ring đang hoạt động.
