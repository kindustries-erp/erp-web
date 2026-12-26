---
name: financial-statements-finance
description: Trang Báo cáo tài chính (v2) /financial-statements-finance - 4 tab cân đối phát sinh, kết quả kinh doanh (B02), cân đối kế toán (B01), lưu chuyển tiền tệ (B03) theo TT200/TT133; core financial-statements.
---

# Báo cáo tài chính V2 (Web)

- PageKey `financial-statements-finance`, URL `/financial-statements-finance`, nhóm Kế toán, mở khi có một trong `JOURNAL_ENTRIES`, `BANK_STATEMENTS`, `CASH_STATEMENTS` READ (`FINANCIAL_STATEMENTS_PERMISSIONS`). Đăng ký ở `shared/types`, `shared/utils/pageUrl.ts`, `core/routing`, `core/config/appStore/constants.ts`, `useNavItems`, `useV2AdaptedTabs`, `useV2AdaptedNavSections`, `v2ShellNavigation.config.ts`, `App.tsx`; nhãn `nav.items.financialStatementsV2` (V1 nav/breadcrumb và `v2.nav.items`).
- Core `src/v2/core/financial-statements/`: types, `financialStatementsApi` (`/api/v2/financial-statements-finance`, trả `.data.data`), query `useTrialBalanceQuery`, `useStatementReportQuery`, organisms `StatementFilterBar`, `TrialBalanceTable` (`V2StandardTable` client mode, TK con qua `renderExpandedRow` + `V2DrawerLinesTable`, dòng tổng bằng `summary`; testid `tb-row-<TK>` nằm trên ô mã), `StatementMonthTable` (B02; `balanceSheet` thêm cột Đầu năm/Cuối năm cho B01; dựng trên organism dùng chung `V2ReportMatrixTable`), `ReportStatus` (dịch mã `notes` qua `v2.financialStatements.notes.*`), `TrialBalancePanel`, `StatementReportPanel` (gọi query core). Stories cho mọi organism, fixture `test/financialStatements.fixtures.ts`. Helper `periodRange`, `statementDiffOf`, `formatStatementAmount`. Locale `v2.financialStatements.*`.
- Module `src/v2/modules/financial-statements-finance/`: chỉ còn `FinancialStatementsPage` (`V2ModulePage` 4 tab `dashboard`, bộ lọc chung, ghép panel từ core). Panel chuyển về core ngày 2026-12-23 (KINDU-5994).
- API trả `notes` dạng mã (`SOURCE_POSTED`, `SOURCE_WITH_PENDING`, `NET_RECEIVABLE_PAYABLE`, `NO_CLOSING_911`, `UNASSIGNED_BRANCH_EXCLUDED`); thêm mã mới thì thêm cả key VI/EN.
- Chi nhánh lấy theo header chi nhánh đang chọn (không truyền `branchId`). Chế độ để trống thì theo hồ sơ công ty; ô Chế độ chỉ xem tạm.
- Hồ sơ công ty (`core/company-profile`): mục Kế toán `CompanyAccountingSection` chọn `accountingRegime` TT133 (mặc định, `V2_DEFAULT_ACCOUNTING_REGIME`) hoặc TT200.
- Form chi nhánh V1 (`modules/branches`): `branchNo` bắt buộc 2 chữ số (`isBranchNoValid`).
- E2E kèm ảnh: `bun run e2e:financial-statements-guide` (chỉ đọc) → `e2e/.artifacts/financial-statements-guide/HUONG-DAN-BAO-CAO-TAI-CHINH.md`.

## Tab Lưu chuyển tiền tệ, B03 (2026-12-26, KINDU-6420)

- Mỗi tab khai `permission` ở `FinancialStatementsPage.tabs.tsx`: ba báo cáo từ bút toán cần `journal_entries:read`, B03 cần `bank_statements:read` hoặc `cash_statements:read`. Người chỉ có quyền sao kê chỉ thấy B03.
- `CashflowStatementPanel` (core `financial-statements`) gọi `useCashflowB03Query` (API vẫn là `/api/v2/cashflow-vouchers-management/reports/b03`), dùng chung Năm và Chế độ, ẩn ô Sổ và công tắc chờ duyệt vì B03 tính từ dòng tiền.
- API chỉ cộng nguồn tiền người xem được đọc. Thiếu một trong hai quyền thì panel hiện dòng "Báo cáo chưa đủ" (`v2.financialStatements.b03Partial.*`).
- Phạm vi chi nhánh lấy theo tài nguyên đầu tiên đọc được trong `FINANCIAL_STATEMENTS_RESOURCES` (`pickReadableResource`).
