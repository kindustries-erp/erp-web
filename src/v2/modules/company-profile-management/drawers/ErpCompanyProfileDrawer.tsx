import * as React from "react";
import {
  chartAccountLabel,
  useChartAccountOptionsQuery,
} from "@/v2/core/chart-of-accounts";
import { V2CompanyProfileDrawer } from "@/v2/core/company-profile";
import { V2_API_BASE_URL } from "@/v2/shared/api/v2HttpClient";
import { V2ErpAction, V2ErpResource } from "@/v2/shared/types";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2CompanyProfile } from "../hooks/useV2CompanyProfile";

export interface ErpCompanyProfileDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function ErpCompanyProfileDrawer({
  open,
  onClose,
}: ErpCompanyProfileDrawerProps) {
  const {
    data: profile,
    isLoading,
    updateProfile,
    isUpdating,
    uploadLogo,
    isUploadingLogo,
  } = useV2CompanyProfile();
  const canEdit = useV2HasPermission({
    collection: V2ErpResource.COMPANY_PROFILE,
    action: V2ErpAction.UPDATE,
  });
  const accounts = useChartAccountOptionsQuery(open);
  // Chỉ chọn tài khoản gốc: tài khoản con theo chi nhánh và sổ do luồng hạch toán chọn
  const accountOptions = React.useMemo(
    () =>
      (accounts.data ?? [])
        .filter((a) => a.isActive && !a.baseAccountId)
        .map((a) => ({
          value: a.id,
          label: chartAccountLabel(a.accountCode, a.accountName),
        })),
    [accounts.data],
  );

  return (
    <V2CompanyProfileDrawer
      open={open}
      onClose={onClose}
      profile={profile}
      loading={isLoading}
      saving={isUpdating}
      uploadingLogo={isUploadingLogo}
      canEdit={canEdit}
      apiBaseUrl={V2_API_BASE_URL}
      accountOptions={accountOptions}
      onSave={updateProfile}
      onUploadLogo={uploadLogo}
    />
  );
}
