# Module Tri Thức: Bảng Chuẩn V2 (`V2StandardTable`) - `erp-web`

Bản V2 của bảng chuẩn trong [`table-rules.md`](table-rules.md), **khớp `variant="spreadsheet"` của V1** và viết lại theo kiến trúc V2: mọi file < 180 LoC, không `blue-*`, 100% i18n VI/EN (`v2.table.*`), platform split desktop/mobile, test co-located, stories. **Không import `@/shared/*` của V1**; chỉ dùng `@/core/config/appStore` (qua `useV2Translation`).

## 1. Cây file (đúng 5 tầng, import một chiều)

```
src/v2/shared/
├── ui/{table,checkbox,input}/            Primitive shadcn (folder-per-component)
├── types/v2-table.ts                     Enums, V2TableQuery, V2FetchOptions, V2RowAction(Group), hằng số
├── utils/v2TableFormat.ts                getDefaultPageSize, normalizePageSize, formatCompositeFilterValue, format số/tiền
├── locales/{vi,en}.table.ts              Nhóm key v2.table.* (gắn vào vi.ts / en.ts)
└── components/
    ├── atoms/
    │   ├── v2-page-button/               Nút số trang 28px, active = primary, aria-current
    │   ├── v2-table-date-cell/           Ngày + giờ 2 dòng (thuần hiển thị)
    │   ├── v2-table-filter-button/       Nút Lọc + badge số cột đang lọc (dùng V2ToolbarIconButton)
    │   ├── v2-toolbar-icon-button/       NGUỒN DUY NHẤT cho nút icon toolbar: outline h-8 w-8, label = aria-label + title, active, badge
    │   └── v2-filter-chip/               Chip "Cột: tóm tắt" + ✕
    ├── molecules/
    │   ├── v2-table-pagination/          Kiểu V1: "Hiển thị [n▾] hàng/trang", a–b / total, ‹ 1 … 5 … N ›
    │   ├── v2-column-toggle/             Ẩn/hiện, kéo thả (@dnd-kit, có bàn phím), Khôi phục
    │   ├── v2-column-header-filter/      Trigger + popup kiểu V1; .options (thuần), .operator, .date-slot, .sort, .panel, .hook
    │   ├── v2-table-row-actions/         Hover pill + menu chuột phải + V2RowActionList dùng chung
    │   ├── v2-table-text/                V2TableText (text link `onTextClick`, copy, tooltip, detail/drawer; icon đặt sau text)
    │   ├── v2-tab-panel/                 V2TabPanel (lazy + keepAlive), V2PageTabs.context, useV2ToolbarPortal (slot header)
    │   ├── v2-split-button/              Nút chính + chevron; menu bơm qua renderMenu (molecule không import molecule)
    │   ├── v2-table-selection-chip/      ☑ (N) ▾ ✕; menu bơm qua renderMenu
    │   ├── v2-view-mode-combobox/        Trigger + popover: nhóm lọc `filterGroup` (trên) và danh sách chế độ xem (dưới), chỉ UI, không lưu
    │   ├── v2-filter-card/               Card thu gọn/mở cho một cột (icon theo kiểu dữ liệu, chấm active) cho hộp thoại; `V2FilterRow` là dòng phẳng cho drawer (tên, giá trị đang lọc, nút ✕). children chỉ render khi mở
    │   └── v2-filter-column-search/      Ô tìm cột cần lọc (dùng chung panel lọc và editor trong hộp thoại)
    ├── organisms/v2-standard-table/
    │   V2StandardTable.tsx               Switcher theo useViewport
    │   .desktop.tsx / .mobile.tsx        Bảng spreadsheet / danh sách card
    │   .controller.hook.ts               State + view + selection dùng chung hai bản
    │   .state.hook.ts / .preferences.hook.ts / .view.hook.ts / .scroll.hook.ts / .menu.hook.ts
    │   .options.hook.ts + .filter.hook.ts  Truy vấn options (React Query) cho cột đang mở popup
    │   .toolbar.tsx / .toolbar.cluster.tsx / .toolbar.hook.ts   Cụm nút (portal lên slot header hoặc inline), cột + fullscreen + slot
    │   .toolbar.type.ts                  V2TableToolbarConfig, V2ViewPreset(State/Storage), V2TableFilterPanelConfig
    │   .viewmodes.tsx / .viewdialog.tsx  Combobox + hộp thoại tạo/sửa view + ConfirmModal xóa (organism, không ở molecule)
    │   hooks/.views.hook.ts / .views.sync.hook.ts / .views.dialog.hook.ts   Trạng thái view tùy chỉnh, đồng bộ storage, trạng thái hộp thoại
    │   .fullscreen.hook.ts               Bật/tắt fullscreen (ESC thoát)
    │   .grid.tsx                         Phần <table> (colgroup + header + body)
    │   filterpanel/filterdrawer/ (V2TableFilterDrawer, .filters-tab, .views-tab, .presets, .inline-forms, .actions, .ui.hook) / .filterrows.tsx / .valuelabels.hook.ts / .filterpanel.hook.ts   Drawer lọc một cột: dòng = V2FilterRow + V2ColumnFilterCompactPanel, mở dòng nào truy vấn options dòng đó
    │   .hook.tsx                         useV2TableColumns (STT, cột chọn, cột dữ liệu TanStack)
    │   v2TableFilter / v2TableEvaluate / v2TableClient / v2TableData / v2TableQuery / v2ColumnPreferences
    │   v2HeaderFilterBuilder.ts          headerFilter(label), .date, .amount, .qty, .select
    │   .mock.tsx / .mock-server.ts / .stories.tsx / .variants.stories.tsx / .toolbar.stories.tsx
    └── templates/v2-module-page/               Khung trang `V2ModulePage`: `V2PageHeader` (icon, tiêu đề, mô tả, slot toolbar theo tab, actions) + tab (`kind`: `list` dựng `V2StandardTable`, `dashboard` render nội dung) + vùng nội dung full-height (`V2Stack`)
```

Quy tắc tầng đã áp dụng (theo `erp-ui-structure`):
- Molecule **không import molecule khác**: popup dùng primitive `shared/ui` (`Popover`) và `V2Button` (atom) thay vì `V2Popover`/`V2Dropdown`.
- Molecule **0% API**: `V2ColumnHeaderFilter` nhận `optionsState` qua props; hook React Query nằm ở organism (`hooks/V2StandardTable.options.hook.ts`) và chỉ truy vấn cột đang mở popup.
- Không dùng `<button>` thuần trong code bảng: dùng `V2Button`.
- Hook/logic chỉ organism dùng nằm cạnh organism; chỉ enums/types và `v2TableFormat` ở `shared/`.

## 2. Cách dùng

```tsx
const columns = useMemo<V2Column<Order>[]>(() => [
  { key: "code", ...headerFilter("Mã", { showBlankOption: true }), size: 190,
    cell: (row) => <V2TableText text={row.code} enableCopy onDetailClick={() => open(row)} /> },
  { key: "status", ...headerFilter.select("Trạng thái", STATUS_OPTIONS), align: TableColumnAlign.CENTER, cell: ... },
  { key: "amount", ...headerFilter.amount("Thành tiền"), align: TableColumnAlign.RIGHT, cell: ... },
  { key: "createdAt", ...headerFilter.date("Ngày tạo"), align: TableColumnAlign.RIGHT,
    cell: (row) => <V2TableDateCell date={row.createdAt} /> },
], []);

<V2StandardTable
  tableId="orders-list"                     // bắt buộc, duy nhất: khóa lưu cấu hình cột
  columns={columns} items={data.items} total={data.total} loading={isFetching}
  getRowKey={(row) => row.id}
  fetchOptions={getColumnOptions}           // server mode: trả { items, total, next }
  initialQuery={initialQuery}               // createInitialQuery() (chỉ đọc lúc mount)
  onQueryChange={setQuery}                  // page/pageSize/sorts/columnFilters/columnSearch/columnOperators/dateRanges
  rowActions={rowActions}                   // useCallback; nhóm TRA CỨU rồi THAO TÁC
  onRowClick={openDetail}                   // tùy chọn, chỉ bản desktop; bỏ qua khi bấm button/a/input/V2CopyButton hoặc kéo/đang bôi đen text (không dùng chung với selectOnRowClick)
  className="min-h-0 flex-1"
/>
```

