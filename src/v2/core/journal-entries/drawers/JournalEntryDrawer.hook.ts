import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  chartAccountLabel,
  useChartAccountBranchesQuery,
  useChartAccountOptionsQuery,
} from "@/v2/core/chart-of-accounts";
import { useDrawerCancelEdit } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useSaveJournalEntryMutation } from "../api/mutations/useJournalEntryMutations";
import { journalEntriesV2Api } from "../api/journalEntriesApi";
import { journalEntriesKeys } from "../api/queries/journalEntriesKeys";
import {
  emptyJournalForm,
  isJournalFormDirty,
  toJournalForm,
  toJournalPayload,
  validateJournalForm,
  type JournalEntry,
  type JournalEntryFormValue,
  type JournalFormError,
} from "../domain/journalEntry";

export interface JournalEntryDrawerProps {
  /** Mở bút toán cặp của cùng chứng từ ngay trong drawer */
  onOpenEntry?: (id: string) => void;
  open: boolean;
  entryId: string;
  canUpdate: boolean;
  canApprove: boolean;
  canReject: boolean;
  canDelete: boolean;
  onApprove: (entry: JournalEntry) => void;
  onReject: (entry: JournalEntry) => void;
  onCancelEntry: (entry: JournalEntry) => void;
  onRemove: (entry: JournalEntry) => void;
  onClose: () => void;
}

export function useJournalEntryDrawer(props: JournalEntryDrawerProps) {
  const { t } = useV2Translation();
  const [mode, setMode] = React.useState<"view" | "edit">("view");
  const [form, setFormState] = React.useState(emptyJournalForm);
  const [initial, setInitial] = React.useState(form);
  const [error, setError] = React.useState<JournalFormError | null>(null);
  const detail = useQuery({
    queryKey: journalEntriesKeys.detail(props.entryId),
    queryFn: () => journalEntriesV2Api.get(props.entryId),
    enabled: props.open,
  });
  const accounts = useChartAccountOptionsQuery(props.open);
  const branches = useChartAccountBranchesQuery(props.open);
  const branchNames = React.useMemo(
    () => new Map((branches.data ?? []).map((b) => [b.value, b.label])),
    [branches.data],
  );
  const accountInfo = React.useMemo(
    () =>
      new Map(
        (accounts.data ?? []).map((a) => [
          a.id,
          { code: a.accountCode, name: a.accountName },
        ]),
      ),
    [accounts.data],
  );
  // Tài khoản mẹ đã tách không hạch toán tay được; vẫn giữ nếu dòng đang trỏ tới
  const accountOptions = React.useMemo(() => {
    const used = new Set(initial.lines.map((line) => line.accountId));
    return (accounts.data ?? [])
      .filter((a) => a.isPostable !== false || used.has(a.id))
      .map((a) => ({
        value: a.id,
        label: chartAccountLabel(a.accountCode, a.accountName),
      }));
  }, [accounts.data, initial]);

  React.useEffect(() => {
    if (!detail.data) return;
    const loaded = toJournalForm(detail.data);
    setFormState(loaded);
    setInitial(loaded);
  }, [detail.data]);

  const save = useSaveJournalEntryMutation(t, () => setMode("view"));
  const dirty = isJournalFormDirty(form, initial);
  const reset = React.useCallback(() => {
    setFormState(initial);
    setError(null);
  }, [initial]);
  const cancel = useDrawerCancelEdit({
    creating: false,
    dirty,
    onClose: props.onClose,
    onReset: reset,
    onBackToView: () => setMode("view"),
  });

  return {
    t,
    mode,
    setMode,
    viewing: mode === "view",
    entry: detail.data,
    loading: detail.isFetching,
    saving: save.isPending,
    dirty,
    form,
    setForm: (patch: Partial<JournalEntryFormValue>) =>
      setFormState((current) => ({ ...current, ...patch })),
    accounts: accountOptions,
    accountInfo,
    branchNames,
    error,
    submit: () => {
      const invalid = validateJournalForm(form);
      setError(invalid);
      if (!invalid && detail.data) {
        save.mutate({
          id: props.entryId,
          payload: toJournalPayload(form, detail.data),
        });
      }
    },
    ...cancel,
  };
}
