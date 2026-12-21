import "../garageCaseSync.locale";
import { RefreshCw } from "@/v2/shared/components/atoms";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { V2SyncProgress } from "@/v2/shared/components/molecules/v2-sync-progress";
import { V2StandardDrawer } from "@/v2/shared/components/organisms/v2-standard-drawer";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { useCaseBulkSync } from "../api/queries/useCaseSyncQueries";
import { GarageCaseSyncConditions } from "./GarageCaseSyncConditions";
import {
  hasSyncFailure,
  syncCurrentItem,
  syncProgressLogs,
  syncProgressPercent,
  syncProgressStatus,
} from "./GarageCaseSyncDrawer.helper";
import { useGarageCaseSyncPeriod } from "./GarageCaseSyncDrawer.period.hook";

const toast = (title: string, variant: "success" | "destructive") =>
  useV2ToastStore.getState().showToast({ title, variant });

export interface GarageCaseSyncDrawerProps {
  onClose: () => void;
}

/**
 * Đồng bộ sổ báo giá từ KGara cho mọi chi nhánh. Đóng drawer không dừng lượt đang chạy.
 *
 * @deprecated KGara đã ngừng (2026-12-20, KINDU-5634): giữ lại, không còn nút nào mở.
 */
export function GarageCaseSyncDrawer({ onClose }: GarageCaseSyncDrawerProps) {
  const { t } = useV2Translation();
  const period = useGarageCaseSyncPeriod();
  const sync = useCaseBulkSync({
    enabled: true,
    onFinished: (state) => {
      const failed = hasSyncFailure(state);
      toast(
        state.message ||
          (failed
            ? t("v2.garageCaseSync.toast.failed", "Đồng bộ có lỗi")
            : t("v2.garageCaseSync.toast.done", "Đồng bộ hoàn tất")),
        failed ? "destructive" : "success",
      );
    },
    onStartError: (error) =>
      toast(
        extractV2ApiError(
          error,
          t(
            "v2.garageCaseSync.toast.startFailed",
            "Không bắt đầu được đồng bộ",
          ),
        ),
        "destructive",
      ),
  });

  return (
    <V2StandardDrawer
      id="garage-case-sync-drawer"
      open
      mode="view"
      onClose={onClose}
      title={t("v2.garageCaseSync.title", "Đồng bộ sổ báo giá")}
      icon={<RefreshCw className="h-5 w-5" />}
      size="lg"
      layout="2-columns"
      fillHeight
      error={
        sync.statusError && !sync.state
          ? extractV2ApiError(
              sync.statusError,
              t(
                "v2.garageCaseSync.toast.statusFailed",
                "Không đọc được trạng thái đồng bộ",
              ),
            )
          : null
      }
      leftPanel={
        <DrawerSection
          title={t("v2.garageCaseSync.progress.title", "Tiến độ")}
          fillHeight
        >
          <V2SyncProgress
            status={syncProgressStatus(sync.state)}
            progress={syncProgressPercent(sync.state)}
            currentItem={syncCurrentItem(sync.state)}
            logs={syncProgressLogs(sync.state, t)}
            fillHeight
            labels={{
              empty: t(
                "v2.garageCaseSync.progress.empty",
                "Chưa có tiến trình",
              ),
              running: t("v2.garageCaseSync.progress.running", "Đang đồng bộ"),
              done: t("v2.garageCaseSync.progress.done", "Đã hoàn tất"),
              error: t("v2.garageCaseSync.progress.error", "Đồng bộ có lỗi"),
              currentItem: t(
                "v2.garageCaseSync.progress.currentItem",
                "Đang xử lý",
              ),
            }}
          />
        </DrawerSection>
      }
      rightPanel={
        <GarageCaseSyncConditions
          period={period}
          syncing={sync.starting || sync.running}
          onStart={() =>
            sync.start({
              scope: "cases",
              from: period.dateFrom,
              to: period.dateTo,
              forceDetails: false,
            })
          }
        />
      }
    />
  );
}
