---
name: loans-tool-web
description: Module tri thức Frontend Quản lý Khoản Vay & Mô Phỏng Dòng Tiền (Loans & Cashflow Simulator V2) trong erp-web (v2/core/loans và v2/modules/loans). Chứa cấu trúc components Atomic 5 tầng, TanStack Query hooks, drawers, pages (public & authenticated), routing và quy chuẩn Mobile-First, No Blue.
---

# 📦 Module Tri Thức: Quản Lý Khoản Vay & Mô Phỏng Dòng Tiền (`loans`) - Frontend (`erp-web`)

## 1. Tổng quan Nghiệp vụ

Module `loans` trong `erp-web` cung cấp bộ công cụ tài chính hoàn chỉnh theo chuẩn V2 Architecture với **URL public chuẩn `/public/loans-tool`** (khi chưa đăng nhập, các alias `/loans-tool`, `/tools/loans`, `/loans`, `/public/loans` tự động chuyển hướng về `/public/loans-tool`) và **URL nội bộ `/loans-tool`** khi đã đăng nhập:
- **Chế độ Khách (Chưa đăng nhập - `/public/loans-tool`)**: Truy cập ngay lập tức không cần đăng nhập thông qua `V2PublicToolView` (`V2AppLayout`, `hideBottomNav={!isLoggedIn}` ẩn Bottom Nav trên Mobile, Sidebar Desktop hiển thị nhóm **TIỆN ÍCH** và nút **Đăng nhập**). Khi chưa đăng nhập, nút "Đăng nhập để lưu vào ERP" lưu bản nháp vào `sessionStorage` và chuyển hướng sang `/login?redirect=/loans-tool` (tự động quay lại `/loans-tool` trong ERP shell sau khi đăng nhập thành công).
- **Chế độ ERP (Đã đăng nhập - `/loans-tool`)**: Nằm trong nhóm menu **CÁ NHÂN** (`sec-personal`, mở sẵn cho mọi tài khoản đăng nhập, ẩn khi đang đăng nhập hộ). `LoansListPage` được bọc bởi `V2PersonalScopeGate` (chặn render nếu `impersonation.active`). Render theo khung `V2ModulePage` với `variant={V2ModulePageVariant.CARD}` (Header Card có `Calculator` icon + thanh tab pill kèm `border-b`), `defaultTab={LoansTabKey.SIMULATOR}`, `syncUrl=true` đồng bộ `?tab=simulator|projection|list` (giữ lazy-load cho tab `list`), nút `+ Thêm khoản vay mới` ở header chỉ hiện khi ở tab `projection`/`list` (tránh trùng nút Lưu của tab `simulator`), gồm 3 tab:
  1. *Tính nhanh* (`simulator`, `kind="dashboard"`): Nhúng trực tiếp `LoanSimulatorPage`. Mặc định hiển thị chế độ 1 khoản vay đơn giản (`LoanSimulatorSimpleCard`: chọn gói mẫu, 3 trường chính, đọc số tiền bằng chữ `formatVndHelper`, chip chọn nhanh số tiền/thời hạn `LoanSimulatorQuickChips`, tùy chọn nâng cao thu gọn `LoanSimulatorSimpleAdvanced`) kèm khối kết quả tức thì `LoanInstantSummary` (câu tóm tắt + thanh tỷ lệ Gốc/Lãi); khi người dùng bấm *"So sánh nhiều khoản vay"* mới chuyển sang chế độ danh mục nhiều khoản vay (`PortfolioLoanList`).
  2. *Lịch trả nợ* (`projection`, `kind="dashboard"`): Gọi API `/api/v2/loans-tool/cashflow/projection?includeAllPeriods=true` hiển thị toàn bộ kỳ đã trả và tương lai của các khoản vay thuộc user hiện tại; khi trống có Empty State kèm nút CTA chuyển sang tab `simulator`.
  3. *Khoản vay của tôi* (`list`, `kind="list"`): `V2ModuleListTab` + `V2StandardTable` (`mode="server"`, `tableId="loans-master-table"`, `v2ColumnPreferencesStorage`, `v2ViewPresetStorage`), chế độ xem `Tổng quan` ẩn bớt cột kỹ thuật (`startDate`, `firstPaymentDate`, `annualInterestRate`, `tenorMonths`, `amortizationMethod`), vẫn xem đủ khi chọn `Tất cả cột`.