- Bảng **không tự fetch**: consumer dùng `useQuery` với `queryKey` chứa `query` (và `placeholderData: keepPreviousData`).
- `mode="client"`: truyền toàn bộ `items`, bảng tự lọc, sắp xếp, phân trang (`total` bị bỏ qua). Options header lấy từ chính dữ liệu.
- `headerFilter.select(label, options)`: danh sách option tĩnh (enum), không gọi `fetchOptions`.
- `linkedSelect` (2026-12-22, KINDU-5811) trong option thứ hai của `headerFilter.*`: `{ filterKey, placeholder, options }` thêm một ô chọn một giá trị ngay dưới phần sắp xếp của popover cột (`V2HeaderChoiceDropdown`, có "Tất cả"). Chọn thì ghi `columnFilters[filterKey] = [value]` (khóa phụ, khác khóa cột) và đóng popover; API tự diễn giải khóa đó (ví dụ `receivableStatus` của `cases-garage`). Nút lọc của cột sáng khi khóa phụ có giá trị, chip lọc của cột ghi kèm nhãn lựa chọn, và "Xóa lọc cột" / gỡ chip xóa luôn khóa phụ (`state.clearColumn(key, ...linkedFilterKeys(column))`, helper ở `utils/v2LinkedFilter.ts`). Chỉ có tác dụng ở `mode="server"`; bảng client không lọc theo khóa phụ.
  - `linkedSelect.multiple: true` (2026-12-22, KINDU-5837): ô chọn thành danh sách có ô tick (`V2HeaderMultiChoiceDropdown`, file `V2ColumnHeaderFilter.linked.tsx`; mỗi dòng là atom `V2CheckboxRow`, bấm nhãn hay ô tick đều tick một lần). Tick hoặc bỏ tick gọi `onLinkedChange(values)` ngay, giữ thứ tự của `options`, menu và popover cột không đóng; có "Bỏ chọn tất cả" (`v2.table.linkedClearAll`). Nút mở menu hiện nhãn các nhóm đã chọn; chip lọc ghép nhãn bằng dấu phẩy (`linkedFilterLabel`). Không đặt `multiple` thì giữ kiểu chọn một và đóng popover.
- Cột không có `filter` thì không có popover lọc/sắp xếp và không tham gia lọc client.
- Đặt bảng trong `V2ModulePage` (title, tabs, actions) để trang có khung full-height và sticky header hoạt động. Bảng của tab `list` được khung dựng tự động từ `table` và `data`.

### Cụm nút toolbar (`toolbar`) và slot theo tab

- Có slot header (`V2ModulePage`) thì toolbar luôn portal lên header: có `toolbar` thì là cụm đầy đủ; không có `toolbar` thì chỉ portal trạng thái chọn/lọc và nút "Tùy chỉnh cột" (cùng hàng với nút header). Fullscreen hoặc không có slot thì render inline dưới header.
- Tooltip trong cụm toolbar (2026-12-22, KINDU-5857): nút có chữ chỉ mở tooltip khi chữ bị cắt "…", dùng `useEllipsisTooltip` (`atoms/v2-tooltip`). Trigger `V2ViewModeCombobox` (Chế độ xem / Bộ lọc, `max-w-56`) và từng dòng trong menu (`V2ViewModeOption`, tooltip bên phải, không mở khi focus) theo quy tắc này. Nút chỉ có icon (`V2ToolbarIconButton`, X của chip lọc/chọn, chip "(n)") giữ tooltip luôn hiện, vì đó là nhãn duy nhất. Muốn thêm nút có chữ vào toolbar thì gắn `ref={ellipsis.targetRef}`, `open`/`onOpenChange` của hook vào `AppTooltip`, nội dung `ellipsis.truncatedText ?? label`.

```tsx
<V2ModulePage
  title="Danh sách"
  tabs={[
    { key: "overview", label: "Tổng quan", kind: "dashboard", content: <Dashboard /> },
    {
      key: "in", label: "Danh sách", kind: "list",
      table: {
        tableId: "in", columns, getRowKey,
        toolbar: {
          filterGroup: { title, items, activeKey, onChange, allKey }, // Tất cả / Mới / ... (nằm trong popover chế độ xem)
          viewModes: { items, activeKey, onSelect },                // Tổng quan ▾ (tạo/sửa/xóa tùy chỉnh do bảng lo)
          bulkActions: [/* V2DropdownGroup[] cho chip (N) */],
          filterPanel: { defaultOpen: false, extraContent: <PageFilters /> },   // panel lọc bên phải
          onRefresh, enableFullscreen: true,
          create: { label: "Đồng bộ", icon, onClick, actions },     // split button
        },
      },
      data: { items, total, loading, onQueryChange },
    },
  ]}
  activeTab={tab}
  onTabChange={setTab}
  tabVariant="page"
/>
```

- Template tạo **một slot ở header cho mỗi tab**; chỉ slot của tab đang active hiển thị. Bảng trong `V2TabPanel` portal toolbar vào slot của tab mình, nên bảng giữ toàn bộ chiều cao.
- Toolbar rơi về **inline** khi: bảng ngoài template/`V2TabPanel`, template `hideHeader`, đang fullscreen, hoặc mobile. Không truyền `toolbar` thì giao diện cũ (cột + "Xóa lọc").
- `V2TabPanel`: `lazy` (mount khi mở lần đầu) + `keepAlive` (giữ mounted, ẩn bằng CSS), mặc định cả hai. Thay `mountedViewsRef` thủ công.
- Layering: context + hook portal ở L2 (`v2-tab-panel`); template (L4) cung cấp, bảng (L3) tiêu thụ. **Không import template từ organism.**
- Mobile bỏ `viewModes`, fullscreen, cấu hình cột, panel lọc.
- **Thứ tự nút toolbar chuẩn (từ trái qua phải)**:
  `[Chế độ xem / viewModes]` ➔ `[Chip chọn hàng loạt]` ➔ `[Xóa bộ lọc]` ➔ **`[Tùy chỉnh cột (V2ColumnToggle)]`** ➔ **`[Bộ lọc (V2TableFilterButton)]`** ➔ `[Toàn màn hình]` ➔ `[Làm mới (V2ToolbarIconButton)]` ➔ `[Hành động chính (V2SplitButton)]`.
  Quy chuẩn: **Nút Cột luôn đứng TRƯỚC nút Bộ lọc**.
