import { GarageQuoteLetterhead } from "@/v2/core/cases-garage";
import {
  resolveCompanyLogoUrl,
  useV2CompanyProfile,
} from "@/v2/modules/company-profile-management";
import { V2_API_BASE_URL } from "@/v2/shared/api/v2HttpClient";

/** Đầu báo giá garage lấy từ Hồ sơ công ty; hai module không import nhau nên ghép ở tầng app. */
export function GarageQuoteCompanyLetterhead() {
  const { data } = useV2CompanyProfile();
  if (!data) return null;
  return (
    <GarageQuoteLetterhead
      companyName={data.companyName}
      taxCode={data.taxCode}
      address={data.address}
      phone={data.mobiPhone}
      email={data.email}
      logoUrl={resolveCompanyLogoUrl(data.logo, V2_API_BASE_URL)}
    />
  );
}