- **Không qua Ma trận Phân quyền RBAC**: Đã gỡ nhóm `tools` và tài nguyên `loans` khỏi `PERMISSION_RESOURCE_GROUPS` (`src/modules/system/types/rbac.ts`), `FALLBACK_RESOURCES` (`src/v2/modules/rbac-roles/domain/data/fallbackResources.data.ts`) và `AVAILABLE_RBAC_RESOURCES`. Mọi user đều có không gian cá nhân riêng và bị cách ly tuyệt đối ở backend (`PersonalScopeGuard`, `createdBy === userId`).

---

## 2. Cấu Trúc Mã Nguồn

### 2.1. Tầng Core (`src/v2/core/loans/`)
- `domain/types/loan.types.ts`: TypeScript contracts (`LoanItem`, `LoanSchedulePeriod`, `LoanPaymentRecord`, `PortfolioLoanItem`, `PortfolioMonthlyPeriod`, `AmortizationMethod`, `LoanStatus`).
- `domain/rules/loan-amortization.rule.ts` & `loan-recalculate.rule.ts` & `loan-portfolio.rule.ts`: Client-side pure calculation engine cho khấu hao đơn lẻ (`generateAmortizationSchedule`), tính lại lịch sau thanh toán (`recalculateAmortizationSchedule`) và gộp danh mục đa nguồn (`calculatePortfolioLoans`). Co-located unit tests.
- `domain/rules/loan-presets.rule.ts`: Cung cấp 7 gói vay mẫu thực tế (`LOAN_PRESETS`, `getLoanPresetOptions`, `findLoanPresetById`) cho phép chọn nhanh use case ngân hàng (Căn hộ trả góp đều, Nhà BĐS thế chấp giảm dần, Mua xe, Tín chấp tiêu dùng, Vốn lưu động KD, Dự án ân hạn gốc, Khoản vay khác tùy chỉnh).
- `domain/rules/loan-format.rule.ts`: Format tiền tệ VNĐ (`formatVndCurrency`, `formatVndHelper`), options phương thức trả nợ (`getAmortizationMethodOptions`) sắp xếp theo thứ tự ưu tiên ngân hàng thực tế (`AMORTIZED`, `EQUAL_PRINCIPAL`, `BULLET`, `GRACE_PERIOD`, `FLAT`, `OVERDRAFT`, `MATURITY_LUMP_SUM`) kèm chú thích use case, và helper trạng thái (`getLoanStatusConfig`). Khi chọn `OVERDRAFT`, UI tự động gợi ý `tenorMonths = 12`.
- `components/molecules/loan-kpi-summary/`: Molecule hiển thị 4 KPI thẻ tài chính (Dư nợ còn lại, Tổng phải trả, Lãi còn lại, Kỳ tiếp theo).
- `components/molecules/loan-instant-summary/`: Molecule tóm tắt kết quả ước tính bằng câu chữ tự nhiên (*Mỗi tháng bạn cần trả khoảng...*) kèm thanh tỷ lệ Gốc (emerald) / Lãi (amber).
- `components/molecules/amortization-schedule-table/`: Bảng chi tiết từng kỳ khấu hao nợ dùng UI `@/v2/shared/ui` (`Table`, `TableRow`, `TableCell`...), hỗ trợ chuyển chế độ xem "Lịch thực tế" vs "Lịch hợp đồng" bằng `V2Button`, chân bảng 3 dòng tổng hợp (`AmortizationScheduleFooter`).
- `components/molecules/loan-cashflow-context-menu/`: Context menu popover hiển thị tại vị trí click trên biểu đồ cột của `LoanCashflowChart`, liệt kê các khoản vay trong kỳ, trạng thái Đã trả / Chưa trả, số tiền gốc/lãi, nút "Thanh toán" để mở trực tiếp modal `RecordPaymentModal`.
- `components/organisms/loan-cashflow-chart/`: Organism bọc trực tiếp `V2ComboChart` thể hiện dòng tiền theo từng khoản vay với bảng màu riêng No Blue (`V2_CHART_SERIES`), tách rõ Đã trả, Nợ gốc và Tiền lãi cho từng khoản qua từng kỳ. Hỗ trợ chuyển đổi góc nhìn **Theo Năm** (`aggregateScheduleByYear`) và **Theo Tháng** với **thanh cuộn ngang mượt mà** (`minColumnWidth: 36px`, `overflow-x-auto` trong `V2ComboChart`), tự động ẩn `pointRadius` và bỏ viền trắng khi số kỳ > 36 để loại bỏ hiện tượng chuỗi hạt đen. Tách logic sang `LoanCashflowChart.hook.ts` tuân thủ nghiêm ngặt chuẩn Atomic và ngưỡng 180 dòng. Tích hợp click chuột phải (`contextmenu`) vào cột để mở `LoanCashflowContextMenu`.
- `components/organisms/portfolio-schedule-table/`: Bảng lịch trả nợ tổng hợp theo tháng dùng `V2StandardTable` (`mode="client"`, `pageSize: 12`, `enableColumnVisibility={false}`, `max-h-[560px]`). Hiển thị 3 nhóm trạng thái rõ ràng (Theo lịch gốc, Đã thanh toán, Còn lại), không bị clear về 0 khi đã trả kỳ; hỗ trợ Expand Row hiển thị bảng con `PortfolioBreakdownRow` kèm nút "Thanh toán" (tự động disabled kèm `V2Tooltip` khi kỳ đã tất toán).
- `loans.locale.ts` & `locales/loans.{vi,en}.ts`: Từ điển song ngữ VI/EN (`v2.loans.*`).
- `core.manifest.json`: Manifest định danh tầng core.

