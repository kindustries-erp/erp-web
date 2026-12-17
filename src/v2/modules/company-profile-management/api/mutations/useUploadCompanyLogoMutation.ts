import { useMutation } from "@tanstack/react-query";
import { uploadV2CompanyLogo } from "../companyProfileApi";

export function useUploadCompanyLogoMutation() {
  return useMutation({
    mutationFn: (file: File) => uploadV2CompanyLogo(file),
  });
}
