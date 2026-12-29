import {
  CompanyProfileFieldKey,
  type CompanyLogoField,
} from "../company-profile.enum";
import type { V2CompanyProfile } from "../entities/company-profile.entity";

export const MAX_COMPANY_LOGO_BYTES = 5 * 1024 * 1024;

/** Loại ảnh nhận cho từng logo. Chứng từ chỉ PNG, JPG vì file Excel không nhúng được WEBP, SVG. */
export const COMPANY_LOGO_TYPES: Record<CompanyLogoField, string[]> = {
  [CompanyProfileFieldKey.LOGO]: [
    "image/png",
    "image/jpeg",
    "image/webp",
    "image/svg+xml",
  ],
  [CompanyProfileFieldKey.DOCUMENT_LOGO]: ["image/png", "image/jpeg"],
};

/** Kiểm loại ảnh và dung lượng trước khi tải lên; trả về khóa dịch của lỗi. */
export function validateCompanyLogoFile(
  file: File,
  field: CompanyLogoField = CompanyProfileFieldKey.LOGO,
): string | null {
  if (!COMPANY_LOGO_TYPES[field].includes(file.type)) {
    return field === CompanyProfileFieldKey.DOCUMENT_LOGO
      ? "v2.companyProfile.validation.documentLogoType"
      : "v2.companyProfile.validation.logoType";
  }
  if (file.size > MAX_COMPANY_LOGO_BYTES) {
    return "v2.companyProfile.validation.logoSize";
  }
  return null;
}

export function resolveCompanyLogoUrl(
  logo: string | null | undefined,
  apiBaseUrl: string,
): string | undefined {
  const trimmed = logo?.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith("/")) {
    return `${apiBaseUrl.replace(/\/$/, "")}${trimmed}`;
  }
  return trimmed;
}

/** Logo cho bản in, PDF: logo chứng từ, chưa có thì logo web (cùng thứ tự với Excel ở API). */
export function resolveDocumentLogoUrl(
  profile: Pick<V2CompanyProfile, "logo" | "documentLogo"> | null | undefined,
  apiBaseUrl: string,
): string | undefined {
  return (
    resolveCompanyLogoUrl(profile?.documentLogo, apiBaseUrl) ??
    resolveCompanyLogoUrl(profile?.logo, apiBaseUrl)
  );
}
