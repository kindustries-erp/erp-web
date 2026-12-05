import {
  resolveCompanyLogoUrl,
  useV2CompanyProfile,
} from "@/v2/modules/company-profile-management";
import { V2_API_BASE_URL } from "@/v2/shared/api/v2HttpClient";
import { useT } from "@/core/i18n";

/** Thương hiệu hiển thị trên shell: logo, tên app, tên chi nhánh và tenant. */
export function useV2ShellBranding() {
  const { data: companyProfile } = useV2CompanyProfile();
  const t = useT();

  return {
    companyProfile,
    branchName:
      companyProfile?.companyName ||
      t("v2.topbar.mainBranch", "Chi nhánh chính"),
    tenantName: companyProfile?.companyName || "Enterprise Ecosystem",
    resolvedLogoUrl: resolveCompanyLogoUrl(
      companyProfile?.logo,
      V2_API_BASE_URL,
    ),
    sidebarAppName:
      companyProfile?.shortName?.trim() || t("nav.appName", "Hệ thống ERP"),
  };
}
