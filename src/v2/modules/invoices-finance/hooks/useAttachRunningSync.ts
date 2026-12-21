import { useCallback } from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { useV2UiSettingsStore } from "@/v2/shared/stores/useV2UiSettingsStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { getDateTimePartsInTimezone } from "@/v2/shared/utils/v2TimezoneHelper";
import type { TrackedSyncRun } from "./invoiceSyncRuns.helper";
import type { useInvoiceSyncRun } from "./useInvoiceSyncRun";

type SyncRun = Pick<
  ReturnType<typeof useInvoiceSyncRun>,
  "current" | "running" | "attach" | "fail"
>;

const K = "v2.invoicesSync.runs";

/** `runId` của lượt đang giữ khóa trong 409 `INVOICE_SYNC_RUNNING`, không có thì null. */
export function runningRunIdFromError(error: unknown): string | null {
  const res = (
    error as {
      response?: { status?: number; data?: { code?: string; runId?: unknown } };
    }
  )?.response;
  const runId = res?.data?.runId;
  return res?.status === 409 &&
    res.data?.code === "INVOICE_SYNC_RUNNING" &&
    typeof runId === "string" &&
    runId
    ? runId
    : null;
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Giờ:phút theo múi giờ người dùng chọn. */
export function formatRunStartTime(
  iso: string | null,
  timeZone: string,
): string {
  if (!iso) return "";
  const at = new Date(iso);
  if (Number.isNaN(at.getTime())) return "";
  const p = getDateTimePartsInTimezone(at, timeZone);
  return `${pad(p.hour)}:${pad(p.minute)}`;
}

/**
 * Nối drawer vào lượt đang chạy: request bị 409 kèm `runId` thì theo dõi lượt đó
 * thay vì báo lỗi; kèm dòng "Lượt đang chạy từ HH:mm · người chạy". Đóng drawer khi lượt
 * còn chạy thì không hỏi xác nhận, chỉ báo lượt chạy nền.
 */
export function useAttachRunningSync(stream: SyncRun) {
  const { t } = useV2Translation();
  const timeZone = useV2UiSettingsStore((s) => s.timezone);
  const showToast = useV2ToastStore((s) => s.showToast);
  const { attach, fail, running } = stream;

  const handleStartError = useCallback(
    (error: unknown, fallback: string) => {
      const runId = runningRunIdFromError(error);
      if (runId) attach(runId);
      else fail(extractV2ApiError(error, fallback));
    },
    [attach, fail],
  );

  const closeInBackground = useCallback(
    (onClose: () => void) => {
      if (running)
        showToast({
          title: t(`${K}.background`, "Đồng bộ vẫn chạy nền"),
          description: t(
            `${K}.backgroundHint`,
            "Mở lại drawer để xem tiếp tiến độ",
          ),
        });
      onClose();
    },
    [running, showToast, t],
  );

  const run: TrackedSyncRun | undefined = stream.current;
  const who = !run
    ? ""
    : run.startedByName ||
      (run.trigger === "cron"
        ? t(`${K}.cron`, "Tự động (cron)")
        : run.trigger === "hook"
          ? t(`${K}.hook`, "Sau lượt đồng bộ")
          : t(`${K}.you`, "bạn"));
  const notice =
    run?.status === "running"
      ? t(`${K}.notice`, {
          defaultValue: "Lượt đang chạy từ {{time}} · {{who}}",
          time: formatRunStartTime(run.startedAt, timeZone),
          who,
        })
      : null;

  return { handleStartError, notice, closeInBackground };
}
