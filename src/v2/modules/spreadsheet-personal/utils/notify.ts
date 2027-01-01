import {
  useV2ToastStore,
  type V2ToastVariant,
} from "@/v2/shared/stores/useV2ToastStore";

const show =
  (variant: V2ToastVariant) =>
  (title: string, options: { description?: string; duration?: number } = {}) =>
    useV2ToastStore.getState().showToast({ title, variant, ...options });

/** Thông báo của trang bảng tính, hiện qua `V2Toaster` gắn ở khung ứng dụng. */
export const notify = {
  success: show("success"),
  warning: show("warning"),
  error: show("destructive"),
};