- **Nút icon toolbar luôn dùng `V2ToolbarIconButton`** (Lọc, Cột, Toàn màn hình, Làm mới); không tự viết `V2Button` icon mới cho cụm này.
- **Drawer lọc** (`toolbar.filterPanel`, KINDU-6661): `V2StandardDrawer` `ONE_COLUMN` cỡ `SM`, tiêu đề "Bộ lọc (n)", bảng phía sau vẫn thấy. Tab **Bộ lọc | Chế độ xem** (tab sau chỉ có khi bật `tableSettings`).
  - **Danh sách phẳng**: mỗi cột có `filter` + nguồn options là một `V2FilterRow`, xếp theo thứ tự cột người dùng đang thấy (`sortColumnsByKeys`). Không gom theo kiểu dữ liệu, không lồng `DrawerSection`, không có hàng chip "Đang lọc"; dòng đang lọc không nhảy lên đầu. Giá trị hiện trên dòng lấy từ `buildActiveFilterChips`; `useV2FilterValueLabels` đổi mã sang nhãn ("Nháp", không phải `DRAFT`) kể cả khi dòng chưa mở. ✕ trên dòng = `clearColumn` kèm `linkedFilterKeys`.
  - **Thân dòng** (`V2ColumnFilterCompactPanel`, ghi thẳng vào nháp): chữ và trạng thái hiện danh sách giá trị, toán tử gập trong "Điều kiện khác"; số hiện so sánh trước, danh sách gập; ngày giữ chọn nhanh. Phần gập có điều kiện thì tự mở. Sắp xếp trên máy tính là nút `V2ColumnSortToggle` nằm ngay trên dòng (`action` của `V2FilterRow`, KINDU-6672): bấm lần lượt tăng, giảm, bỏ; một cột một lúc; chờ Áp dụng; ✕ và Xóa tất cả không gỡ sắp xếp. Mobile (`showSort`) đặt sắp xếp trong thân dòng. Popup tiêu đề cột vẫn dùng `V2ColumnHeaderFilterPanel`.
  - **Bộ lọc đã lưu**: hàng "Đã lưu", ẩn khi trống. Bấm là áp dụng ngay, bấm lại để bỏ; Sửa và Xóa trong menu ba chấm. Hộp thoại sửa, xóa do `V2TableViewModes` giữ và luôn được gắn, kể cả bảng không có `viewModes` hay `filterGroup`.
  - **Nháp**: `useV2FilterDrawerDraft` nạp lại khi mở và khi điều kiện của bảng đổi trong lúc đang mở, để "Áp dụng" không ghi đè bộ lọc vừa chọn.
  - **Footer**: Xóa tất cả, Lưu bộ lọc (khóa khi chưa có điều kiện hoặc đủ 50), Áp dụng. `extraContent` cho bộ lọc riêng của trang.
  - **Mobile**: `V2TableSearchFilterSheet` dùng cùng `V2TableFiltersTab` với `showSort` và `touch` (dòng 44px).

## 3. Quy tắc cố định (giữ khi sửa)

**Giao diện spreadsheet (đã đo trên Storybook, khớp V1):**
- `<table>`: `table-fixed border-collapse border-spacing-0 text-xs`; kẻ ô dọc `border-r border-border` ở **mọi** `th`/`td`.
- Header: thead dính (`sticky top-0 z-20`) nền kính mờ `--table-header-bg` + `blur(16px) saturate(200%)`, hàng `h-8` (32px), chữ `text-[11px] font-semibold uppercase tracking-[0.05em] text-muted-fg`.
- Dòng thân: `h-[38px]`, `border-b border-[var(--border-light)]`, hover `bg-surface-hover`, chọn `bg-muted`, menu chuột phải `bg-primary/[0.04]`.
- Khung: `rounded-xl border border-border/60 bg-surface overflow-auto` kèm bóng cuộn trên/dưới (`useV2TableScroll`). **Không bọc thêm border ngoài bảng.**
- Cột STT `__index` và cột chọn `__selection` rộng 40px, không resize; STT **bắt đầu từ 1 trên mọi trang**.
- Cột đệm cuối (116px) hấp thụ phần dư và chứa hover pill (`sticky right-0 z-20 pointer-events-none`, pill `pointer-events-auto`).
- Chỉ có một giao diện (spreadsheet), không có prop `variant`.

**Phân trang (khớp `TablePagination` V1 trên desktop; Bottom Sheet trên mobile):**
- Nằm **ngoài khung bảng**, `mt-2 shrink-0`. Hỗ trợ enum `V2TablePaginationVariant` (`AUTO` / `DESKTOP` / `MOBILE`).
- **Desktop**: Trái: "Hiển thị [20▾] hàng/trang" (chọn số dòng bằng `ui/popover`, dấu check ở giá trị hiện tại, mốc `[20,50,100,200]`). Giữa: `a–b / total` (ẩn dưới 480px). Phải: `‹ 1 … 4 [5] 6 … N ›` bằng `V2PageButton`.
- **Mobile**: Thanh compact 1 dòng gồm Prev / Trigger Pill (`Trang X / Y • a–b / total`) / Next (`V2Button` cao `h-11`); chạm Trigger mở `V2BottomSheet` chọn số dòng/trang, nhảy Trang đầu/Trang cuối, lưới chọn trang (khi `totalPages > 20`, tự chia cụm **Range Chips** `1–20`, `21–40`… kèm ô nhập `V2Input` `V2Size.LG` nhảy thẳng tới trang). Thanh tìm kiếm và bộ lọc mobile (`V2StandardTableMobileToolbar`) gom chung vào `V2TableSearchFilterSheet` (`V2BottomSheet`); thanh tab trang (`TabBarPageView` của `V2TabBar`) trên mobile mở `TabBarPageViewSheet`.
- Cửa sổ trang do `getPageWindow(page, totalPages, 5)` (thuật toán V1: trang đầu/cuối kèm `…`).
- Mặc định page size theo `innerHeight` (< 900 → 20, ≥ 900 → 50).

**Filter header (khớp `TableColumnHeaderFilter` V1):**
- Trigger: nhãn + icon `ListFilter` ẩn đến khi hover; active: màu primary + chấm ping; sort hiện icon theo `valueType` (`ArrowDownAZ`/`ArrowUpAZ` chữ, `ArrowDown01`/`ArrowUp10` số, `ArrowUpNarrowWide`/`ArrowDownWideNarrow` ngày); mở popup thì `bg-muted`.
- Popup kính mờ `blur(24px) saturate(200%)`, `rounded-xl`, w-64 (w-72 cho cột ngày). Thứ tự: Sắp xếp (`V2ColumnHeaderSortBar`: segmented `divide-x` 1 lớp viền `border-border`, nhãn/icon theo `valueType`, nút `X` bỏ sắp xếp cao `h-8` bằng cụm sort, bấm là áp dụng và đóng) → Tìm kiếm → Danh sách chọn (`max-h-48`, infinite scroll theo `next`) → "Bộ lọc nâng cao" (toán tử) → footer `Xóa bộ lọc` / `Áp dụng`.
- **Mô hình chờ**: tick option, toán tử và ô tìm kiếm chỉ commit khi bấm Áp dụng hoặc Enter; đóng popup không Áp dụng thì bỏ thay đổi (panel chỉ mount khi mở nên tự khởi tạo lại). Áp dụng chỉ phát các giá trị thực sự đổi. Ô tìm kiếm chỉ thu hẹp danh sách options (debounce 300ms); `columnSearch` (lọc dòng) commit khi Áp dụng.
- "(Chọn tất cả đang hiển thị)" khi chưa gõ; "(Chọn tất cả kết quả tìm kiếm)" khi có từ khóa, lưu `["__ALL_MATCHING__", keyword]` và tự đồng bộ keyword mới (keyword rỗng thì bỏ chọn). `__BLANK__` hiển thị `(Trống)`. Không để lộ `:::`.
- Cột ngày: chỉ sắp xếp + khoảng ngày (nhóm "Chọn nhanh" lưới `2×3` gồm `Hôm nay`, `Hôm qua`, `7 ngày qua`, `30 ngày qua`, `Tháng này`, `Tháng trước` có highlight active preset + từ/đến + nút `Xóa bộ lọc` inline), áp dụng ngay, không footer.
- Hỗ trợ `"..."` (khớp chính xác) và `;` (OR) trong tìm kiếm.

