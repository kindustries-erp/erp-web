import type * as React from "react";
import { V2Button, V2EmptyState, V2Loading } from "@/v2/shared/components";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import "../../../reconciliation.locale";
import type { useReconciliationSession } from "../../../hooks/useReconciliationSession";
import { useReconciliationText } from "../../../hooks/useReconciliationText";

interface SessionView {
  id: string;
  version: number;
}

export interface ReconciliationPageTools {
  /** Lấy số liệu mới, giữ nháp ở bản `version`. */
  onRefresh: (version: number) => void;
  /** Đọc lại phiên từ máy chủ (sau khi ghi, hoặc nháp đổi ở nơi khác). */
  onReload: () => void;
  refreshing: boolean;
  onClose: () => void;
}

export interface ReconciliationPageProps<View extends SessionView> {
  /** Link có đủ phạm vi đối soát. */
  hasScope: boolean;
  session: Pick<
    ReturnType<typeof useReconciliationSession<unknown, View>>,
    "query" | "refresh" | "reload"
  >;
  /** Trang để về khi trình duyệt không cho đóng tab. */
  homeUrl: string;
  children: (view: View, tools: ReconciliationPageTools) => React.ReactNode;
}

/** Vỏ trang đối soát ở tab riêng: thiếu kỳ, đang tải, lỗi, và các lệnh lấy lại số liệu. */
export function ReconciliationPage<View extends SessionView>({
  hasScope,
  session: { query, refresh, reload },
  homeUrl,
  children,
}: ReconciliationPageProps<View>) {
  const k = useReconciliationText();
  const showToast = useV2ToastStore((s) => s.showToast);
  const onClose = () => {
    window.close();
    window.setTimeout(() => window.location.assign(homeUrl), 200);
  };
  const onError = (error: unknown) =>
    showToast({
      title: extractV2ApiError(error, k("page.refreshError")),
      variant: "destructive",
    });
  const back = (
    <V2Button variant="outline" onClick={onClose}>
      {k("page.close")}
    </V2Button>
  );
  if (!hasScope) {
    return (
      <V2EmptyState
        title={k("page.noScope")}
        description={k("page.noScopeHint")}
        action={back}
      />
    );
  }
  if (query.isPending) return <V2Loading text={k("page.loading")} />;
  if (query.isError) {
    return (
      <V2EmptyState
        title={k("page.loadError")}
        description={extractV2ApiError(query.error, "")}
        action={
          <div className="flex gap-2">
            <V2Button onClick={() => void query.refetch()}>
              {k("page.retry")}
            </V2Button>
            {back}
          </div>
        }
      />
    );
  }
  const view = query.data;
  return children(view, {
    onClose,
    refreshing: refresh.isPending || reload.isPending,
    onReload: () => reload.mutate(view.id, { onError }),
    onRefresh: (version) =>
      refresh.mutate(
        { id: view.id, version },
        {
          onSuccess: () =>
            showToast({ title: k("page.refreshed"), variant: "success" }),
          onError,
        },
      ),
  });
}
ReconciliationPage.displayName = "ReconciliationPage";
