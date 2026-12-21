import { useQuery } from "@tanstack/react-query";

import fallbackLogo from "@/data/image.png";
import { GaragePrintHeader } from "@/v2/core/cases-garage";
import {
  resolveCompanyLogoUrl,
  useV2CompanyProfile,
} from "@/v2/modules/company-profile-management";
import { V2_API_BASE_URL } from "@/v2/shared/api/v2HttpClient";
import { GARAGE_PRINT_COMPANY } from "./garagePrintCompany.config";

/** Tải thử ảnh: `true` khi tải được, `false` khi lỗi. */
export const probeImage = (src: string) =>
  new Promise<boolean>((resolve) => {
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = src;
  });

/**
 * Logo cho bản in. Chỉ dùng logo trong Hồ sơ công ty khi đã tải thử thành công. Còn đang tải thử,
 * lỗi hoặc không có logo thì dùng logo dự phòng (`src/data/image.png`).
 * Lý do: đầu bản in chỉ mount lúc bấm in và hộp thoại in mở ngay sau đó, nên bản sao trong cửa sổ
 * in không kịp đổi sang logo dự phòng khi ảnh lỗi. Kết quả tải thử được cache để các lần in sau
 * không phải tải lại.
 */
export function usePrintLogoUrl(primary: string | undefined) {
  const { data: loaded } = useQuery({
    queryKey: ["v2-print-logo-probe", primary],
    queryFn: () => probeImage(primary as string),
    enabled: Boolean(primary),
    staleTime: Infinity,
    gcTime: Infinity,
  });
  return primary && loaded === true ? primary : fallbackLogo;
}

/**
 * Đầu bản in A4 của phiếu dịch vụ; hai module không import nhau nên ghép ở tầng app. Tên, địa chỉ, hotline tạm cố
 * định theo mẫu PDF (`GARAGE_PRINT_COMPANY`); logo lấy từ Hồ sơ công ty, chưa tải được thì dùng logo dự phòng.
 */
export function GarageCasePrintCompanyHeader() {
  const { data } = useV2CompanyProfile();
  const logoUrl = usePrintLogoUrl(
    resolveCompanyLogoUrl(data?.logo, V2_API_BASE_URL),
  );
  return <GaragePrintHeader {...GARAGE_PRINT_COMPANY} logoUrl={logoUrl} />;
}
