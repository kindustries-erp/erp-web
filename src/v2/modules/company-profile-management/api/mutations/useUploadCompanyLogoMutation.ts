import { useMutation } from "@tanstack/react-query";
import type { CompanyLogoField } from "@/v2/core/company-profile";
import { uploadV2CompanyLogo } from "../companyProfileApi";

export function useUploadCompanyLogoMutation() {
  return useMutation({
    mutationFn: ({ file, field }: { file: File; field: CompanyLogoField }) =>
      uploadV2CompanyLogo(file, field),
  });
}
