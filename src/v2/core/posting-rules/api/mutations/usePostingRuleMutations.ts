import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import type { PostingRuleFormValue } from "../../domain/postingRule";
import { postingRulesV2Api } from "../postingRulesApi";
import { postingRulesKeys } from "../queries/postingRulesKeys";

type Translate = (key: string, fallback?: string) => string;

const notify = (title: string, error?: unknown) =>
  useV2ToastStore.getState().showToast({
    variant: error ? "destructive" : "success",
    title,
    description: error ? extractV2ApiError(error, title) : undefined,
  });

export function useSavePostingRuleMutation(t: Translate, onSaved: () => void) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { id: string | null; form: PostingRuleFormValue }) =>
      postingRulesV2Api.save(input.id, input.form),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: postingRulesKeys.all });
      notify(t("v2.postingRules.form.saveSuccess", "Đã lưu quy tắc"));
      onSaved();
    },
    onError: (error) =>
      notify(t("v2.postingRules.form.saveError", "Không thể lưu"), error),
  });
}

export function useRemovePostingRuleMutation(
  t: Translate,
  onRemoved: () => void,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => postingRulesV2Api.remove(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: postingRulesKeys.all });
      notify(t("v2.postingRules.delete.success", "Đã xóa quy tắc"));
      onRemoved();
    },
    onError: (error) =>
      notify(t("v2.postingRules.delete.error", "Không thể xóa"), error),
  });
}
