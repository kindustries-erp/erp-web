import { useV2DebouncedValue } from "@/v2/shared/hooks/useV2DebouncedValue";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import {
  useSettlementMutation,
  useSettlementPreviewQuery,
  type SettlementCommand,
} from "../../api/queries/useCaseSettlement";

const KEY = "v2.garageCaseSettlement";

/**
 * Xem trước rồi ghi một lệnh. Đang gõ thì chưa chạy thử; `loading` giữ `true` tới khi kết quả ứng với đúng
 * lựa chọn đang hiện, để không lưu theo bản xem trước cũ.
 */
export function useSettlementCommand(
  caseId: string,
  command: SettlementCommand | null,
  success: "saved" | "released" | "cancelled",
  onDone: () => void,
) {
  const { t } = useV2Translation();
  const serialized = command && JSON.stringify(command);
  const settled = useV2DebouncedValue(serialized);
  const current = settled === serialized;
  const preview = useSettlementPreviewQuery(caseId, current ? command : null);
  const toast = (title: string, variant: "success" | "destructive") =>
    useV2ToastStore.getState().showToast({ title, variant });
  const mutation = useSettlementMutation({
    onSuccess: () => {
      toast(t(`${KEY}.toast.${success}`), "success");
      onDone();
    },
    onError: (error) =>
      toast(extractV2ApiError(error, t(`${KEY}.toast.failed`)), "destructive"),
  });

  return {
    result: preview.data,
    loading: !!command && (!current || preview.isFetching),
    failure:
      current && preview.error
        ? extractV2ApiError(preview.error, t(`${KEY}.preview.failed`))
        : null,
    saving: mutation.isPending,
    submit: () => command && mutation.mutate(command),
  };
}
