import {
  AUTH_SESSIONS_PATH,
  loginSession,
  type AuthSessionsEnvelope,
  type LoginSessionData,
} from "@/v2/shared/api/authSessionsApi";
import { v2HttpClient, V2_API_BASE_URL } from "@/v2/shared/api/v2HttpClient";

export interface V2ProfileEmployee {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  department: string | null;
  /** Nhãn phòng ban theo danh mục (`department` là mã) */
  departmentLabel?: string | null;
  jobTitle?: string | null;
  notes: string | null;
  status: string;
  userId: string | null;
}

export interface V2ProfileData {
  id: string;
  email: string;
  status: string;
  employeeId: string | null;
  fullName?: string | null;
  phone?: string | null;
  department?: string | null;
  notes?: string | null;
  overriddenFields?: string[];
  roleName: string | null;
  employee: V2ProfileEmployee | null;
}

export interface V2UpdateProfilePayload {
  fullName?: string | null;
  phone?: string | null;
  notes?: string | null;
}

export interface V2UpdatedProfileData {
  id: string;
  email: string;
  fullName: string | null;
  phone: string | null;
  department: string | null;
  notes: string | null;
}

/** Đăng nhập V2: gọi thẳng `/api/v2/auth-sessions/login`, không đi qua code V1. */
export async function executeV2Login(payload: {
  email: string;
  password: string;
}): Promise<LoginSessionData> {
  return loginSession(V2_API_BASE_URL, payload);
}

/** Lấy hồ sơ cá nhân V2 từ `/api/v2/auth-sessions/profile`. */
export async function fetchV2Profile(): Promise<V2ProfileData> {
  const { data } = await v2HttpClient.get<AuthSessionsEnvelope<V2ProfileData>>(
    `${AUTH_SESSIONS_PATH}/profile`,
  );
  return data.data;
}

export interface V2ChangePasswordPayload {
  oldPassword: string;
  newPassword: string;
}

/** Đổi mật khẩu của chính mình qua `POST /api/v2/auth-sessions/change-password`. */
export async function changeV2Password(
  payload: V2ChangePasswordPayload,
): Promise<void> {
  await v2HttpClient.post<AuthSessionsEnvelope<unknown>>(
    `${AUTH_SESSIONS_PATH}/change-password`,
    payload,
  );
}

/** Cập nhật hồ sơ cá nhân V2 qua `PATCH /api/v2/auth-sessions/profile`. */
export async function updateV2Profile(
  payload: V2UpdateProfilePayload,
): Promise<V2UpdatedProfileData> {
  const { data } = await v2HttpClient.patch<
    AuthSessionsEnvelope<V2UpdatedProfileData>
  >(`${AUTH_SESSIONS_PATH}/profile`, payload);
  return data.data;
}
