import type { V2ProfileData } from "@/v2/modules/auth/api/v2AuthApi";

export interface V2UserProfileDrawerProps {
  open: boolean;
  onClose: () => void;
  /** Dữ liệu hồ sơ truyền sẵn (dùng cho Storybook hoặc test). */
  initialProfile?: V2ProfileData | null;
}

export interface ProfileEditForm {
  fullName: string;
  phone: string;
  notes: string;
}

export interface ProfileViewData {
  employeeCode: string;
  fullName: string;
  email: string;
  phone: string;
  department: string;
  position: string;
  roleName: string;
  notes: string;
  status: string;
  hasLinkedEmployee: boolean;
}
