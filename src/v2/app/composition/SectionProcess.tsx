import * as React from "react";
import { useAuthStore } from "@/modules/auth/domain/authStore";
import { V2_SHELL_SECTIONS } from "@/v2/app/layouts/v2-app-layout/navigation";
import { CompanyFlowPage, SectionProcessPage } from "@/v2/modules/home";
import { isAdminEmail } from "@/v2/shared/utils/v2AdminEmail";

export interface SectionProcessProps {
  /** Mở trang theo id mục menu, kèm tab và tham số URL thêm (ví dụ `branch`) nếu có. */
  onNavigate: (
    pageId: string,
    tab?: string,
    query?: Record<string, string>,
  ) => void;
  onGoHome: () => void;
  /** Mở trang quy trình của một phân hệ (`/workflow?group=`). */
  onOpenProcess: (group: string) => void;
  /** Mở sơ đồ toàn công ty (`/workflow` không tham số). */
  onOpenCompany: () => void;
}

const subscribe = (onChange: () => void) => {
  window.addEventListener("popstate", onChange);
  return () => window.removeEventListener("popstate", onChange);
};
const readSearch = () => window.location.search;

/** Ghi tham số lên URL mà không thêm bước lịch sử, rồi báo cho nơi đang đọc URL; `null` là bỏ tham số. */
const writeParams = (params: Record<string, string | null>) => {
  const url = new URL(window.location.href);
  for (const [name, value] of Object.entries(params)) {
    if (value) url.searchParams.set(name, value);
    else url.searchParams.delete(name);
  }
  if (url.search === window.location.search) return;
  window.history.replaceState(window.history.state, "", url);
  window.dispatchEvent(new PopStateEvent("popstate"));
};

/** Câu "Tôi muốn…" và vị trí trên lưu đồ thay nhau: chọn cái này thì bỏ cái kia. */
const writeIntent = (intent: string | null) =>
  writeParams({ intent, flow: null, step: null });
const writePosition = (position: { flowId: string; stepId: string | null }) =>
  writeParams({ intent: null, flow: position.flowId, step: position.stepId });

/**
 * Ghép trang quy trình với menu của shell, người đang đăng nhập và tham số trên URL.
 * Không có `group`: sơ đồ toàn công ty (tầng 1). Có `group`: quy trình của phân hệ đó
 * (tầng 2), trang tự hiện 403 khi người xem không mở được trang nào của phân hệ.
 */
export const SectionProcess: React.FC<SectionProcessProps> = ({
  onNavigate,
  onGoHome,
  onOpenProcess,
  onOpenCompany,
}) => {
  const search = React.useSyncExternalStore(subscribe, readSearch);
  const params = React.useMemo(() => new URLSearchParams(search), [search]);
  const isAdmin = useAuthStore((s) => isAdminEmail(s.employee?.email));
  const isImpersonating = useAuthStore((s) => Boolean(s.impersonation?.active));
  const isProfileLoaded = useAuthStore((s) => Boolean(s.employee));

  if (!isProfileLoaded) return null;
  const group = params.get("group");
  if (!group) {
    return (
      <CompanyFlowPage
        sections={V2_SHELL_SECTIONS}
        isAdmin={isAdmin}
        isImpersonating={isImpersonating}
        onNavigate={onNavigate}
        onOpenProcess={onOpenProcess}
      />
    );
  }
  return (
    <SectionProcessPage
      group={group}
      intentId={params.get("intent")}
      flowId={params.get("flow")}
      stepId={params.get("step")}
      onPositionChange={writePosition}
      sections={V2_SHELL_SECTIONS}
      isAdmin={isAdmin}
      isImpersonating={isImpersonating}
      onNavigate={onNavigate}
      onGoHome={onGoHome}
      onOpenCompany={onOpenCompany}
      onIntentChange={writeIntent}
    />
  );
};
