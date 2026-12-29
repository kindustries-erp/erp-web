import { useQuery } from "@tanstack/react-query";

import fallbackLogo from "@/data/image.png";
import { GaragePrintHeader } from "@/v2/core/cases-garage";
import {
  resolveDocumentLogoUrl,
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
 * Lý do: hộp thoại in mở ngay khi bấm in, nên bản sao trong cửa sổ in không kịp đổi sang logo dự
 * phòng khi ảnh lỗi. Kết quả tải thử được cache; `GarageCasePrintFrame` mount sẵn đầu bản in để tải
 * thử xong trước lần in đầu.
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
 * định theo mẫu PDF (`GARAGE_PRINT_COMPANY`); logo là logo chứng từ trong Hồ sơ công ty (chưa có thì logo web), chưa
 * tải được thì dùng logo dự phòng.
 */
export function GarageCasePrintCompanyHeader() {
  const { data } = useV2CompanyProfile();
  const logoUrl = usePrintLogoUrl(
    resolveDocumentLogoUrl(data, V2_API_BASE_URL),
  );
  return <GaragePrintHeader {...GARAGE_PRINT_COMPANY} logoUrl={logoUrl} />;
}
