import * as React from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { V2Text, V2TypingIndicator } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import type {
  DebtDiagnosisApi,
  DebtDiagnosisReceiptSource,
} from "../../../domain/types/debtDiagnosis.types";
import { DebtDiagnosisCaseCard } from "./DebtDiagnosisCaseCard";
import { DebtDiagnosisRemoveModal } from "./DebtDiagnosisRemoveModal";

export interface DebtDiagnosisCasePanelProps {
  api: DebtDiagnosisApi;
  caseId: string;
  caseCode: string;
  onCreateReceipt?: (
    source: DebtDiagnosisReceiptSource,
    onCreated: () => void,
  ) => void;
}

/** Bảng kiểm công nợ của đúng một phiếu, đặt dưới thẻ phiếu ở chat khác. Phiếu không có công nợ thì không hiện gì. */
export const DebtDiagnosisCasePanel: React.FC<DebtDiagnosisCasePanelProps> = ({
  api,
  caseId,
  caseCode,
  onCreateReceipt,
}) => {
  const { t } = useV2Translation();
  const [removing, setRemoving] = React.useState<string | null>(null);
  const query = useQuery({
    queryKey: ["v2-debt-diagnosis-case", caseId],
    queryFn: () => api.ask(caseCode, caseId),
    staleTime: 0,
    // Mỗi lần hỏi là một lần kiểm tra mới; không dùng lại kết quả cũ.
    gcTime: 0,
    retry: false,
  });
  const change = useMutation({
    mutationFn: (run: () => Promise<void>) => run(),
    onSuccess: () => query.refetch(),
  });

  const failed = change.error ?? query.error;
  if (query.isPending)
    return <V2TypingIndicator label={t("v2.debts.diagnosis.checking")} />;
  const item =
    query.data?.type === "DIAGNOSIS" ? query.data.cases[0] : undefined;
  return (
    <div className="flex flex-col gap-2">
      {item && (
        <DebtDiagnosisCaseCard
          item={item}
          disabled={change.isPending || query.isFetching}
          onConfirm={(input) => change.mutate(() => api.confirm(input))}
          onRemove={setRemoving}
          onCreateReceipt={
            onCreateReceipt &&
            ((source) => onCreateReceipt(source, () => void query.refetch()))
          }
        />
      )}
      {failed && (
        <V2Text as="p" role="alert" className="text-sm text-destructive">
          {extractV2ApiError(
            failed,
            t(`v2.debts.diagnosis.${change.error ? "confirmError" : "error"}`),
          )}
        </V2Text>
      )}
      <DebtDiagnosisRemoveModal
        open={!!removing}
        onCancel={() => setRemoving(null)}
        onConfirm={() => {
          if (removing) change.mutate(() => api.removeConfirmation(removing));
          setRemoving(null);
        }}
      />
    </div>
  );
};
DebtDiagnosisCasePanel.displayName = "DebtDiagnosisCasePanel";
