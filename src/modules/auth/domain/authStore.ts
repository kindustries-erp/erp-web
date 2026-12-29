// ─────────────────────────────────────────────────────────────────────────────
// ERP CORE auth store — local JWT
// Giữ nguyên tên export để không vỡ component cũ
// ─────────────────────────────────────────────────────────────────────────────
import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  changePasswordApi,
  loginApi,
  getProfileApi,
  impersonateApi,
  logoutApi,
  selfUpdateProfileApi,
  type CoreLoginResponse,
  type CoreProfileResponse,
  type UserPreferencesPayload,
} from "@/modules/auth/api/auth.core";
import { type AppTheme, useAppStore } from "@/core/config/appStore";
import { applyLoginLanding } from "@/core/config/appStore/loginLanding";
import type { PageKey } from "@/shared/types";
import { useUIStore } from "@/core/config/uiStore";
import { useUserPreferencesStore } from "@/shared/hooks/useUserPreferences";
import { useV2UiSettingsStore } from "@/v2/shared/stores/useV2UiSettingsStore";
import { resolveLandingPage } from "@/v2/app/layouts/v2-app-layout/navigation/defaultPermittedPage";
import { isAdminEmail } from "@/v2/shared/utils/v2AdminEmail";

// ── Compat types — giữ đủ shape để component cũ không TS-error ───────────────

export interface EffectiveCollectionPermission {
  collection: string;
  actions: string[];
  /** Chi nhánh mà quyền trên tài nguyên này bị giới hạn (conditions.branchIds); không có là toàn công ty. */
  branchIds?: string[];
}

export interface UserProfile {
  id: string;
  email: string;
  status: string;
  role?: {
    id: string;
    name: string;
    icon?: string;
    description?: string | null;
  } | null;
}

// employee-like shape tối thiểu để Sidebar/UserMenu/UserProfileModal không vỡ
export interface Employee {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  notes: string | null;
  employee_code: string;
  status: string;
  employment_status?: string;
  department_id: { department_name: string };
  position_id: { position_name: string };
}

export type ImpersonationMetadata =
  | { active: false }
  | { active: true; actor: { id: string; email: string } };

export interface SelfUpdateProfileRequest {
  email?: string;
  full_name?: string | null;
  phone?: string | null;
  notes?: string | null;
}

// ── Helpers — build Employee stub từ CoreProfileResponse ─────────────────────

function profileToEmployee(p: CoreProfileResponse): Employee {
  const snapshot = p.employee;
  return {
    id: p.id,
    email: snapshot?.email ?? p.email,
    full_name: snapshot?.fullName ?? p.email,
    phone: snapshot?.phone ?? null,
    notes: snapshot?.notes ?? null,
    employee_code: snapshot?.employeeCode ?? "—",
    status: p.status,
    department_id: { department_name: "—" },
    position_id: { position_name: "—" },
  };
}

function mapCorePermissionsToEffective(
  corePermissions?: CoreProfileResponse["permissions"],
): EffectiveCollectionPermission[] {
  if (!corePermissions) return [];

  const map = new Map<string, Set<string>>();
  // Tài nguyên bị giới hạn chi nhánh khi MỌI dòng quyền của nó đều có `conditions.branchIds`.
  const branches = new Map<string, Set<string> | null>();
  for (const p of corePermissions) {
    if (!map.has(p.resource)) {
      map.set(p.resource, new Set());
    }
    map.get(p.resource)!.add(p.action);
    const raw = (p.conditions as { branchIds?: unknown } | null | undefined)
      ?.branchIds;
    const ids = Array.isArray(raw)
      ? raw.filter((v): v is string => typeof v === "string" && !!v)
      : [];
    const known = branches.get(p.resource);
    if (!ids.length || known === null) branches.set(p.resource, null);
    else branches.set(p.resource, new Set([...(known ?? []), ...ids]));
  }

  const result: EffectiveCollectionPermission[] = [];
  map.forEach((actions, resource) => {
    const scoped = branches.get(resource);
    result.push({
      collection: resource,
      actions: Array.from(actions),
      ...(scoped?.size ? { branchIds: Array.from(scoped) } : {}),
    });
  });
  return result;
}

