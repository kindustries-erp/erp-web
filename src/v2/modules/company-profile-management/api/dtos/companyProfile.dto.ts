import type {
  V2CompanyProfile,
  V2UploadCompanyLogoResult,
} from "@/v2/core/company-profile";

export interface V2CompanyProfileEnvelopeDto {
  message: string;
  data: V2CompanyProfile;
}

export interface V2UploadCompanyLogoEnvelopeDto {
  message: string;
  data: V2UploadCompanyLogoResult;
}
