import { useMutation } from "@tanstack/react-query";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import {
  useV2QuestionChat,
  type V2QuestionChatEntry,
} from "@/v2/shared/hooks/useV2QuestionChat";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type {
  DebtDiagnosisAnswer,
  DebtDiagnosisApi,
  DebtDiagnosisConfirmInput,
} from "../domain/types/debtDiagnosis.types";

export type DebtDiagnosisEntry = V2QuestionChatEntry<DebtDiagnosisAnswer>;

/** Chuỗi hỏi đáp và thao tác xác nhận. Xác nhận xong thì hỏi lại đúng câu đó để cập nhật kết quả. */
export function useDebtDiagnosisChat(api: DebtDiagnosisApi) {
  const { t } = useV2Translation();
  const { entries, ask, patch, asking } = useV2QuestionChat({
    ask: api.ask,
    errorText: t("v2.debts.diagnosis.error"),
  });

  const change = async (
    entry: DebtDiagnosisEntry,
    run?: () => Promise<void>,
  ) => {
    await run?.();
    patch(entry.id, {
      answer: await (entry.refId
        ? api.ask(entry.query, entry.refId)
        : api.ask(entry.query)),
      error: undefined,
    });
  };
  const changeMutation = useMutation({
    mutationFn: ({
      entry,
      run,
    }: {
      entry: DebtDiagnosisEntry;
      run?: () => Promise<void>;
    }) => change(entry, run),
    onError: (error, { entry, run }) =>
      patch(entry.id, {
        error: extractV2ApiError(
          error,
          t(`v2.debts.diagnosis.${run ? "confirmError" : "error"}`),
        ),
      }),
  });

  return {
    entries,
    ask,
    asking,
    saving: changeMutation.isPending,
    confirm: (entry: DebtDiagnosisEntry, input: DebtDiagnosisConfirmInput) =>
      changeMutation.mutate({ entry, run: () => api.confirm(input) }),
    /** Hỏi lại đúng câu đó sau khi dữ liệu đã đổi (vd. vừa lập phiếu thu). */
    refresh: (entry: DebtDiagnosisEntry) => changeMutation.mutate({ entry }),
    removeConfirmation: (entry: DebtDiagnosisEntry, id: string) =>
      changeMutation.mutate({ entry, run: () => api.removeConfirmation(id) }),
  };
}
