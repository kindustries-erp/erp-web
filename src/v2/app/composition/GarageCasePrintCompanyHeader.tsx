import * as React from "react";

import fallbackLogo from "@/data/image.png";
import { GaragePrintHeader } from "@/v2/core/cases-garage";
import {
  resolveCompanyLogoUrl,
  useV2CompanyProfile,
} from "@/v2/modules/company-profile-management";
import { V2_API_BASE_URL } from "@/v2/shared/api/v2HttpClient";

/**
 * Thử tải logo hồ sơ công ty trước khi in; không có hoặc lỗi thì dùng logo dự phòng đóng gói sẵn
 * (`src/data/image.png`), để bản in không hiện ảnh vỡ.
 */
export function usePrintLogoUrl(primary: string | undefined) {
  const [failed, setFailed] = React.useState<string | null>(null);
  React.useEffect(() => {
    if (!primary) return;
    const probe = new Image();
    probe.onerror = () => setFailed(primary);
    probe.src = primary;
    return () => {
      probe.onerror = null;
    };
  }, [primary]);
  return primary && failed !== primary ? primary : fallbackLogo;
}

/** Đầu bản in A4 của phiếu dịch vụ lấy từ Hồ sơ công ty; hai module không import nhau nên ghép ở tầng app. */
export function GarageCasePrintCompanyHeader() {
  const { data } = useV2CompanyProfile();
  const logoUrl = usePrintLogoUrl(
    resolveCompanyLogoUrl(data?.logo, V2_API_BASE_URL),
  );
  if (!data) return null;
  return (
    <GaragePrintHeader
      companyName={data.companyName}
      address={data.address}
      phone={data.mobiPhone}
      logoUrl={logoUrl}
    />
  );
}
