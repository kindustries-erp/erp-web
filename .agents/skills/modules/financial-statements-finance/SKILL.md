---
name: financial-statements-finance
description: Trang Báo cáo tài chính /financial-statements-finance - 4 tab kết quả kinh doanh (B02), lưu chuyển tiền tệ (B03), cân đối kế toán (B01), cân đối phát sinh theo TT200/TT133; core financial-statements.
---

# Báo cáo tài chính V2 (Web)

- PageKey `financial-statements-finance`, URL `/financial-statements-finance`, nhóm Kế toán, mở khi có một trong `JOURNAL_ENTRIES`, `BANK_STATEMENTS`, `CASH_STATEMENTS` READ (`FINANCIAL_STATEMENTS_PERMISSIONS`). Đăng ký ở `shared/types`, `shared/utils/pageUrl.ts`, `core/routing`, `core/config/appStore/constants.ts`, `useNavItems`, `useV2AdaptedTabs`, `useV2AdaptedNavSections`, `v2ShellNavigation.config.ts`, `App.tsx`; nhãn `nav.items.financialStatementsV2` (V1 nav/breadcrumb và `v2.nav.items`).
- Core `src/v2/core/financial-statements/`: types, `financialStatementsApi` (`/api/v2/financial-statements-finance`, trả `.data.data`), query `useTrialBalanceQuery`, `useStatementReportQuery`, organisms `StatementFilterBar`, `TrialBalanceTable` (`V2StandardTable` client mode, TK con qua `renderExpandedRow` + `V2DrawerLinesTable`, dòng tổng bằng `summary`; testid `tb-row-<TK>` nằm trên ô mã), `StatementMonthTable` (B02; `balanceSheet` thêm cột Đầu năm/Cuối năm cho B01; dựng trên organism dùng chung `V2ReportMatrixTable`), `StatementToolbar` (mã mẫu, nhãn Cân, ghi chú ở nút ⓘ, bộ lọc), `ReportStatus` (chỉ lỗi tải, đang tải, bảng lệch, chưa có số liệu), `TrialBalancePanel`, `StatementReportPanel` (gọi query core). Stories cho mọi organism, fixture `test/financialStatements.fixtures.ts`. Helper `periodRange`, `statementDiffOf`, `formatStatementAmount`. Locale `v2.financialStatements.*`.
- Module `src/v2/modules/financial-statements-finance/`: chỉ còn `FinancialStatementsPage` (`V2ModulePage` 4 tab `dashboard`, bộ lọc chung, ghép panel từ core). Panel chuyển về core ngày 2026-12-23 (KINDU-5994).
- API trả `notes` dạng mã (`SOURCE_POSTED`, `SOURCE_WITH_PENDING`, `NET_RECEIVABLE_PAYABLE`, `NO_CLOSING_911`, `UNASSIGNED_BRANCH_EXCLUDED`); thêm mã mới thì thêm cả key VI/EN.
- Chi nhánh lấy theo header chi nhánh đang chọn (không truyền `branchId`). Chế độ để trống thì theo hồ sơ công ty; ô Chế độ chỉ xem tạm.
- Hồ sơ công ty (`core/company-profile`): mục Kế toán `CompanyAccountingSection` chọn `accountingRegime` TT133 (mặc định, `V2_DEFAULT_ACCOUNTING_REGIME`) hoặc TT200.
- Form chi nhánh V1 (`modules/branches`): `branchNo` bắt buộc 2 chữ số (`isBranchNoValid`).
- E2E kèm ảnh: `bun run e2e:financial-statements-guide` (16 kiểm tra, chỉ đọc) → trang lưu đồ `e2e/.artifacts/financial-statements-guide/index.html`.

## Tab Lưu chuyển tiền tệ, B03 (2026-12-26, KINDU-6420)

- Mỗi tab khai `permission` ở `FinancialStatementsPage.tabs.tsx`: ba báo cáo từ bút toán cần `journal_entries:read`, B03 cần `bank_statements:read` hoặc `cash_statements:read`. Người chỉ có quyền sao kê chỉ thấy B03.
- `CashflowStatementPanel` (core `financial-statements`) gọi `useCashflowB03Query` (API vẫn là `/api/v2/cashflow-vouchers-management/reports/b03`), dùng chung Năm và Chế độ, ẩn ô Sổ và công tắc chờ duyệt vì B03 tính từ dòng tiền.
- API chỉ cộng nguồn tiền người xem được đọc. Thiếu một trong hai quyền thì panel hiện dòng "Báo cáo chưa đủ" (`v2.financialStatements.b03Partial.*`).
- Phạm vi chi nhánh lấy theo tài nguyên đầu tiên đọc được trong `FINANCIAL_STATEMENTS_RESOURCES` (`pickReadableResource`).

## Bố cục nhường chỗ cho bảng (2026-12-30, KINDU-6784)

- Thứ tự tab: Kết quả kinh doanh, Lưu chuyển tiền tệ, Cân đối kế toán, Cân đối phát sinh. Tab đầu tiên người xem có quyền là tab mặc định. Khóa `?tab=` không đổi. Trang chủ (`modules/home/data/process/pageTabs.data.ts`) theo cùng thứ tự.
- Không đặt mô tả trang, ghi chú hay tên mẫu phía trên bảng. `StatementToolbar` đưa các phần này lên hàng tiêu đề bằng `useV2ToolbarPortal` + `createPortal`; ngoài `V2ModulePage` thì hiện tại chỗ.
- Panel dịch mã `notes` (`v2.financialStatements.notes.*`) rồi truyền vào `StatementToolbar`. Câu ghi chú B03 lấy từ `v2.cashflowVouchers.b03.note`.
- Bảng cân: chỉ nhãn "Cân" nhỏ. Bảng lệch, lỗi tải, thiếu nguồn B03: vẫn hiện thẳng phía trên bảng.
- Từ 640px tới dưới 1280px ẩn mã mẫu và nhãn Cân để tiêu đề không bị cắt; hai thông tin này đọc trong nút ⓘ.
