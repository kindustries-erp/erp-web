import { GaragePrintHeader } from "@/v2/core/cases-garage";
import {
  resolveCompanyLogoUrl,
  useV2CompanyProfile,
} from "@/v2/modules/company-profile-management";
import { V2_API_BASE_URL } from "@/v2/shared/api/v2HttpClient";

/** Đầu bản in A4 của phiếu dịch vụ lấy từ Hồ sơ công ty; hai module không import nhau nên ghép ở tầng app. */
export function GarageCasePrintCompanyHeader() {
  const { data } = useV2CompanyProfile();
  if (!data) return null;
  return (
    <GaragePrintHeader
      companyName={data.companyName}
      address={data.address}
      phone={data.mobiPhone}
      logoUrl={resolveCompanyLogoUrl(data.logo, V2_API_BASE_URL)}
    />
  );
}