function applyUserPreferences(prefs?: UserPreferencesPayload) {
  if (!prefs) return;
  if (prefs.theme) {
    useAppStore.getState().setAppTheme(prefs.theme as AppTheme);
  }
  if (prefs.language && (prefs.language === "vi" || prefs.language === "en")) {
    useAppStore.getState().setLocale(prefs.language);
  }
  if (prefs.tableConfigs) {
    useUserPreferencesStore.getState().hydrateFromServer(prefs.tableConfigs);
  }
  if (prefs.uiConfigs) {
    useV2UiSettingsStore.getState().applyServerUiConfigs(prefs.uiConfigs);
  }
}

// ── State interface — compat với consumers cũ ─────────────────────────────────

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null; // compat với axios/store cũ
  expiresAt: number | null;
  employee: Employee | null;
  profile: UserProfile | null;
  effectivePermissions: EffectiveCollectionPermission[]; // luôn []
  loading: boolean;
  error: string | null;
  impersonation: ImpersonationMetadata | null;
  /** Đang đổi người dùng (dưới quyền / quay lại): tab và quyền chưa khớp nhau. */
  switchingSession: boolean;
  /** Cờ kích hoạt animation bánh xe lăn vào navbar/sidebar sau khi login thành công. */
  loginRevealPending: boolean;
  actorAccessToken: string | null;
  actorRefreshToken: string | null;
  actorExpiresAt: number | null;
  _raw: CoreLoginResponse | null; // internal — lưu raw response

  loginAction: (email: string, password: string) => Promise<void>;
  clearLoginRevealPending: () => void;
  logoutAction: () => Promise<void>;
  clearAuth: () => void;
  updateProfileAction: (payload: SelfUpdateProfileRequest) => Promise<void>;
  changePasswordAction: (
    oldPassword: string,
    newPassword: string,
  ) => Promise<void>;
  bootstrapAction: () => Promise<void>;
  stopImpersonationAction: (reason?: string) => Promise<void>;
  impersonateAction: (targetUserId: string) => Promise<void>;
}

/**
 * Quyền "Đăng nhập dưới quyền" suy thẳng từ email đang đăng nhập (profile được
 * persist), nên đúng ngay sau đăng nhập và sau reload khi bootstrap chưa xong.
 */
export const selectCanImpersonate = (s: AuthState): boolean =>
  isAdminEmail(s.profile?.email);