**Dữ liệu và trạng thái:**
- Hai nút nhanh của hover pill = **mục đầu của hai nhóm đầu** (TRA CỨU → Xem chi tiết, THAO TÁC → Chỉnh sửa); chỉ có một nhóm thì lấy hai mục đầu của nhóm đó. Có thể dùng `onRowClick` trên `V2StandardTable` để mở chi tiết (chỉ khi không bật `selectOnRowClick`; `V2TableRow` tự chặn khi bấm nút/link/checkbox/copy hoặc đang bôi đen/kéo chọn text).
- Không có sort mặc định ở UI (`sorts: []`). Đổi filter, sort, pageSize luôn về trang 1. `resetAll` xóa filter nhưng giữ sort và pageSize.
- `activeFilterCount` đếm theo **cột**; nút "Xóa bộ lọc (N)" chỉ hiện khi N > 0.
- Lưu cột qua adapter `V2ColumnPreferencesStorage { load, save, clear }`, mặc định `localStorageColumnPreferences` (khóa `erp_v2_table_prefs:<tableId>`, có try/catch). Resize dùng `columnResizeMode: "onEnd"`. Không ẩn cột cuối cùng còn hiển thị; cột `enableHiding: false` luôn hiện.
- Dưới 768px (`useViewport().isMobile`) bảng thành card list (cột đầu = tiêu đề, cột hai = phụ đề, còn lại = meta, chỉnh bằng `mobileSlot`). Mobile không có header filter và tùy chỉnh cột.
- Hiệu năng: `columns`, `rowActions`, `getRowClassName` nên được memo/`useCallback`; row được `React.memo`.

**Chiều cao và sticky header:**
- Bảng gốc có `h-full min-h-0`; container cuộn là `flex-1 overflow-auto`. Sticky header chỉ hoạt động khi cha có chiều cao xác định. Dùng `V2ModulePage` (vùng nội dung `flex-1 min-h-0`) hoặc cha có `h-...`/`max-h-...` (qua `containerClassName`). Trong Storybook, decorator chung thêm `p-6` nên bọc story bằng `h-[calc(100vh-3rem)]`.

## 4. Chưa làm (đợt sau)

đồng bộ view tùy chỉnh lên backend (hiện lưu localStorage), lưu filter/sort/tìm kiếm vào view, filter panel dạng popover cho mobile, header filter trên mobile, đồng bộ cấu hình cột lên backend (`core_user_preferences`), bảng nhúng trong `V2StandardDrawer`. Chưa migrate trang V1 nào.

## 5. Kiểm thử

- Unit/integration co-located bằng vitest + testing-library (`bunx vitest run src/v2/shared/components/organisms/v2-standard-table`).
- Test component dùng `.fixture.tsx` (có ở organism và `v2-column-header-filter`) (dữ liệu, `renderTable`, mock viewport) và bọc `QueryClientProvider`.
- Stories: `V2/Organisms/V2StandardTable` (ServerSide, ClientSide, WithSelection, Empty, Loading), `.../Variants` (MobileCards, CustomColumnStorage), `.../Toolbar` (WithFullToolbar, WithFilterPanel, FilterPanelWithExtraContent). Mọi thành phần con đều có story riêng (V2ColumnToggle, V2ColumnHeaderFilter, V2TablePagination, V2TableRowActions, V2TableText, V2PageButton, V2TableDateCell, V2TabBar, V2ToolbarIconButton, V2FilterChip/Card/Panel...). `storyCoverage.test.ts` chặn thành phần V2 mới thiếu story (allowlist chỉ còn 6 molecule drawer) và `Components/Templates/V2ModulePage` (ListAndDashboard, ListOnly). Story phải có decorator `QueryClientProvider` vì preview chung không có.
- Gate: `grep -rn "blue-" src/v2/`, không file > 250 LoC, file > 180 LoC phải có kế hoạch tách (trừ 3 file có sẵn của `v2-standard-drawer`), `grep -rn 'from "@/shared' src/v2/` rỗng, không molecule import molecule, không `<button` thuần trong code bảng.

## Tái sử dụng atom/molecule trong V2StandardTable

- Chữ trong toolbar, header, empty state và nhãn lọc dùng `V2Text` (atom) thay cho `<span>`/`<p>` thuần; giữ class cũ bằng `className` để không đổi giao diện.
- Vạch ngăn toolbar dùng atom `V2Divider` (`orientation="vertical"` mặc định).
- Ô chọn dòng/chọn tất cả (desktop header, desktop cell, mobile card) dùng molecule `V2TableSelectCheckbox` (nhận `checked: boolean | "indeterminate"`, `aria-label` bắt buộc do bên gọi truyền i18n). Checkbox dùng style chuẩn V1 sắc nét: `rounded-[4px]`, viền mờ `border-border`, nền `bg-surface`, chỉ khi checked/indeterminate mới lên `bg-primary`, và hiện icon `Minus` khi indeterminate.
- Không thay `<table>` trong `grid/V2StandardTable.grid.tsx` bằng primitive `Table` của `shared/ui`: primitive bọc thêm `div.overflow-auto`, làm mất sticky header.

- Tooltip của ô bị cắt chữ (`body/V2StandardTable.data-cell.hook.ts` + `.tooltip.tsx`) đặt bên trong `<td>` và trỏ anchor vào `<td>`. Không bọc `<td>` bằng `AppTooltip` theo điều kiện: cây React đổi sẽ dựng lại cả ô, nút hoặc popover đang bấm trong ô bị gỡ giữa chừng.

## 6. V2SubtotalSummaryCell (molecule `v2-subtotal-summary-cell/`)

- Props: `variant: "qty" | "amount" | "count" | "label"`, `pageValue`, `totalValue`, `label`, `page`, `totalPages`, `cumulativeValue`, `displayMode: "page" | "total"`, `metricTitle`, `unit`, `locale`.
- Trực quan: Ô số có **gạch chân nét đứt** (`border-b border-dashed border-current/40`) kèm **icon `Info` (`ⓘ`)** báo hiệu popover; ô `label` hiển thị nhãn (mặc định "Tổng cộng:") kèm icon `Info` (`ⓘ`), hover mở popover xem chi tiết số dòng.
- Mở popover bằng hover (delay 120ms mở, 180ms đóng), focus, click; Esc đóng. Popover chỉ để xem nên bắt buộc giữ `disableAutoFocus` của `V2Popover`: focus trigger là mở, nên nếu trả focus về trigger khi đóng thì popover mở/đóng lặp vô hạn, làm tắt mọi popover khác và kéo cuộn ngang. Logic nằm ở `V2SubtotalSummaryCell.hook.ts`; hàm thuần (tỷ lệ, lũy kế, định dạng) ở `V2SubtotalSummaryCell.utils.ts`.
- Chỉ là UI, nhận số liệu qua props, không gọi API.

## 7. Hàng tổng (summary row) của V2StandardTable

- Khai báo trên cột: `V2Column.summary = { variant: "qty" | "amount" | "count" | "label", label?, accessor?, total?, metricTitle?, unit? }`. Cột có `variant: "label"` hiển thị ô `Tổng cộng: ⓘ` mở popover số dòng; các cột có `variant` số hiển thị giá trị tương ứng; cột không có `summary` để ô trống.
- Cần hai số trong một ô tổng (ví dụ tổng phải thu và còn phải thu): khai `summary.secondary = { apiKey, label, accessor? }`. Khung tự gửi `apiKey` trong `summary_keys` và gắn số API trả về; khác 0 thì tô `text-warning`. `label` đã dịch ở nơi gọi.
- Desktop only: hàng tổng là `<tfoot>` cuối bảng (`summary/V2StandardTable.summary.row.tsx`), dùng `V2SubtotalSummaryCell`. Mobile không render.
- Ô của hàng tổng `sticky bottom-0` với nền kính `V2_GLASS_SURFACE_CLASS` (cùng nền và `backdrop-blur-[16px]` với header, hằng số định nghĩa trong `V2StandardTable.header.tsx`): bảng ngắn thì hàng tổng nằm sát dòng cuối, bảng phải cuộn thì dính đáy vùng cuộn và dòng bên dưới mờ qua nền kính.
- Popover của ô tổng (`V2SubtotalSummaryCell`) rộng 320px, giữ glass/blur; nhãn `truncate`, giá trị `shrink-0 whitespace-nowrap` để không tràn.
- Giá trị (`summary/V2StandardTable.summary.ts` + `summary/V2StandardTable.summary.hook.ts`):
  - `mode="client"`: tự tính từ toàn bộ dòng đã lọc/sắp xếp (subtotal trang, lũy kế, tổng).
  - `mode="server"`: ưu tiên số của API (`summary.total`, `summary.pageSubtotal`, `summary.cumulative`); thiếu số thì bảng tự tính (subtotal cộng từ `items`; lũy kế tích lũy theo các trang đã xem, reset khi đổi filter/sort/pageSize, trang chưa đi qua thì không có lũy kế). `null` từ API hiển thị "—".
