import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import type {
  CareCampaign,
  CareFeedbackHandlingStatus,
  CareSettingPatch,
  CareTestSendResult,
} from "../../domain/customerCare";
import { customerCareApi } from "../customerCareApi";
import { customerCareKeys } from "../customerCareKeys";

type Translate = (key: string, fallback?: string) => string;

const k = (key: string) => `v2.customerCareGarage.toast.${key}`;
const toast = useV2ToastStore.getState;

/** Mutation chung: thành công thì làm mới cache của họ và báo toast; lỗi hiện thông báo của API. */
function useCareMutation<I, O>(
  t: Translate,
  mutationFn: (input: I) => Promise<O>,
  texts: { success: [string, string]; error: [string, string] },
  onDone?: (result: O) => void,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: customerCareKeys.all });
      toast().showToast({
        variant: "success",
        title: t(k(texts.success[0]), texts.success[1]),
      });
      onDone?.(result);
    },
    onError: (error) => {
      const fallback = t(k(texts.error[0]), texts.error[1]);
      toast().showToast({
        variant: "destructive",
        title: fallback,
        description: extractV2ApiError(error, fallback),
      });
    },
  });
}

export const useUpdateCareSettingMutation = (t: Translate) =>
  useCareMutation(
    t,
    ({ key, patch }: { key: CareCampaign; patch: CareSettingPatch }) =>
      customerCareApi.updateSetting(key, patch),
    {
      success: ["settingSaved", "Đã lưu cài đặt"],
      error: ["settingError", "Không lưu được cài đặt"],
    },
  );

export const useTestSendCareMutation = (
  t: Translate,
  onDone: (result: CareTestSendResult) => void,
) =>
  useCareMutation(
    t,
    ({ key, phoneLocal }: { key: CareCampaign; phoneLocal: string }) =>
      customerCareApi.testSend(key, phoneLocal),
    {
      success: ["testSent", "Đã gửi thử, xem kết quả bên dưới"],
      error: ["testError", "Gửi thử thất bại"],
    },
    onDone,
  );

export const useUpdateFeedbackHandlingMutation = (
  t: Translate,
  onDone: () => void,
) =>
  useCareMutation(
    t,
    ({
      id,
      handlingStatus,
      handlingNote,
    }: {
      id: string;
      handlingStatus: CareFeedbackHandlingStatus;
      handlingNote: string;
    }) =>
      customerCareApi.updateFeedbackHandling(id, {
        handlingStatus,
        handlingNote: handlingNote.trim() || undefined,
      }),
    {
      success: ["handlingSaved", "Đã cập nhật xử lý đánh giá"],
      error: ["handlingError", "Không cập nhật được xử lý"],
    },
    onDone,
  );

export const useCreateOptOutMutation = (t: Translate, onDone: () => void) =>
  useCareMutation(
    t,
    customerCareApi.createOptOut,
    {
      success: ["optOutCreated", "Đã thêm số không nhận tin"],
      error: ["optOutCreateError", "Không thêm được số"],
    },
    onDone,
  );

export const useRevokeOptOutMutation = (t: Translate, onDone: () => void) =>
  useCareMutation(
    t,
    ({ id, reason }: { id: string; reason: string }) =>
      customerCareApi.revokeOptOut(id, reason),
    {
      success: ["optOutRevoked", "Đã gỡ cờ không nhận tin"],
      error: ["optOutRevokeError", "Không gỡ được cờ"],
    },
    onDone,
  );
