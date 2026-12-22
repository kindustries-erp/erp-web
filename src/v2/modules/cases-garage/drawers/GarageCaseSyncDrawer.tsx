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
  /** Chỉ đồng bộ các tài khoản KGara này (`["OJ"]` = Phiếu dịch vụ OJ); bỏ trống là mọi tài khoản đang bật. */
  accountKeys?: string[];
}

/**
 * Đồng bộ sổ báo giá từ KGara. Đóng drawer không dừng lượt đang chạy.
 * KGara đã ngừng (2026-12-20, KINDU-5634); từ KINDU-5733 tab Phiếu dịch vụ OJ mở drawer này với
 * `accountKeys=["OJ"]` để đồng bộ riêng TK2.
 */
export function GarageCaseSyncDrawer({
  onClose,
  accountKeys,
}: GarageCaseSyncDrawerProps) {
  const { t } = useV2Translation();
  const accountScoped = Boolean(accountKeys?.length);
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
      title={
        accountScoped
          ? t("v2.garageCaseSync.oj.title", "Đồng bộ phiếu OJ từ KGara")
          : t("v2.garageCaseSync.title", "Đồng bộ sổ báo giá")
      }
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
          texts={
            accountScoped
              ? {
                  description: t(
                    "v2.garageCaseSync.oj.description",
                    "Đồng bộ phiếu dịch vụ OJ (tài khoản KGara OJ) về ERP. Tài khoản KGara chính vẫn đang khóa.",
                  ),
                  notice: t(
                    "v2.garageCaseSync.oj.notice",
                    "Chỉ tài khoản KGara OJ được bật lại. Phần đã sửa trên ERP (tiền, dòng, thông tin phiếu) được giữ nguyên, chỉ phần chưa sửa nhận giá trị mới từ KGara.",
                  ),
                }
              : undefined
          }
          onStart={() =>
            sync.start({
              scope: "cases",
              from: period.dateFrom,
              to: period.dateTo,
              forceDetails: false,
              ...(accountScoped ? { accountKeys } : {}),
            })
          }
        />
      }
    />
  );
}
