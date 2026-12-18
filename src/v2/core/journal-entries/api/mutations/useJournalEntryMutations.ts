import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { journalEntriesV2Api, type SyncInput } from "../journalEntriesApi";
import { journalEntriesKeys } from "../queries/journalEntriesKeys";

type Translate = (key: string, fallback?: string) => string;

export type JournalAction = "reject" | "cancel" | "remove";

const SUCCESS: Record<JournalAction, string> = {
  reject: "Đã từ chối bút toán",
  cancel: "Đã hủy bút toán",
  remove: "Đã xóa bút toán",
};

const toastError = (title: string, error: unknown) =>
  useV2ToastStore.getState().showToast({
    variant: "destructive",
    title,
    description: extractV2ApiError(error, title),
  });

const toastOk = (title: string) =>
  useV2ToastStore.getState().showToast({ variant: "success", title });

const useRefresh = () => {
  const queryClient = useQueryClient();
  return () =>
    queryClient.invalidateQueries({ queryKey: journalEntriesKeys.all });
};

export function useSaveJournalEntryMutation(t: Translate, onSaved: () => void) {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (input: { id: string; payload: object }) =>
      journalEntriesV2Api.update(input.id, input.payload),
    onSuccess: async () => {
      await refresh();
      toastOk(t("v2.journalEntries.toast.saved", "Đã lưu bút toán"));
      onSaved();
    },
    onError: (error) =>
      toastError(
        t("v2.journalEntries.toast.saveError", "Không thể lưu"),
        error,
      ),
  });
}

export function useJournalActionMutation(t: Translate, onDone: () => void) {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (input: {
      action: JournalAction;
      id: string;
      reason: string;
    }) =>
      input.action === "remove"
        ? journalEntriesV2Api.remove(input.id)
        : journalEntriesV2Api[input.action](input.id, input.reason),
    onSuccess: async (_, { action }) => {
      await refresh();
      toastOk(t(`v2.journalEntries.toast.${action}`, SUCCESS[action]));
      onDone();
    },
    onError: (error) =>
      toastError(
        t("v2.journalEntries.toast.actionError", "Không thực hiện được"),
        error,
      ),
  });
}

/** Kết quả và lỗi theo từng bút toán do nơi gọi hiển thị */
export function useApproveJournalMutation(t: Translate) {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (input: { ids: string[]; acceptStale?: boolean }) =>
      journalEntriesV2Api.approve(input.ids, input.acceptStale),
    onSuccess: async () => {
      await refresh();
    },
    onError: (error) =>
      toastError(
        t("v2.journalEntries.toast.approveError", "Không thể duyệt"),
        error,
      ),
  });
}

export function useSyncJournalMutation(t: Translate) {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: (input: SyncInput) => journalEntriesV2Api.sync(input),
    onSuccess: async () => {
      await refresh();
    },
    onError: (error) =>
      toastError(
        t("v2.journalEntries.toast.syncError", "Không thể tạo bút toán"),
        error,
      ),
  });
}
