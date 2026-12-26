import * as React from "react";
import { useMutation } from "@tanstack/react-query";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type {
  DebtDiagnosisAnswer,
  DebtDiagnosisApi,
  DebtDiagnosisConfirmInput,
} from "../domain/types/debtDiagnosis.types";

export interface DebtDiagnosisEntry {
  id: number;
  question: string;
  answer?: DebtDiagnosisAnswer;
  error?: string;
}

/** Chuỗi hỏi đáp và thao tác xác nhận. Xác nhận xong thì hỏi lại đúng câu đó để cập nhật kết quả. */
export function useDebtDiagnosisChat(api: DebtDiagnosisApi) {
  const { t } = useV2Translation();
  const [entries, setEntries] = React.useState<DebtDiagnosisEntry[]>([]);
  const nextId = React.useRef(0);
  const patch = React.useCallback(
    (id: number, change: Partial<DebtDiagnosisEntry>) =>
      setEntries((list) =>
        list.map((e) => (e.id === id ? { ...e, ...change } : e)),
      ),
    [],
  );

  const askMutation = useMutation({
    mutationFn: ({ question }: { id: number; question: string }) =>
      api.ask(question),
    onSuccess: (answer, { id }) => patch(id, { answer, error: undefined }),
    onError: (error, { id }) =>
      patch(id, {
        error: extractV2ApiError(error, t("v2.debts.diagnosis.error")),
      }),
  });
  const { mutate: runAsk } = askMutation;

  const ask = React.useCallback(
    (question: string) => {
      const id = nextId.current++;
      setEntries((list) => [...list, { id, question }]);
      runAsk({ id, question });
    },
    [runAsk],
  );

  const change = async (
    entry: DebtDiagnosisEntry,
    run?: () => Promise<void>,
  ) => {
    await run?.();
    patch(entry.id, {
      answer: await api.ask(entry.question),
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
    asking: askMutation.isPending,
    saving: changeMutation.isPending,
    confirm: (entry: DebtDiagnosisEntry, input: DebtDiagnosisConfirmInput) =>
      changeMutation.mutate({ entry, run: () => api.confirm(input) }),
    /** Hỏi lại đúng câu đó sau khi dữ liệu đã đổi (vd. vừa lập phiếu thu). */
    refresh: (entry: DebtDiagnosisEntry) => changeMutation.mutate({ entry }),
    removeConfirmation: (entry: DebtDiagnosisEntry, id: string) =>
      changeMutation.mutate({ entry, run: () => api.removeConfirmation(id) }),
  };
}
