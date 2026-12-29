import type { CompanyLogoField } from "./domain/company-profile.enum";
import type {
  V2CompanyProfile,
  V2UpdateCompanyProfilePayload,
  V2UploadCompanyLogoResult,
} from "./domain/entities/company-profile.entity";

export interface CompanyProfileApiAdapter {
  fetchProfile: () => Promise<V2CompanyProfile>;
  updateProfile: (
    payload: V2UpdateCompanyProfilePayload,
  ) => Promise<V2CompanyProfile>;
  uploadLogo: (
    file: File,
    field: CompanyLogoField,
  ) => Promise<V2UploadCompanyLogoResult>;
}