// ── Store ─────────────────────────────────────────────────────────────────────

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accessToken: null,
      refreshToken: null,
      expiresAt: null,
      employee: null,
      profile: null,
      effectivePermissions: [],
      loading: false,
      error: null,
      impersonation: null,
      switchingSession: false,
      loginRevealPending: false,
      actorAccessToken: null,
      actorRefreshToken: null,
      actorExpiresAt: null,
      _raw: null,

      loginAction: async (email, password) => {
        set({ loading: true, error: null, loginRevealPending: true });
        try {
          const data = await loginApi({ email, password });
          const profile: UserProfile = {
            id: data.user.id,
            email: data.user.email,
            status: data.user.status,
          };
          set({
            accessToken: data.accessToken,
            refreshToken: data.refreshToken ?? null,
            expiresAt: data.expiresIn
              ? Date.now() + data.expiresIn * 1000
              : null,
            _raw: data,
            profile,
            error: null,
            impersonation: { active: false },
          });
          useUIStore.getState().resetShellState();
          // Tải quyền TRƯỚC khi vào shell (`loading` vẫn bật): shell không bao giờ
          // được vẽ khi chưa biết người dùng mở được trang nào.
          let full: CoreProfileResponse | null = null;
          try {
            full = await getProfileApi();
          } catch {
            // non-blocking: App tải lại profile sau khi vào shell
          }
          // Phiên bị xoá trong lúc tải profile (token bị từ chối).
          if (!get().accessToken) throw new Error("session cleared");
          // Từ đây tới login() không được có `await`.
          if (data.preferences) {
            applyUserPreferences(data.preferences);
          }
          let firstPage: PageKey = "dashboard";
          if (full) {
            const perms = mapCorePermissionsToEffective(full.permissions);
            const emp = profileToEmployee(full);
            set({ employee: emp, effectivePermissions: perms });
            if (full.preferences) {
              applyUserPreferences(full.preferences);
            }
            firstPage = resolveLandingPage(perms, emp.email);
          }
          applyLoginLanding(firstPage);
          set({ loading: false });
          useAppStore.getState().login();
        } catch (err: unknown) {
          const message =
            (err as { response?: { data?: { message?: string } } })?.response
              ?.data?.message ?? "Đăng nhập thất bại";
          set({ loading: false, error: message, loginRevealPending: false });
          throw err;
        }
      },

      clearLoginRevealPending: () => set({ loginRevealPending: false }),

      logoutAction: async () => {
        const { refreshToken } = get();
        if (refreshToken) {
          try {
            await logoutApi(refreshToken);
          } catch {
            // best-effort: revoke trên BE, không block local clear
          }
        }
        set({
          accessToken: null,
          refreshToken: null,
          expiresAt: null,
          _raw: null,
          employee: null,
          profile: null,
          effectivePermissions: [],
          loading: false,
          error: null,
          impersonation: null,
          loginRevealPending: false,
        });
        useUIStore.getState().resetShellState();
        // Đăng xuất chủ động: người đăng nhập sau không rơi vào trang của người trước.
        // (Hết phiên đi qua clearAuth và giữ nguyên URL để quay lại.)
        window.history.replaceState(null, "", "/");
        useAppStore.getState().logout();
      },

      clearAuth: () => {
        set({
          accessToken: null,
          _raw: null,
          employee: null,
          profile: null,
          effectivePermissions: [],
          loading: false,
          error: null,
          impersonation: null,
          loginRevealPending: false,
        });
        useAppStore.getState().logout();
      },

      updateProfileAction: async (payload) => {
        set({ loading: true, error: null });
        try {
          const data = await selfUpdateProfileApi(payload);
          set((state) => ({
            loading: false,
            error: null,
            profile: state.profile
              ? {
                  ...state.profile,
                  email: data.email,
                }
              : state.profile,
            employee: state.employee
              ? {
                  ...state.employee,
                  email: data.email,
                  full_name: data.full_name ?? state.employee.full_name,
                  phone: data.phone,
                  notes: data.notes,
                }
              : state.employee,
          }));
        } catch (err: unknown) {
          const message =
            (err as { response?: { data?: { message?: string } } })?.response
              ?.data?.message ?? "Cập nhật hồ sơ thất bại";
          set({ loading: false, error: message });
          throw err;
        }
      },

      changePasswordAction: async (oldPassword, newPassword) => {
        set({ loading: true, error: null });
        try {
          await changePasswordApi({ oldPassword, newPassword });
          set({ loading: false, error: null });
        } catch (err: unknown) {
          const message =
            (err as { response?: { data?: { message?: string } } })?.response
              ?.data?.message ?? "Đổi mật khẩu thất bại";
          set({ loading: false, error: message });
          throw err;
        }
      },

      bootstrapAction: async () => {
        const { accessToken } = useAuthStore.getState();
        if (!accessToken) return;
        try {
          const raw = await getProfileApi();
          const profile: UserProfile = {
            id: raw.id,
            email: raw.email,
            status: raw.status,
          };
          set({
            profile,
            employee: profileToEmployee(raw),
            effectivePermissions: mapCorePermissionsToEffective(
              raw.permissions,
            ),
          });
          useAppStore.getState().login();
          if (raw.preferences) {
            applyUserPreferences(raw.preferences);
          }
        } catch {
          useAuthStore.getState().clearAuth();
        }
      },

      stopImpersonationAction: async () => {
        const {
          actorAccessToken,
          actorRefreshToken,
          actorExpiresAt,
          impersonation,
        } = get();
        if (!impersonation?.active || !actorAccessToken) return;

        set({ switchingSession: true });
        try {
          try {
            const raw = localStorage.getItem("erp-auth");
            const obj = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
            obj.state = {
              ...(obj.state as object | undefined),
              accessToken: actorAccessToken,
              refreshToken: actorRefreshToken,
              expiresAt: actorExpiresAt,
              actorAccessToken: null,
              actorRefreshToken: null,
              actorExpiresAt: null,
              impersonation: null,
            };
            localStorage.setItem("erp-auth", JSON.stringify(obj));
          } catch {
            // silent
          }

          set({
            accessToken: actorAccessToken,
            refreshToken: actorRefreshToken,
            expiresAt: actorExpiresAt,
            actorAccessToken: null,
            actorRefreshToken: null,
            actorExpiresAt: null,
            impersonation: { active: false },
          });

          useUIStore.getState().resetShellState();
          await get().bootstrapAction();
          const restoredState = get();
          const restoredDefaultPage = resolveLandingPage(
            restoredState.effectivePermissions,
            restoredState.employee?.email ?? restoredState.profile?.email,
          );
          useAppStore.getState().resetTabsToDefault(restoredDefaultPage, true);
          useUIStore.getState().showToast({
            title: "Đã quay lại admin",
          });
        } finally {
          set({ switchingSession: false });
        }
      },

      impersonateAction: async (targetUserId: string) => {
        const { profile, accessToken, refreshToken, expiresAt } = get();
        if (!profile || !isAdminEmail(profile.email)) return;

        try {
          const data = await impersonateApi(targetUserId);
          set({ switchingSession: true });

          try {
            const raw = localStorage.getItem("erp-auth");
            const obj = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
            obj.state = {
              ...(obj.state as object | undefined),
              actorAccessToken: accessToken,
              actorRefreshToken: refreshToken,
              actorExpiresAt: expiresAt,
              impersonation: {
                active: true,
                actor: { id: profile.id, email: profile.email },
              },
            };
            localStorage.setItem("erp-auth", JSON.stringify(obj));
          } catch {
            // silent
          }

          set({
            accessToken: data.accessToken,
            refreshToken: data.refreshToken ?? null,
            expiresAt: data.expiresIn
              ? Date.now() + data.expiresIn * 1000
              : null,
            actorAccessToken: accessToken,
            actorRefreshToken: refreshToken,
            actorExpiresAt: expiresAt,
            impersonation: {
              active: true,
              actor: { id: profile.id, email: profile.email },
            },
          });

          useUIStore.getState().resetShellState();
          await get().bootstrapAction();
          const targetState = get();
          const targetDefaultPage = resolveLandingPage(
            targetState.effectivePermissions,
            targetState.employee?.email ?? targetState.profile?.email,
          );
          useAppStore.getState().resetTabsToDefault(targetDefaultPage, true);
          useUIStore.getState().showToast({
            title: "Đã đăng nhập dưới quyền user khác",
          });
          set({ switchingSession: false });
        } catch (err: unknown) {
          set({ switchingSession: false });
          const message =
            (err as { response?: { data?: { message?: string } } })?.response
              ?.data?.message ?? "Chuyển đổi user thất bại";
          useUIStore.getState().showToast({
            title: "Lỗi",
            description: message,
            variant: "destructive",
          });
          throw err;
        }
      },
    }),
    {
      name: "erp-auth",
      partialize: (s) => ({
        accessToken: s.accessToken,
        refreshToken: s.refreshToken,
        expiresAt: s.expiresAt,
        profile: s.profile,
        employee: s.employee,
        effectivePermissions: s.effectivePermissions,
        impersonation: s.impersonation,
        actorAccessToken: s.actorAccessToken,
        actorRefreshToken: s.actorRefreshToken,
        actorExpiresAt: s.actorExpiresAt,
      }),
    },
  ),
);
