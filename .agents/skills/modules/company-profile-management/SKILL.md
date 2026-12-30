---
name: company-profile-management
description: Hồ sơ công ty V2 (Web Drawer-Only): core `src/v2/core/company-profile/` + module `src/v2/modules/company-profile-management/`, `shortName` cạnh logo sidebar fallback "Hệ thống ERP".
---

# `company-profile-management` (Web V2)

## Kiến trúc (Drawer-Only)
- **Core (`src/v2/core/company-profile/`)**:
  - `domain/`: `V2CompanyProfile`, `CompanyProfileFieldKey` enum, `validateCompanyProfileForm`, `validateCompanyLogoFile`, `resolveCompanyLogoUrl`.
  - `companyProfiles` locale (`v2.companyProfile.*` VI/EN).
  - `V2CompanyProfileDrawer` (`V2StandardDrawer`, `layout="1-column"`, `size="sm"`, `confirmOnClose={editing}`, `V2Image` fallback `Building2`).
- **Module (`src/v2/modules/company-profile-management/`)**:
  - `api/`: `fetchV2CompanyProfile`, `updateV2CompanyProfile`, `uploadV2CompanyLogo` (`/api/v2/company-profile-management`).
  - `hooks/useV2CompanyProfile.ts`: query + mutation + uploadLogo.
  - `drawers/ErpCompanyProfileDrawer.tsx`: nối `V2CompanyProfileDrawer` với RBAC `company_profile:update`.

## Tích hợp Shell & Callers
- `V2ShellLayout` + `V2SidebarHeader`: render logo công ty (fallback `<V2SidebarLogo />`) và `shortName` kế bên (fallback `t("nav.appName", "Hệ thống ERP")`).
- Toàn bộ print templates, `TransferQrBankStatementsDrawer`, `useFaviconEffect`, `ErpWarehouseTab`, `GrFormDrawer`, `GiFormDrawer`, `SinvoiceDraft*`, `useGarageCashflowPrint`, `useGarageCashflowPaymentQr` dùng `useV2CompanyProfile` / `V2CompanyProfile`.
- Drawer hồ sơ công ty có mục Kế toán (`CompanyAccountingSection`): `accountingRegime` TT200/TT133, mặc định TT133 khi API chưa trả (`V2_DEFAULT_ACCOUNTING_REGIME`). Dùng làm mẫu mặc định của Báo cáo tài chính V2 và B03.

- Hai logo (KINDU-6710): `logo` cho web (thanh điều hướng, icon tab, giữa mã QR), `documentLogo` cho bản in, PDF, Excel. Quy tắc ở `domain/rules/company-logo.rules.ts`; logo chứng từ chỉ nhận PNG, JPG. Bản in mới phải lấy logo qua `resolveDocumentLogoUrl(profile, V2_API_BASE_URL)` (chưa có thì tự dùng logo web), không đọc thẳng `profile.logo`.
- Lỗi lưu và lỗi tải logo hiện bằng `V2AlertBanner` trong form; prop `error` của `V2StandardDrawer` thay cả form nên không dùng cho lỗi thao tác.
- `GarageCasePrintFrame` mount sẵn đầu bản in khi chưa in, để logo tải thử xong trước lần in đầu.

- Tài khoản chờ hóa đơn (335 cho hàng mua, 3387 cho doanh thu) không hiện trong drawer từ 2026-12-30 (KINDU-6812): API tự dùng hai tài khoản này khi cột `purchase_accrual_account_id`, `sale_accrual_account_id` để trống. Web không gửi hai trường này.
