import type {
  V2CompanyAccountOption,
  V2CompanyProfile,
  V2UpdateCompanyProfilePayload,
  V2UploadCompanyLogoResult,
} from "../../../domain/entities/company-profile.entity";
import type {
  CompanyProfileFormErrors,
  CompanyProfileFormValues,
} from "../../../domain/rules/company-profile-form.rules";

export interface V2CompanyProfileDrawerProps {
  open: boolean;
  onClose: () => void;
  profile: V2CompanyProfile | null | undefined;
  loading?: boolean;
  saving?: boolean;
  uploadingLogo?: boolean;
  canEdit?: boolean;
  apiBaseUrl?: string;
  /** Tài khoản gốc đang dùng, cho hai ô TK chờ hóa đơn */
  accountOptions?: V2CompanyAccountOption[];
  onSave: (payload: V2UpdateCompanyProfilePayload) => Promise<unknown>;
  onUploadLogo: (file: File) => Promise<V2UploadCompanyLogoResult>;
}

export type CompanyProfileFormState = CompanyProfileFormValues;
export type CompanyProfileFieldErrors = CompanyProfileFormErrors;
