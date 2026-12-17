import * as React from "react";
import {
  ReceptionPrintSheet,
  type ReceptionDetail,
} from "@/v2/core/vehicle-receptions";
import {
  resolveCompanyLogoUrl,
  useV2CompanyProfile,
} from "@/v2/modules/company-profile-management";
import { V2_API_BASE_URL } from "@/v2/shared/api/v2HttpClient";

interface Props {
  detail: ReceptionDetail;
  photoSrcs: Record<string, string | undefined>;
  printRef: React.RefObject<HTMLDivElement>;
}

/** Bản in ẩn trên trang (kèm tên, logo công ty) để react-to-print lấy nội dung. */
export const ReceptionPrintFrame: React.FC<Props> = ({
  detail,
  photoSrcs,
  printRef,
}) => {
  const company = useV2CompanyProfile().data;
  return (
    <div className="hidden">
      <ReceptionPrintSheet
        ref={printRef}
        detail={detail}
        photoSrcs={photoSrcs}
        companyName={company?.companyName}
        logoUrl={resolveCompanyLogoUrl(company?.logo, V2_API_BASE_URL)}
      />
    </div>
  );
};
ReceptionPrintFrame.displayName = "ReceptionPrintFrame";
