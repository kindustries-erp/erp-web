import * as React from "react";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { V2_SHELL_SECTIONS } from "@/v2/app/layouts/v2-app-layout/navigation";
import { SectionProcessPage } from "@/v2/modules/home";
import { isAdminEmail } from "@/v2/shared/utils/v2AdminEmail";

export interface SectionProcessProps {
  /** Mở trang theo id mục menu, kèm tab nếu có. */
  onNavigate: (pageId: string, tab?: string) => void;
  onGoHome: () => void;
}

const subscribe = (onChange: () => void) => {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
};
const readSearch = () => window.location.search;

/**
 * Ghép trang quy trình phân hệ với menu của shell, người đang đăng nhập và
 * tham số `group`, `intent` trên URL. Trang tự hiện 403 khi người xem không mở
 * được trang nào của phân hệ.
 */
export const SectionProcess: React.FC<SectionProcessProps> = ({
  onNavigate,
  onGoHome,
}) => {
  const search = React.useSyncExternalStore(subscribe, readSearch);
  const params = React.useMemo(() => new URLSearchParams(search), [search]);
  const isAdmin = useAuthStore((s) => isAdminEmail(s.employee?.email));
  const isImpersonating = useAuthStore((s) => Boolean(s.impersonation?.active));
  const isProfileLoaded = useAuthStore((s) => Boolean(s.employee));

  if (!isProfileLoaded) return null;
  return (
    <SectionProcessPage
      group={params.get("group")}
      intentId={params.get("intent")}
      sections={V2_SHELL_SECTIONS}
      isAdmin={isAdmin}
      isImpersonating={isImpersonating}
      onNavigate={onNavigate}
      onGoHome={onGoHome}
    />
  );
};
