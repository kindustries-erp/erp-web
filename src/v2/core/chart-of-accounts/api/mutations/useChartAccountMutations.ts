import {
  useMutation,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import type { ChartAccountFormValue } from "../../domain/chartAccount";
import { chartAccountsV2Api } from "../chartAccountsApi";
import { chartAccountsKeys } from "../queries/chartAccountsKeys";

type Translate = (key: string, fallback?: string) => string;

/** Khóa cache của các ô chọn tài khoản ngoài họ này */
const PICKER_KEY = /^chart-?of-?accounts/i;

/** Làm mới danh sách, chi tiết và mọi ô chọn tài khoản */
export const refreshChartAccounts = (queryClient: QueryClient) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: chartAccountsKeys.all }),
    queryClient.invalidateQueries({
      predicate: (query) => PICKER_KEY.test(String(query.queryKey[0])),
    }),
  ]);

const showError = (error: unknown, fallback: string) =>
  useV2ToastStore.getState().showToast({
    variant: "destructive",
    title: fallback,
    description: extractV2ApiError(error, fallback),
  });

/** Tạo mới hoặc cập nhật; lỗi (trùng mã, vòng cha con) hiện nguyên văn từ API */
export function useSaveChartAccountMutation(t: Translate, onSaved: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string | null; form: ChartAccountFormValue }) =>
      input.id
        ? chartAccountsV2Api.update(input.id, input.form)
        : chartAccountsV2Api.create(input.form),
    onSuccess: async () => {
      await refreshChartAccounts(queryClient);
      useV2ToastStore.getState().showToast({
        variant: "success",
        title: t("v2.chartOfAccounts.form.saveSuccess", "Đã lưu thành công"),
      });
      onSaved();
    },
    onError: (error) =>
      showError(
        error,
        t("v2.chartOfAccounts.form.saveError", "Không thể lưu dữ liệu"),
      ),
  });
}

export function useRemoveChartAccountMutation(
  t: Translate,
  onRemoved: () => void,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => chartAccountsV2Api.remove(id),
    onSuccess: async () => {
      await refreshChartAccounts(queryClient);
      useV2ToastStore.getState().showToast({
        variant: "success",
        title: t("v2.chartOfAccounts.delete.success", "Đã xóa"),
      });
      onRemoved();
    },
    onError: (error) =>
      showError(error, t("v2.chartOfAccounts.delete.error", "Không thể xóa")),
  });
}
