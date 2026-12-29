import type { CompanyLogoField } from "@/v2/core/company-profile";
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
    uploadLogo: (file: File, field: CompanyLogoField) =>
      uploadLogoMutation.mutateAsync({ file, field }),
    isUploadingLogo: uploadLogoMutation.isPending,
  };
}