### 2.2. Tầng Module (`src/v2/modules/loans-tool/`)
- `api/`: `loansApi.ts` (`toLoansListParams`, `list`, `options`, `purge`, `recordPayment`, `updatePayment`, `deletePayment`), `dtos/loan-api.types.ts` (`LoanListResponse` với `pagination` + `summaries`), `queries/useLoansQueries.ts` (`useLoansTableData`, `useCashflowProjectionQuery`), `mutations/useLoansMutations.ts` (`useRecordPaymentMutation`, `useUpdatePaymentMutation`, `useDeletePaymentMutation`), `queries/loansKeys.ts`.
- `drawers/`:
  - `loan-form-drawer/`: Form tạo mới và chỉnh sửa khoản vay 1-column layout (`V2DrawerSize.MD`, `V2DrawerMode.EDIT`, `V2DrawerLayout.ONE_COLUMN`), tách `LoanFormFields.tsx` & `LoanFormTermsSection.tsx`.
  - `loan-detail-drawer/`: Xem chi tiết khoản vay (`V2DrawerSize`, `V2DrawerMode.VIEW`, `V2DrawerLayout.ONE_COLUMN`), tích hợp KPI, `LoanCashflowChart` nhúng trực tiếp không lồng wrapper viền thừa, `LoanPaymentsTabTable` (nút Sửa, Xóa thanh toán kèm `V2ConfirmModal`).
  - `record-payment-modal/`: Modal (`V2Modal`) ghi nhận và chỉnh sửa trả nợ theo kỳ (`.type.ts`, `.hook.ts`, `.tsx`, `components/RecordPaymentAmountsFields.tsx`).
