import * as React from "react";
import { useAdminOnlyAccess } from "@/v2/app/router/guards/admin-only-route";
import { V2PageBranchScope } from "@/v2/shared/components";
import { useV2PermissionChecker } from "@/v2/shared/hooks/useV2HasPermission";
import { pickReadableResource } from "@/v2/shared/utils/v2PermissionCheck";
import { V2_BRANCH_SCOPED_PAGES } from "./v2BranchScopedPages.config";

export interface V2BranchScopedPageFrameProps {
  pageKey: string;
  /** Tài khoản kiểm thử mở được bản toàn công ty; phải trùng với chốt admin của trang. */
  devTestEmails?: readonly string[];
  children: React.ReactNode;
}

/** Bọc trang theo khai báo chi nhánh, và chỉ cho về toàn công ty khi người xem mở được bản đó. */
export const V2BranchScopedPageFrame: React.FC<
  V2BranchScopedPageFrameProps
> = ({ pageKey, devTestEmails, children }) => {
  const isAdmin = useAdminOnlyAccess(devTestEmails);
  const can = useV2PermissionChecker();
  const page = V2_BRANCH_SCOPED_PAGES[pageKey];
  return (
    <V2PageBranchScope
      collection={page && pickReadableResource([page.collection].flat(), can)}
      banner={page?.banner}
      canViewCompany={!page?.branchOnly && (!page?.companyAdminOnly || isAdmin)}
    >
      {children}
    </V2PageBranchScope>
  );
};
V2BranchScopedPageFrame.displayName = "V2BranchScopedPageFrame";
