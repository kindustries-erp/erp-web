import { V2CompanyProfileDrawer } from "@/v2/core/company-profile";
import { V2_API_BASE_URL } from "@/v2/shared/api/v2HttpClient";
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
    collection: "company_profile",
    action: "update",
  });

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
      onSave={updateProfile}
      onUploadLogo={uploadLogo}
    />
  );
}
