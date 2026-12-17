import type {
  V2CompanyProfile,
  V2UpdateCompanyProfilePayload,
  V2UploadCompanyLogoResult,
} from "@/v2/core/company-profile";
import { v2HttpClient } from "@/v2/shared/api/v2HttpClient";
import type {
  V2CompanyProfileEnvelopeDto,
  V2UploadCompanyLogoEnvelopeDto,
} from "./dtos/companyProfile.dto";

const BASE = "/api/v2/company-profile-management";

export async function fetchV2CompanyProfile(): Promise<V2CompanyProfile> {
  const { data } = await v2HttpClient.get<V2CompanyProfileEnvelopeDto>(BASE);
  return data.data;
}

export async function updateV2CompanyProfile(
  payload: V2UpdateCompanyProfilePayload,
): Promise<V2CompanyProfile> {
  const { data } = await v2HttpClient.patch<V2CompanyProfileEnvelopeDto>(
    BASE,
    payload,
  );
  return data.data;
}

export async function uploadV2CompanyLogo(
  file: File,
): Promise<V2UploadCompanyLogoResult> {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await v2HttpClient.post<V2UploadCompanyLogoEnvelopeDto>(
    `${BASE}/logo`,
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
    },
  );
  return data.data;
}
