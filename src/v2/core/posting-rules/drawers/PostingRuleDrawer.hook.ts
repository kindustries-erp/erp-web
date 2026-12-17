import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  chartAccountLabel,
  useChartAccountOptionsQuery,
} from "@/v2/core/chart-of-accounts";
import { useDrawerCancelEdit } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useSavePostingRuleMutation } from "../api/mutations/usePostingRuleMutations";
import { postingRulesV2Api } from "../api/postingRulesApi";
import { postingRulesKeys } from "../api/queries/postingRulesKeys";
import { useClassificationOptions } from "../api/queries/useClassificationOptions";
import {
  emptyPostingRuleForm,
  isPostingRuleFormDirty,
  toPostingRuleForm,
  validatePostingRuleForm,
  type PostingRuleError,
  type PostingRuleFormValue,
} from "../domain/postingRule";

export interface PostingRuleDrawerProps {
  open: boolean;
  recordId: string | null;
  mode: "view" | "edit";
  canUpdate: boolean;
  /** Giá trị điền sẵn khi tạo mới */
  initialValue?: PostingRuleFormValue;
  onClose: () => void;
}

export function usePostingRuleDrawer(props: PostingRuleDrawerProps) {
  const { t } = useV2Translation();
  const [mode, setMode] = React.useState(props.mode);
  const [form, setFormState] = React.useState(
    () => props.initialValue ?? emptyPostingRuleForm(),
  );
  const [initial, setInitial] = React.useState(form);
  const [error, setError] = React.useState<PostingRuleError | null>(null);
  const creating = !props.recordId;
  const detail = useQuery({
    queryKey: postingRulesKeys.detail(props.recordId ?? "new"),
    queryFn: () => postingRulesV2Api.get(props.recordId!),
    enabled: props.open && Boolean(props.recordId),
  });
  const accounts = useChartAccountOptionsQuery(props.open);
  const classifications = useClassificationOptions();

  React.useEffect(() => {
    if (!detail.data) return;
    const loaded = toPostingRuleForm(detail.data);
    setFormState(loaded);
    setInitial(loaded);
  }, [detail.data]);

  const save = useSavePostingRuleMutation(t, props.onClose);
  const dirty = isPostingRuleFormDirty(form, initial);
  const reset = React.useCallback(() => {
    setFormState(initial);
    setError(null);
  }, [initial]);
  const cancel = useDrawerCancelEdit({
    creating,
    dirty,
    onClose: props.onClose,
    onReset: reset,
    onBackToView: () => setMode("view"),
  });

  return {
    t,
    mode,
    setMode,
    creating,
    viewing: mode === "view" && !creating,
    loading: detail.isFetching,
    saving: save.isPending,
    dirty,
    form,
    setForm: (patch: Partial<PostingRuleFormValue>) =>
      setFormState((current) => ({ ...current, ...patch })),
    classifications: classifications.byScope,
    accounts: (accounts.data ?? []).map((a) => ({
      value: a.id,
      label: chartAccountLabel(a.accountCode, a.accountName),
    })),
    error,
    submit: () => {
      const invalid = validatePostingRuleForm(form);
      setError(invalid);
      if (!invalid) save.mutate({ id: props.recordId, form });
    },
    ...cancel,
  };
}
