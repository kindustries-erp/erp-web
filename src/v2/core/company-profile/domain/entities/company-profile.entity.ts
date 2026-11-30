export interface V2CompanyProfile {
  id: string;
  companyName: string;
  shortName: string | null;
  taxCode: string | null;
  address: string | null;
  mobiPhone: string | null;
  email: string | null;
  note: string | null;
  logo: string | null;
  extraData?: Record<string, unknown>;
  createdAt?: string | Date;
  updatedAt?: string | Date;
}

export interface V2UpdateCompanyProfilePayload {
  companyName?: string;
  shortName?: string | null;
  taxCode?: string | null;
  address?: string | null;
  mobiPhone?: string | null;
  email?: string | null;
  note?: string | null;
  logo?: string | null;
  extraData?: Record<string, unknown>;
}

export interface V2UploadCompanyLogoResult {
  fileId: string;
  url: string;
}