- **Hợp đồng server (`summary_keys`)**: `V2ModuleListTab` lấy key từ mọi cột có `summary` (trừ `variant: "label"`) và gắn vào `query.summaryKeys` khi gọi `tab.useData`. API client gọi `toSummaryKeysParam(query)` (`shared/utils/toSummaryKeysParam.ts`), không tự ghép chuỗi. Response: `summaries[key] = { total, pageSubtotal, cumulative }` hoặc `null` (`V2SummaryMetric`, `shared/types/v2-table.ts`). Không dùng số trơn như trước.
- Story: `V2StandardTable` → `WithSummary` (client), `WithSummaryServer`, `BenchmarkParity` (so khớp chuẩn mực V1); template → `V2ModulePage` → `ListAndDashboard`.

## 8. Tìm kiếm toàn cục, query trên URL và dữ liệu từ khung trang

- `V2TableQuery.search?: string` và `toolbar.search = { placeholder? }`: ô tìm kiếm (`V2SearchInput`, debounce 300ms, Enter/nút xóa áp dụng ngay) ở đầu cụm toolbar. Đổi tìm kiếm thì về trang 1; `resetAll` xóa luôn tìm kiếm. Chế độ `client` lọc theo giá trị mọi cột (dấu `;` nhiều từ khóa, `"..."` khớp chính xác); chế độ `server` chỉ báo `query.search`.
- Từ khóa và bộ lọc cột luôn áp dụng cùng lúc, bảng không tự xóa điều kiện nào (KINDU-6905). Có từ khóa thì ô tìm kiếm đổi viền màu chính.
- Ô tìm kiếm trên trang rộng cố định 160px (`sm:w-40`, mặc định của `V2SearchInput`), không giãn khi focus; dropdown cạnh hàng bộ lọc (tài khoản, kho) cũng `w-40` (KINDU-6990). Không đặt lại `sm:w-64` hay `focus-within:w-*`. Trong drawer, modal, trang điện thoại thì truyền `className="sm:w-full"`. Phím `Ctrl F` ghi trong tooltip, không có nhãn phím trong ô.
- `fetchOptions` nhận thêm `tableSearch` (từ khóa của bảng), tách khỏi `search` (chữ gõ trong popup). Module có API hỗ trợ thì chuyển tiếp để popup chỉ đưa ra giá trị nằm trong kết quả tìm; mẫu: `useGarageCasesListColumns.ts`. Hiện chỉ `cases-garage` có. API khác chưa nhận tham số này thì đừng gửi. Đổi từ khóa thì popup bỏ danh sách cũ, không giữ làm dữ liệu tạm.
- Bảng là uncontrolled: đồng bộ URL bằng `useV2TableUrlState` (truyền `initialQuery`, `onQueryChange`). Khi bảng nằm trong `V2ModulePage`, khung đã làm sẵn với tiền tố là khóa tab.
- Chế độ `server` với hàng tổng: hook trả `summaries` (metric theo key) trong `useData`, khung gắn vào `summary.total/pageSubtotal/cumulative` của cột. Không tự cộng dồn tổng ở FE khi API đã trả số.
- Bảng nhúng trong drawer: xem `v2-foundation` mục 5.

## 9. Playground trên Storybook (nguồn prop là type gốc)
- Story `Playground` (`playground/V2StandardTable.playground.stories.tsx`, `V2ModulePage.playground.stories.tsx`) chỉ khai báo control cho prop lấy từ `Pick<V2StandardTableProps<T>, ...>` / `Pick<V2ModulePageProps<T>, ...>`, nên tên prop không thể lệch khỏi type gốc.
- Options union lấy từ mảng runtime trong type gốc: `V2_TABLE_MODES` (`V2StandardTable.type.ts`) cho `mode`, `V2_MODULE_PAGE_TAB_VARIANTS` (`V2ModulePage.type.ts`) cho `tabVariant`. Đổi giá trị union thì sửa mảng này.
- Công tắc toolbar (`show<Key>`) suy ra từ `keyof V2TableToolbarConfig` qua `playground/V2StandardTable.playground.toolbar.tsx`; `DEMO_TOOLBAR` khai báo kiểu `Required<V2TableToolbarConfig>`, nên thêm key mới vào type gốc mà thiếu demo thì tsc báo lỗi.
- Công tắc `showSummary` gắn `summary` cho cột `amount`, giống story `With Summary`; ở `mode="server"` tổng lấy từ `GRAND_TOTAL`.
- Nhãn control trong Storybook trùng tên arg (không đặt `name` tiếng Việt): `showSummary`, `keepRows`, và các công tắc toolbar `show<Key>` (ví dụ `showFilterGroup`).
- Dữ liệu Playground đi qua React Query thật (client cũng có độ trễ 400ms). Công tắc `keepRows` ("Giữ dòng cũ khi tải"): bật thì khi đổi trang/làm mới bảng giữ dòng cũ (làm mờ); tắt thì hiện skeleton trong lúc chờ. Nút "Làm mới" của toolbar gọi `refetch` thật.
- Story `PlaygroundMobile` dùng `parameters.viewport.defaultViewport = "mobile1"` để xem nhánh mobile (thẻ).

## 10. Trạng thái tải và rỗng
- Khi `loading` và không có dòng: desktop hiện các dòng skeleton theo từng cột đang hiển thị (`V2TableSkeletonRows`, `skeleton/V2TableSkeletonRows.tsx`, dùng `V2Skeleton`); mobile hiện 3 thẻ skeleton (`V2TableSkeletonCards`). Chữ "Đang tải dữ liệu..." giữ dưới dạng `sr-only` với `role="status"` (chỉ một phần tử).
- Khi đang tải lại mà còn dòng: giữ dòng cũ, làm mờ (`opacity-60`), không chuyển sang skeleton.
- Khi không tải và không có dòng: không có điều kiện nào thì hiện `emptyLabel` (hoặc "Không có dữ liệu"). Có điều kiện thì hiện `V2TableEmptyNotice` (`empty/`, testid `v2-table-empty-notice`): liệt kê từ khóa, nhóm lọc nhanh (`filterGroup`) và từng bộ lọc cột, gỡ được từng cái. Bảng tự gắn, trang không phải khai gì.
  - Có từ khóa và đang lọc cột ngày thì có nút "Bỏ lọc <tên cột>". "Bỏ tất cả bộ lọc" gọi `state.clearFilters()`, giữ từ khóa và sắp xếp; khác với `resetAll` xóa cả từ khóa.


## 11. Cấu trúc thư mục (cập nhật, mỗi component một folder)
- Gốc: `V2StandardTable.tsx` (switcher), `V2StandardTable.type.ts`, `index.ts`, stories và test tổng.
- Component con, mỗi folder có `index.ts`: `desktop/`, `mobile/`, `header/`, `body/` (`V2StandardTable.body.tsx` + `V2StandardTable.row.tsx`), `grid/`, `toolbar/` (gồm cluster), `filterpanel/`, `summary/`, `skeleton/` (hai component một file).
- `hooks/`: hook state/cấu hình bảng. `utils/`: logic thuần (filter, sort, query, preferences). `mocks/`: dữ liệu demo và fixture test (không import từ production). `playground/`: story Playground và helper.
- Test co-located cạnh component; `mocks/V2StandardTable.table-harness.tsx` bọc bảng TanStack thật để test body/summary/skeleton. Fixture riêng cho chế độ xem: `mocks/V2StandardTable.views.fixture.ts` (`renderViews`).

## 12. Chế độ xem tùy chỉnh và nhóm lọc (đã thay pill tabs)

