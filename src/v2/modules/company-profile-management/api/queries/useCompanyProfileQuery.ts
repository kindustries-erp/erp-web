import { useQuery } from "@tanstack/react-query";
import { fetchV2CompanyProfile } from "../companyProfileApi";
import { companyProfileKeys } from "./companyProfileKeys";

export function useCompanyProfileQuery() {
  return useQuery({
    queryKey: companyProfileKeys.detail(),
    queryFn: fetchV2CompanyProfile,
  });
}
