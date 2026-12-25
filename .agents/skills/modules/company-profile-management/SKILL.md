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

- Mục "Tài khoản chờ hóa đơn" (`CompanyAccrualAccounts`, KINDU-6240): hai ô chọn TK gốc cho `purchaseAccrualAccountId` và `saleAccrualAccountId`, để trống là 335 và 3387; hai ô không được trùng. `ErpCompanyProfileDrawer` nạp danh sách qua `useChartAccountOptionsQuery` và truyền `accountOptions`, core không gọi API.