- **Pill tabs đã bỏ** (`toolbar.pillTabs` không còn). Nhóm lọc nhanh là `toolbar.filterGroup`, hiển thị trong popover chế độ xem dưới tiêu đề "Bộ lọc dữ liệu"; trigger ghép nhãn `"Tổng quan • Mới"` khi filter khác `allKey` (mặc định `"all"`). Chỉ có `filterGroup` (không có `viewModes`) thì trigger chỉ hiện nhãn filter.
- **Tạo/sửa/xóa do bảng lo**: `toolbar.viewModes` chỉ nhận `items` (view hệ thống, luôn coi là `isSystem`), `activeKey`, `onSelect`. View tùy chỉnh (tên + cột hiện/ẩn + thứ tự) lưu ở `V2ViewPresetStorage`, mặc định `v2ViewPresetStorage` (store `useV2TablePreferencesStore`, đồng bộ server qua `PATCH /api/v2/table-preferences/:tableId`; cách nạp về: mục 18). Prop `viewPresetStorage` để thay adapter.
- **Chọn view tùy chỉnh**: bảng gọi `prefs.applyView` (cột + thứ tự, bỏ key lạ, không để ẩn hết cột) rồi gọi `viewModes.onSelect(baseKey)`. `baseKey` là view hệ thống nền lúc tạo. Chọn view hệ thống: item trong `viewModes.items` có `columns` (`{ visibility, order }`) thì bảng áp tại chỗ rồi mới gọi `onSelect`; không có `columns` thì chỉ gọi `onSelect`, không đụng cột. View hệ thống mới nên khai báo `columns` thay cho cách trang tự ghi preferences rồi dựng lại bảng. Chưa lưu cấu hình cột thì truyền `preferencesStorage` trả cột mặc định của view (mẫu: `useGarageCaseTableViews`).
- **Nhớ lựa chọn**: bảng ghi `activeKey` (view đang chọn), `filterKey` (filter group) vào storage khi đổi, **không gọi callback lúc mount**. Consumer phải khôi phục state ban đầu bằng `readV2ViewState(tableId)` (`utils/v2ViewPresets.ts`) rồi đưa vào `filterGroup.activeKey` và `viewModes.activeKey`. Nếu consumer không làm vậy, bảng sẽ bỏ lựa chọn tùy chỉnh (vì `activeKey` không khớp `baseKey`).
- **Mobile**: `viewModes` bị bỏ, không có hộp thoại view; `filterGroup` vẫn dùng được và được nhớ.
- **Trang hóa đơn** (`src/v2/modules/finance-invoice`): hai bảng IN và OUT **mỗi bảng lưu view riêng** (theo `tableId` `invoice-shape-IN|OUT`, giống cách lưu cột). Trang khôi phục state ban đầu từ bảng IN. Một view tạo ở bảng IN sẽ không hiện ở bảng OUT. Dùng chung một khóa lưu cho cả hai sẽ làm hai bảng ghi đè dữ liệu của nhau.
- Hộp thoại (`V2ViewConfigDialog`): tên bắt buộc, không trùng (không phân biệt hoa thường), ít nhất 1 cột hiển thị (cột `canHide: false` luôn tính là hiển thị). Xóa view có `V2ConfirmModal` variant `danger`; xóa view đang chọn thì quay về view hệ thống đầu tiên.
- i18n: `v2.table.filterGroupTitle`, `viewModeSection`, `createViewTitle`, `editViewTitle`, `viewDeleteTitle`, `viewDeleteConfirm`, `viewNameLabel`, `viewNamePlaceholder`, `viewColumnsLabel`, `selectAllColumns`, `clearAllColumns`, `viewNameRequired`, `viewNameDuplicate`, `viewColumnsRequired` (vi + en). Nút Lưu/Hủy dùng `v2.common.save` / `v2.common.cancel`.

## 13. Bộ lọc tùy chỉnh (nút "Tạo bộ lọc mới" trong nhóm Bộ lọc có sẵn, desktop)

- **Snapshot**: `V2FilterPreset` = `{ key, label, groupKey?, query }`, `query` gồm `sort/q/cf/cs/co/dr` (cùng định dạng URL V2, bỏ `page`/`size`). Dùng `toPresetQuery` / `fromPresetQuery` (`utils/v2FilterPresets.ts`), không có serializer riêng.
- **Lưu**: trong `V2ViewPresetState.customFilters`, cùng object với chế độ xem nên đi chung một lần đồng bộ server (`views.customFilters`). Dữ liệu cũ không có trường này coi là rỗng. Giới hạn 50 (`V2_FILTER_PRESETS_MAX`, khớp `customFiltersMax` ở API). Limit query field 4000 ký tự ở API.
- **Hook**: `useV2FilterPresets` (`hooks/V2StandardTable.filterpresets.hook.ts`), nối trong `desktop/V2StandardTable.desktop.hook.ts`. Bộ lọc đang chọn được suy ra (so điều kiện hiện tại với snapshot và `groupKey` với bộ lọc gốc; bảng không có nhóm lọc thì chỉ so điều kiện), không lưu riêng. Có ô `filterPresets` trong `viewPresets`.
- **Chọn bộ lọc**: cùng `groupKey` thì `applyQuery` tại chỗ (`useV2TableState.applyQuery`: thay toàn bộ điều kiện + sort, về trang 1, giữ pageSize). Khác `groupKey` còn trong nhóm: ghi snapshot vào `utils/v2PendingFilterPreset.ts` rồi `filterGroup.onChange(groupKey)`; bảng mới đọc pending khi mount (và khi `filterGroup.activeKey` đổi) rồi áp. Không đi qua `filterGroup.onChange` cho điều kiện thường, vì trang xử lý key lạ như trạng thái.
- **Chỉ desktop**: mobile không có cụm toolbar nên không có mục này. Bộ lọc tùy chỉnh không đưa vào dialog "gắn Bộ lọc có sẵn" của chế độ xem.
- **Điều kiện được lưu**: lọc cột, tìm trong cột, toán tử, khoảng ngày, tìm kiếm chung, sắp xếp. Bộ lọc custom **bắt buộc có ít nhất một điều kiện** (`hasConditions`), nền chỉ là bối cảnh. Lý do: không có điều kiện thì mục custom trùng hệt mục có sẵn. Dialog báo "Thêm ít nhất một điều kiện lọc để lưu" ngay trong modal, sửa được tại chỗ. Bộ lọc cũ chỉ có nền vẫn hiện nhưng không bao giờ sáng (`findMatchingPreset` bỏ qua).
- **Một danh sách, chỉ một mục được chọn**: bộ lọc custom là mục thứ hai trong cùng `listbox` "Bộ lọc có sẵn" của `V2FilterGroupList` (prop `custom`), không có đường kẻ riêng. Mục có sẵn được chọn khi không có custom nào khớp; custom đang chọn thì mục có sẵn không được chọn. Bấm mục có sẵn khi đang ở custom: gọi `custom.onClear` (`filters.clearActive`) rồi mới `filterGroup.onChange`. `clearActive` đặt snapshot **rỗng** vào pending store rồi `applyQuery({})`; snapshot rỗng còn sót (bảng không dựng lại) được dọn sau một tick. Lý do phải có pending: đổi nhóm làm bảng dựng lại (`resetKey` đổi) và bảng mới đọc `initialQuery` từ URL, mà URL chỉ ghi qua `useEffect` nên chưa kịp xóa điều kiện cũ. Không có pending thì điều kiện của custom quay lại và bảng trống. Chọn lại custom khác nhóm đã dùng cùng cơ chế. Hàng custom có sửa/xóa khi hover (`V2ViewModeRowActions`, dùng chung với danh sách chế độ xem).
- **Dialog tạo/sửa** (`toolbar/V2StandardTable.filterdialog.tsx`, `V2FilterPresetDialog`): cùng bố cục với dialog chế độ xem. Thứ tự: tên (`V2PresetNameField`, tên bắt buộc và không trùng) → nền "Bộ lọc có sẵn" (`V2ViewFilterField`, chọn được) → editor điều kiện (`toolbar/V2StandardTable.filterdialog.editor.tsx`, `V2FilterPresetEditor`). Editor dùng `useV2TableState` làm bản nháp riêng (không đẩy lên bảng cho tới khi lưu) và `useV2HeaderFilters` cho nguồn options; hiển thị bằng `V2TableFilterCards`, drawer lọc dùng dòng phẳng `V2TableFilterRows`. Nút "Dùng điều kiện đang áp dụng" lấy điều kiện của bảng vào nháp; "Xóa điều kiện" đặt lại nháp. Sửa: nháp khởi tạo từ snapshot đã lưu. Không còn checkbox "Cập nhật theo điều kiện hiện tại".
- **Lưu**: `create` / `update` nhận `{ label, groupKey, query }` (`V2FilterPresetDraft`); `query` do `toPresetQuery(nháp)` sinh, không đọc điều kiện bảng ngầm.
- **Nút tạo**: "Tạo bộ lọc mới" và "Tạo chế độ xem mới" đều dùng `V2ViewModeCreateButton` (molecule `v2-view-mode-combobox/V2ViewModeCombobox.create.tsx`). Nút hiển thị ngắn "Tạo mới" (`v2.table.createNew`), `aria-label` và `title` là nhãn đầy đủ. Nút nằm **cùng hàng tiêu đề nhóm, căn phải** qua `V2ViewModeSectionHeader` (`V2ViewModeCombobox.header.tsx`): "BỘ LỌC CÓ SẴN" (`V2FilterGroupList` nhận `action`) và "CHẾ ĐỘ XEM". Nút tạo bộ lọc bị khóa khi đủ giới hạn. Nhãn trigger dùng tên bộ lọc khi đang khớp.
- **Chung card, chip, ô tìm cột**: `useV2FilterCardsState` (`filterpanel/V2StandardTable.filtercards.hook.ts`: một card mở một lúc vì mỗi lần mở card tải options của cột đó, ô tìm cột, cột hiển thị) được cả `useV2FilterPanel` và editor dùng. `V2TableFilterChips` (`filterpanel/V2StandardTable.filterchips.tsx`) là hàng chip; `V2FilterColumnSearch` (molecule `v2-filter-column-search/`) là ô tìm cột. Không viết lại các khối này trong màn khác.
- **Editor trong dialog**: danh sách card đặt trong `grid` có `max-h-[min(22rem,50vh)]` và cuộn. Không để card nằm trong vùng flex có chiều cao cố định, vì flex sẽ co card và cắt nội dung.
- **Hàng chọn dùng chung**: `V2ViewModeOption` (`V2ViewModeCombobox.option.tsx`) là dòng ✓ cho cả chế độ xem và bộ lọc; không viết lại `OptionButton`.
- **Nút "Bộ lọc (n)" trên toolbar**: chỉ mở được panel khi toolbar có `filterPanel` (ví dụ `filterPanel: {}`). Bảng procurement đã bật; bảng mới có điều kiện lọc mà thiếu `filterPanel` thì nút không làm gì.
- **Hằng số**: nhóm "Tất cả" là `V2_FILTER_GROUP_ALL_KEY` (`V2ViewModeCombobox.helper.ts`), không viết chuỗi `"all"` trần.
- **Tách action**: `createV2ViewActions` (`hooks/V2StandardTable.views.actions.hook.ts`) giữ logic chọn/sửa/lưu/xóa chế độ xem, để `views.hook.ts` dưới 180 dòng.
- i18n: `v2.table.createFilterPreset`, `filterPresetsSection`, `editFilterPreset`, `deleteFilterPreset`, `filterPresetCreateTitle` / `filterPresetEditTitle`, `filterPresetName*`, `filterPresetBase` đã xóa (nền dùng `viewFilterLabel`), `filterPresetConditions`, `filterPresetUseCurrent`, `filterPresetClearConditions`, `filterPresetEmpty`, `filterPresetDeleteTitle` / `filterPresetDeleteConfirm` (vi + en).

