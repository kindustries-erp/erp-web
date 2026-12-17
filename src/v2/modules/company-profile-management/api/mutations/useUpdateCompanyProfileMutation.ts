import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { V2UpdateCompanyProfilePayload } from "@/v2/core/company-profile";
import { updateV2CompanyProfile } from "../companyProfileApi";
import { companyProfileKeys } from "../queries/companyProfileKeys";

export function useUpdateCompanyProfileMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: V2UpdateCompanyProfilePayload) =>
      updateV2CompanyProfile(payload),
    onSuccess: (updated) => {
      queryClient.setQueryData(companyProfileKeys.detail(), updated);
      void queryClient.invalidateQueries({
        queryKey: companyProfileKeys.detail(),
      });
    },
  });
}