- `components/organisms/`:
  - `loan-table/`: `LoansTable.columns.tsx` + `LoansTable.columns.amounts.tsx` (12 cột `headerFilter`, `V2TableText` click+copy, `summary` row, `mobileSlot`).
  - `consolidated-cashflow/`: View dòng tiền toàn doanh nghiệp `ConsolidatedCashflowView.tsx`, `CashflowLoanFilterPanel.tsx` (dùng `V2TableSelectCheckbox`), `ConsolidatedCashflowKpis.tsx` và `ConsolidatedCashflowTable.tsx`.
- `pages/`:
  - `loan-simulator/`: Trang máy tính mô phỏng đa nguồn (`LoanSimulatorPage.*`, `components/PortfolioLoanList.tsx`, `components/PortfolioLoanCard.tsx`, `components/PortfolioLoanCardFields.tsx`, `components/LoanSimulatorActionsSheet.tsx`). Trên desktop, các nút `Mặc định`, `Thêm khoản vay`, `Lưu danh mục vào hệ thống ERP` gộp chung ở header trên cùng; không còn wrapper `Danh Mục Khoản Vay` bên ngoài; 6 field input trong card xếp trên 1 hàng ngang ở desktop (`lg+`). Trên mobile, ẩn card header và gom 3 nút (`Lưu danh mục vào hệ thống ERP`, `Thêm khoản vay`, `Mặc định`) vào `V2BottomSheet` (`LoanSimulatorActionsSheet`).
  - `loans-list/`: `LoansListPage.tsx` (`V2ModulePage` preset `V2ModulePageVariant.CARD`), `LoansListPage.tabs.tsx`, `LoansListPage.hook.ts`, `LoansListPage.filter.hook.ts`, `LoansListPage.delete.hook.ts`, `LoansListPage.actions.tsx`, `loansList.enum.ts` (`LoansTabKey`, `LoansFilterKey`, `LoansViewKey`), `loansList.config.ts`. Trên mobile, `V2PageHeaderVariant.CARD` thu gọn (ẩn description dài, giữ tiêu đề + nút `+ Thêm khoản vay mới`), `TabBarPagePillView` dùng `V2BottomSheet` (`TabBarPageViewMobile`) chọn tab, và bảng danh sách dùng `V2StandardTableMobile`.

---

## 3. Điều Hướng & Routing

1. **Public Tool Route (Guest Mode)**:
   - Đăng ký trong `src/v2/app/router/publicTools.config.ts` (`PUBLIC_TOOLS` với `path: "/public/loans-tool"`, `aliasPaths: ["/loans-tool", "/tools/loans", "/loans", "/public/loans"]`).
   - `src/App.tsx` dùng `resolvePublicTool(location.pathname, isLoggedIn)` render `<AppProviders allowAnonymous><V2PublicToolView tool={publicTool} isLoggedIn={false} /></AppProviders>` và chuẩn hóa các alias về `/public/loans-tool`. Khi đã đăng nhập, tự động chuyển về `/loans-tool`.
2. **V2 Route**:
   - `src/v2/app/router/v2RouteConfig.ts`: đăng ký `/loans-tool` (không đòi quyền RBAC).
   - `src/v2/app/router/v2PageRegistry.tsx`: ánh xạ `"loans": () => <LoansListPage />`.
   - `src/v2/app/layouts/v2-app-layout/navigation/v2ShellNavigation.config.ts`: mục menu sidebar thuộc nhóm `sec-personal` (`CÁ NHÂN`, `personalOnly: true`, `href: "/loans-tool"`, icon `Calculator`).