## 14. Hợp đồng response API v2 (list và column-options)

- List: `{ items, pagination: { page, pageSize, total, totalPages, next, previous }, summaries?, extraData? }`. Web đọc `res.pagination.total`, không đọc `total`/`totalPages` ở gốc. Kiểu dùng chung: `src/v2/shared/types/v2-pagination.ts` (`V2PaginationMeta`, `V2PaginatedResponse`).
- Column-options: `{ items, pagination }`. API client đổi sang kiểu bảng `V2FetchOptionsResult` (`items`, `total`, `next`) bằng `toFetchOptionsResult` (`src/v2/shared/utils/v2FetchOptionsAdapter.ts`); `V2StandardTable` không đổi.
- Dữ liệu phụ chung của list (ví dụ `unreadCount`) nằm trong `extraData`, đọc `res.extraData.<key>`; không chờ key phẳng ở gốc.
- Route API v2 là `/api/v2/<tên module>`; API client V1 đổi wire sang kiểu phẳng cũ bằng `fromPaginatedWire` / `fromColumnOptionsWire` (`src/shared/types/pagination.ts`).


## 15. Chọn dòng và tổng các dòng đã chọn (`selectionSummary`)

- Bật chọn dòng: `enableRowSelection` + `selectedKeys` / `onSelectionChange` (controlled, khuyến nghị khi cần reset theo filter) hoặc để bảng tự giữ state. Hỗ trợ **Shift+Click** chọn/bỏ chọn dải liên tục trên trang hiện tại (cả checkbox lẫn `selectOnRowClick`). `V2TableRow` dùng custom `React.memo` comparator (`areV2TableRowPropsEqual`) và `V2StandardTableMobileCard` dùng `React.memo` để tránh re-render các dòng không đổi trạng thái chọn. Khi bảng bật `enableRowSelection` và `selectedCount > 0`, context menu chuột phải tự động có nhóm **Thao tác hàng loạt** kèm mục **Bỏ chọn hàng loạt** (và ghép thêm `toolbar.bulkActions` nếu có).
- Desktop: chip "Đã chọn N · <chỉ số chính>" hiện ở status bar dưới cùng của app (footer, trước cụm tiện ích), không nằm trong bảng. Bảng đẩy tổng qua store `useV2SelectionSummaryStore` (`shared/stores/`) bằng `useV2PublishSelectionSummary`; `V2RightPanel` truyền `V2SelectionSummaryFooter` vào slot `selectionSlot` của `V2StatusBar`. Bảng ở tab ẩn (keepAlive) không đẩy tổng, nhờ `useV2TabPanelIsActive`.
- Mobile (không có status bar): chip hiện trên thanh phân trang của bảng.
- Chip hiện khi: có dòng được chọn, bảng có cột `summary` (trừ `label`), và `selectionSummary` không tắt.
- Bấm chip mở popover liệt kê mọi chỉ số của cột có `summary`, tính trên các dòng đã chọn. Tiêu đề và đơn vị lấy từ `summary.metricTitle` / `summary.unit`.
- Chỉ số chính trên chip: `selectionSummary: { primaryKey: "<key cột>" }`; không truyền thì lấy chỉ số đầu tiên. `selectionSummary={false}` tắt hẳn.
- Dòng đã chọn qua nhiều trang (chế độ `server`) được giữ trong cache theo `getRowKey` (hook `useV2SelectedRows`). Dòng chưa từng hiện trên trang nào thì không cộng được.
- Cột không có `summary` (ví dụ số phiếu, tuổi nợ tối đa) không xuất hiện trong popover. Muốn cột đó có mặt thì API phải trả tổng cho nó trong `summaries`; chỉ thêm `summary` ở web sẽ làm footer mất số.
- Thành phần: `summary/V2StandardTable.selectedSummary.ts` (tính tổng), `hooks/V2StandardTable.selectionSummary.ts` (cache dòng + model dùng chung), `hooks/V2StandardTable.selectionSummaryPublish.ts` (đẩy lên footer, desktop), molecule `v2-selection-summary/` (chip, popover, `V2SelectionSummaryFooter`), store `shared/stores/useV2SelectionSummaryStore.ts`.

