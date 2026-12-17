import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import type { CareSendNowResult } from "../../domain/customerCare";
import { customerCareApi } from "../customerCareApi";
import { customerCareKeys } from "../customerCareKeys";

type Translate = (key: string, fallback?: string) => string;

const k = (key: string) => `v2.customerCareGarage.toast.${key}`;

export type CareSendNowToast = {
  variant: "success" | "warning" | "destructive";
  key: string;
  fallback: string;
  description?: string;
};

/**
 * Toast theo kết quả gửi ngay. API trả 200 cả khi Zalo báo lỗi (tin đã lưu trạng thái lỗi),
 * nên phải đọc `status`: đã gửi → thành công; còn chờ (hoãn/thử lại) → cảnh báo; còn lại → lỗi kèm mã.
 */
export function careSendNowToast(result: CareSendNowResult): CareSendNowToast {
  if (result.status === "SENT" || result.status === "DELIVERED") {
    return { variant: "success", key: "sendNowSent", fallback: "Đã gửi tin" };
  }
  if (result.status === "PENDING") {
    return {
      variant: "warning",
      key: "sendNowPending",
      fallback: "Chưa gửi được, tin vẫn chờ gửi lại",
      description: result.skipReason ?? result.errorMessage ?? undefined,
    };
  }
  const code = result.errorCode !== null ? `[${result.errorCode}] ` : "";
  const detail = result.errorMessage ?? result.skipReason ?? result.status;
  return {
    variant: "destructive",
    key: "sendNowFailed",
    fallback: "Gửi tin thất bại",
    description: `${code}${detail}`,
  };
}

/** Gửi ngay một tin đang chờ; làm mới Nhật ký tin rồi báo kết quả thật của Zalo. */
export function useSendCareMessageNowMutation(
  t: Translate,
  onDone: () => void,
) {
  const queryClient = useQueryClient();
  const toast = useV2ToastStore.getState;
  return useMutation({
    mutationFn: (id: string) => customerCareApi.sendNow(id),
    onSuccess: async (result) => {
      await queryClient.invalidateQueries({ queryKey: customerCareKeys.all });
      const view = careSendNowToast(result);
      toast().showToast({
        variant: view.variant,
        title: t(k(view.key), view.fallback),
        description: view.description,
      });
      onDone();
    },
    onError: (error) => {
      const fallback = t(k("sendNowError"), "Không gửi ngay được");
      toast().showToast({
        variant: "destructive",
        title: fallback,
        description: extractV2ApiError(error, fallback),
      });
      onDone();
    },
  });
}