3. **V1 Shell Navigation**:
   - Đăng ký `"loans"` trong `PageKey`, `ALL_PAGE_KEYS`, `pageToPath` / `pathToPage` (`LOANS_TOOL_PATH = "/loans-tool"`, nhận cả `tools/loans`), `ErpResource.LOANS`, `PAGE_COMPONENTS`, `V2ShellLayout` breadcrumb (`case "loans":` -> `Công cụ > Khoản vay & Lãi suất`), và `useV2AdaptedNavSections` (`href: "/loans-tool"`).

---

## 4. Cam Kết & Tiêu Chuẩn Kỹ Thuật

- **Quy tắc độ dài file**: 100% các file component, hook, type đều $\le 179$ dòng (tuân thủ giới hạn $< 180$ LoC).
- **Quy tắc No Blue**: 0 trường hợp sử dụng class `blue-*`. Toàn bộ dùng CSS semantic tokens (`primary`, `border`, `card`, `emerald`, `amber`).
- **Mobile-First**: Tách biệt rõ ràng `.desktop.tsx` và `.mobile.tsx` điều phối qua `useViewport()`. Touch target trên di động luôn $\ge 44$px.
- **i18n**: 100% nhãn text qua hàm `t('v2.loans.*')`.

---

## 5. Lệnh Kiểm Tra

```bash
# Typecheck toàn bộ web app
cd erp/erp-web && bunx tsc --noEmit

# Chạy test Vitest cho module loans
cd erp/erp-web && bun run test src/v2/core/loans src/v2/modules/loans-tool

# Kiểm tra cấm class màu xanh
grep -rn "blue-" erp/erp-web/src/v2/modules/loans-tool erp/erp-web/src/v2/core/loans || echo "NO_BLUE_MATCH"
```

## Hợp đồng phân trang chuẩn v2 (pagination)

- API trả `{ items, pagination, summaries? }` (list) và `{ items, pagination }` (column-options). `pagination` có `total`, `totalPages`, `next`, `previous`.
- Kiểu dùng chung: `src/v2/shared/types/v2-pagination.ts` (`V2PaginationMeta`, `V2PaginatedResponse`, `V2PaginatedResponseWithSummaries`).
- Bảng V2 vẫn nhận `V2FetchOptionsResult` (`items`, `total`, `next`). API client dùng `toFetchOptionsResult` (`src/v2/shared/utils/v2FetchOptionsAdapter.ts`) để đổi; `V2StandardTable` không đổi.
- Lớp API client V1 đổi wire sang kiểu phẳng cũ bằng `fromPaginatedWire` / `fromColumnOptionsWire` (`src/shared/types/pagination.ts`), nên màn hình V1 không đổi.

## Contract modal Ghi nhận thanh toán (cập nhật)
- Props: `payments?: LoanPaymentRecord[]` thay cho `paidPeriodNumbers`. Bỏ trống `payments` thì modal tự tải chi tiết khoản vay (`useLoanDetailQuery`), nên mở từ danh sách vẫn có kỳ đã trả.
- Hook dữ liệu: `useRecordPaymentContext.ts` (lịch tính lại bằng `recalculateAmortizationSchedule`, bản đồ kỳ đã trả, kỳ gợi ý = kỳ chưa trả đầu tiên, cờ `allPeriodsPaid`).
- Dropdown kỳ: `RecordPaymentModal.periods.ts`. Kỳ đã trả bị `disabled`, có tooltip chi tiết gốc/lãi/tổng/ngày. Chế độ sửa vẫn chọn được kỳ của chính thanh toán.
- Khi `allPeriodsPaid`: hiện thông báo và khóa nút xác nhận (`RecordPaymentFooter.submitDisabled`).
- Shared: `V2ComboboxOption.tooltip?: ReactNode` (desktop: `V2Tooltip`, mobile: dòng phụ dưới nhãn).
- Card tóm tắt dùng `V2Panel` với `border-input`, khớp viền input bên dưới.
- URL module: `LOANS_TOOL_PATH = "/loans-tool"` (`shared/utils/pageUrl.ts`).