## 16. Ghim bộ lọc ra ngoài bảng

- **Bật**: `toolbar.filterPanel = { pinnable: true, defaultPinnedKeys: ["periodDate", "statusName"] }`. Không khai `pinnable` thì bảng giữ nguyên như trước.
- **Dùng**: mỗi dòng trong ngăn Bộ lọc có nút ghim (`V2FilterRow`: `pinned`, `onTogglePin`). Cột đang ghim hiện thành nút trên hàng `toolbarExtra`, theo thứ tự ghim; bấm mở đúng popover lọc của cột. Cột ẩn vẫn ghim và lọc được.
- **Lưu**: `V2ViewPresetState.pinnedFilters` (server: `views.pinnedFilters`, tối đa 50). `undefined` là chưa chọn lần nào nên theo `defaultPinnedKeys`; mảng rỗng là người dùng đã bỏ ghim hết nên giữ rỗng. Khóa không còn trong bảng thì bỏ qua.
- **Code** (`filterpanel/`): `useV2PinnedFilters` (`V2StandardTable.pinnedfilters.hook.ts`), `V2TablePinnedFilters` (`V2StandardTable.pinnedfilters.tsx`, testid `pinned-filter-<key>`), `buildColumnPanelProps` (`V2StandardTable.columnpanel.ts`, dùng chung với thẻ và dòng lọc).
- **Từ khóa**: bảng có hàng ghim thì từ khóa đang tìm hiện thành chip đầu hàng (`V2TablePinnedSearch`, testid `pinned-search`). Bảng không có hàng ghim thì không thêm hàng mới.
- **Khoảng ngày trọn một tháng** hiện "Tháng MM/yyyy" (`v2ActiveFilterChips.ts`, option `monthLabel`).
- **Cột chỉ lọc theo tháng**: khai `headerFilter.month("Kỳ")` thay cho `headerFilter.date`. Popup có lưới 12 tháng, nút đổi năm, Tháng này, Tháng trước (`V2MonthSlot`); khoảng gửi đi luôn là trọn tháng, bấm tháng là áp dụng và đóng popup. Trong ngăn Bộ lọc cũng là lưới tháng, chờ bấm Áp dụng.
- **Mở bảng ở tháng này** (KINDU-6971): `useV2MonthDefaultFilter({ tabKey, groupKey, base })` (`shared/hooks`) trả `initialQuery`, `rememberQuery`, `resetKey`. `base` phải là hằng số ngoài component; `useData` gọi `rememberQuery(query)` trong effect; `resetKey` dùng làm `resetKey` của bảng. URL đã có bộ lọc thì không áp (trừ `<tab>.status`, `<tab>.month` và tham số ngoài bảng như `bankAccount`). Sang tháng mới, bảng đang ở tháng này tự chuyển; tháng tự chọn thì giữ. Khóa cột dùng chung `V2_PERIOD_DATE_KEY` = `periodDate`, API phải khai khóa này trước khi deploy web. Mở từ biểu đồ: `withV2MonthFilter`, `v2PeriodDateRanges` (`shared/utils/v2MonthFilter.ts`).
- **Bộ lọc ngày đang áp dụng luôn hiện ở hàng ghim** dù chưa ghim (`withActiveDates`), để người dùng biết bảng đang thiếu dòng vì sao; gỡ lọc thì nút tự mất, không ghi vào cấu hình ghim.
- **Chọn một tháng ngoài bảng** (form, drawer): `V2MonthPicker`, cùng lưới 12 tháng.
- i18n: `v2.table.pinFilter`, `unpinFilter`, `pinnedFilterAll`, `monthLabel` (vi + en). Mẫu: `garageCasesTab.toolbar.ts`.
- **Ghi chú dài** (`toolbarNote` của bảng, `footnote` của `V2ModuleListData`, KINDU-6917): nằm dòng riêng dưới hàng bộ lọc. Không nhét câu dài vào `toolbarExtra` vì đẩy bộ lọc xuống dòng.
- **Bộ lọc không phải cột** (ví dụ tài khoản ngân hàng) không ghim được: đặt vào `toolbarExtra`, một ô cao 32px, nhãn nằm trong ô.

## 17. Khối thông tin nổi bên trái khi cuộn ngang (`leadInfo`)

- **Bật**: truyền `leadInfo: { max, defaultKeys, items }` cho `V2StandardTable` (chỉ desktop). Mỗi item có `key` trùng khóa cột, `label`, `value(row)` trả chữ, tùy chọn `className(row)` và `width` (px, để thẳng hàng; bỏ trống thì chiếm phần còn lại). Phải memo cấu hình, đổi tham chiếu là mọi dòng vẽ lại. Không truyền thì bảng không đổi gì.
- **Khi nào hiện**: cột đã chọn nằm trái nhất đã cuộn khuất (`getLeadInfoThreshold`); các cột đã chọn đều ẩn thì hiện khi bắt đầu cuộn. `useV2LeadInfoScroll` gắn `data-lead-visible` lên khung cuộn (`group/lead`), CSS lo ẩn hiện, không qua React state.
- **Vẽ**: `V2TableRowLeadInfo` nằm trong ô cuối dòng (`V2TableRowEndCell`, `sticky right-0 z-[5]`, dưới header `z-20` và hàng tổng `z-10`), trải ngược sang trái `100cqw`. Khối rộng cố định `min(400px, 60cqw)`, nền đứng yên và mờ dần ở mép phải, che viền cột bên dưới. Không làm nền bám theo mép cột: viền chạy theo khi cuộn nhìn rối.
- **Chọn**: ngăn Bộ lọc, tab Chế độ xem, mục "Thông tin nổi bên trái" (`V2TableLeadInfoSection`), chỉ có khi bảng bật `tableSettings`. Đủ `max` thì khóa ô còn lại.
- **Lưu**: `V2ViewPresetState.leadInfoKeys` (server: `views.leadInfoKeys`, tối đa 10). `undefined` là theo mặc định của trang, mảng rỗng là đã tắt. Chung cho mọi chế độ xem của bảng.
- **Test**: số chứng từ xuất hiện hai lần trong DOM (ô gốc và khối), dùng `findAllByText` hoặc khoanh vùng theo ô. Testid: `row-lead-info`, `lead-info-section`, `lead-info-count`. Mẫu: `garageCaseLeadInfo.config.ts`.

## 18. Nạp cấu hình bảng từ server (2027-01-01, KINDU-7148)

- **Khi nào nạp**: `src/App.tsx` gọi `useV2TablePreferencesReady(profile?.id)` mỗi lần mở app, đăng nhập hoặc đổi người dùng, rồi mới vẽ trang. Bảng chỉ đọc cấu hình lúc dựng (`useState` khởi tạo), nên không được nạp sau khi bảng đã hiện: bảng giữ bản cũ và có thể ghi ngược lên server. Chờ tối đa 3 giây (`V2_TABLE_PREFERENCES_TIMEOUT_MS`), quá giờ hoặc lỗi mạng thì dùng bản ở trình duyệt.
- **Ưu tiên**: server ghi đè bản ở trình duyệt cùng `tableId`; bảng chỉ có ở trình duyệt được giữ. Bảng trong `unsynced` (đã đổi nhưng PATCH chưa thành công) giữ bản ở trình duyệt và gửi lại.
- **Đổi người dùng**: store ghi `ownerId`; khác người thì bỏ hết cấu hình của người trước, không trộn.
- **Dữ liệu thiếu**: server trả `{}` cho phần chưa lưu. `toTableMap` bù đủ khóa; phần rỗng thành `undefined` để trang dùng mặc định. Trường mới trong `views` phải thêm vào `parseViewPresetState`, không thì bị bỏ lúc nạp.
- **E2E**: đặt cấu hình bằng API rồi mở lại trang. Sửa thẳng `localStorage` không còn tác dụng vì server được ưu tiên.
