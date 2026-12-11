import type { UserFormValue } from "../user";

export const USER_PASSWORD_MIN = 8;
export const USER_PASSWORD_MAX = 72;

export type UserFormError = "requiredEmail" | "invalidEmail" | "passwordLength";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isValidUserPassword = (password: string): boolean =>
  password.length >= USER_PASSWORD_MIN &&
  password.length <= USER_PASSWORD_MAX &&
  /\S/.test(password);

const LOWER_CHARS = "abcdefghijkmnopqrstuvwxyz";
const UPPER_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const DIGIT_CHARS = "23456789";
const SYMBOL_CHARS = "!@#$%^&*_-+=";
const ALL_PASSWORD_CHARS = `${LOWER_CHARS}${UPPER_CHARS}${DIGIT_CHARS}${SYMBOL_CHARS}`;

function pickRandomIndex(max: number): number {
  if (typeof globalThis !== "undefined" && globalThis.crypto?.getRandomValues) {
    const arr = new Uint32Array(1);
    globalThis.crypto.getRandomValues(arr);
    return arr[0] % max;
  }
  return Math.floor(Math.random() * max);
}

/** Tạo mật khẩu ngẫu nhiên mạnh (đủ hoa, thường, số, ký tự đặc biệt) */
export const generateRandomPassword = (length = 12): string => {
  const targetLen = Math.min(
    Math.max(length, USER_PASSWORD_MIN),
    USER_PASSWORD_MAX,
  );
  const chars = [
    LOWER_CHARS[pickRandomIndex(LOWER_CHARS.length)],
    UPPER_CHARS[pickRandomIndex(UPPER_CHARS.length)],
    DIGIT_CHARS[pickRandomIndex(DIGIT_CHARS.length)],
    SYMBOL_CHARS[pickRandomIndex(SYMBOL_CHARS.length)],
  ];
  while (chars.length < targetLen) {
    chars.push(ALL_PASSWORD_CHARS[pickRandomIndex(ALL_PASSWORD_CHARS.length)]);
  }
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = pickRandomIndex(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
};

/** Trả về lỗi đầu tiên của form, hoặc null nếu hợp lệ. Mật khẩu chỉ kiểm khi tạo mới. */
export const validateUserForm = (
  form: UserFormValue,
  creating: boolean,
): UserFormError | null => {
  const email = form.email.trim();
  if (!email) return "requiredEmail";
  if (!EMAIL_PATTERN.test(email)) return "invalidEmail";
  if (creating && !isValidUserPassword(form.password)) return "passwordLength";
  return null;
};

export const isUserFormDirty = (
  form: UserFormValue,
  initial: UserFormValue,
): boolean => JSON.stringify(form) !== JSON.stringify(initial);

/** Email là định danh đăng nhập, chỉ nhập khi tạo mới */
import { isAdminEmail } from "@/v2/shared/utils/v2AdminEmail";

export const canEditUserEmail = (isCreating: boolean): boolean => isCreating;

export const isUserInactive = (status: string): boolean =>
  status === "INACTIVE";

/** Tài khoản quản trị gốc, không cho đăng nhập dưới quyền chính nó */
export const IMPERSONATION_PROTECTED_EMAIL = "admin@liouni.com";

/** Chỉ người được phép impersonate, với tài khoản ACTIVE và không phải tài khoản quản trị (`admin@liouni.com` / `admin-*@liouni.com`) */
export const canImpersonateUser = (
  allowed: boolean,
  user: { email: string; status: string },
): boolean => allowed && user.status === "ACTIVE" && !isAdminEmail(user.email);
