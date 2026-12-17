import { useUpdateCompanyProfileMutation } from "../api/mutations/useUpdateCompanyProfileMutation";
import { useUploadCompanyLogoMutation } from "../api/mutations/useUploadCompanyLogoMutation";
import { useCompanyProfileQuery } from "../api/queries/useCompanyProfileQuery";

export function useV2CompanyProfile() {
  const query = useCompanyProfileQuery();
  const updateMutation = useUpdateCompanyProfileMutation();
  const uploadLogoMutation = useUploadCompanyLogoMutation();

  return {
    ...query,
    updateProfile: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    uploadLogo: uploadLogoMutation.mutateAsync,
    isUploadingLogo: uploadLogoMutation.isPending,
  };
}
