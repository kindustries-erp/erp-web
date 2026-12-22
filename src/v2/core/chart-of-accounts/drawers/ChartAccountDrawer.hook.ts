import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { useDrawerCancelEdit } from "@/v2/shared/components";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { chartAccountsV2Api } from "../api/chartAccountsApi";
import {
  useGenerateChildAccountsMutation,
  useSaveChartAccountMutation,
} from "../api/mutations/useChartAccountMutations";
import { chartAccountsKeys } from "../api/queries/chartAccountsKeys";
import { useChartAccountBranchesQuery } from "../api/queries/useChartAccountBranchesQuery";
import { useChartAccountOptionsQuery } from "../api/queries/useChartAccountOptionsQuery";
import {
  chartAccountInvoiceLabel,
  chartAccountSplitLabel,
} from "../components/organisms/chart-account-table/ChartAccountTable.dimensionColumns";
import {
  emptyChartAccountForm,
  type ChartAccountFormValue,
} from "../domain/chartAccount";
import {
  chartAccountLabel,
  isChartAccountFormDirty,
  isChildChartAccount,
  toChartAccountForm,
  validateChartAccountForm,
} from "../domain/chartAccountRules";

export interface ChartAccountDrawerState {
  open: boolean;
  recordId: string | null;
  mode: "view" | "edit";
  canUpdate: boolean;
  onClose: () => void;
}

export function useChartAccountDrawer(state: ChartAccountDrawerState) {
  const { t } = useV2Translation();
  const [mode, setMode] = React.useState(state.mode);
  const [form, setForm] = React.useState(emptyChartAccountForm);
  const [initial, setInitial] = React.useState(emptyChartAccountForm);
  const [errorField, setErrorField] = React.useState<string | null>(null);
  const creating = !state.recordId;
  const detail = useQuery({
    queryKey: chartAccountsKeys.detail(state.recordId ?? "new"),
    queryFn: () => chartAccountsV2Api.get(state.recordId!),
    enabled: state.open && Boolean(state.recordId),
  });
  const options = useChartAccountOptionsQuery(state.open);
  const account = state.recordId ? (detail.data ?? null) : null;
  const isChild = isChildChartAccount(account);
  const branches = useChartAccountBranchesQuery(state.open && isChild);
  const [generateOpen, setGenerateOpen] = React.useState(false);
  const generate = useGenerateChildAccountsMutation(t, () =>
    setGenerateOpen(false),
  );

  React.useEffect(() => setMode(state.mode), [state.mode, state.open]);
  React.useEffect(() => {
    if (!state.open) return;
    setErrorField(null);
    if (detail.data) {
      const loaded = toChartAccountForm(detail.data);
      setForm(loaded);
      setInitial(loaded);
    } else if (!state.recordId) {
      const fresh = emptyChartAccountForm();
      setForm(fresh);
      setInitial(fresh);
    }
  }, [state.open, state.recordId, detail.data]);

  React.useEffect(() => {
    if (!detail.error) return;
    const fallback = t(
      "v2.chartOfAccounts.form.loadError",
      "Không thể tải dữ liệu",
    );
    useV2ToastStore.getState().showToast({
      variant: "destructive",
      title: fallback,
      description: extractV2ApiError(detail.error, fallback),
    });
  }, [detail.error, t]);

  const save = useSaveChartAccountMutation(t, state.onClose);

  const setField = <K extends keyof ChartAccountFormValue>(
    key: K,
    value: ChartAccountFormValue[K],
  ) => setForm((current) => ({ ...current, [key]: value }));

  const requiredMessage = t(
    "v2.chartOfAccounts.form.required",
    "Trường này là bắt buộc",
  );
  const submit = () => {
    const missing = validateChartAccountForm(form);
    setErrorField(missing);
    if (missing) {
      useV2ToastStore.getState().showToast({
        variant: "destructive",
        title: t("v2.chartOfAccounts.form.missingInfo", "Thiếu thông tin"),
        description: requiredMessage,
      });
      return;
    }
    save.mutate({ id: state.recordId, form });
  };

  const dirty = isChartAccountFormDirty(form, initial);
  const resetEdit = React.useCallback(() => {
    setForm(initial);
    setErrorField(null);
  }, [initial]);
  const cancel = useDrawerCancelEdit({
    creating,
    dirty,
    onClose: state.onClose,
    onReset: resetEdit,
    onBackToView: () => setMode("view"),
  });

  const parentOptions = (options.data ?? []).filter(
    (account) => account.id !== state.recordId,
  );
  const parent = parentOptions.find((account) => account.id === form.parentId);

  return {
    form,
    setField,
    mode,
    setMode,
    creating,
    viewing: mode === "view" && !creating,
    loading: detail.isFetching,
    saving: save.isPending,
    dirty,
    ...cancel,
    parentOptions,
    parentLabel: parent
      ? chartAccountLabel(parent.accountCode, parent.accountName)
      : "",
    errorField,
    errorMessage: requiredMessage,
    submit,
    isChild,
    branchLabel:
      branches.data?.find((b) => b.value === account?.branchId)?.label ?? "",
    invoiceLabel: chartAccountInvoiceLabel(t, account?.invoiceFlag),
    splitLabel: account ? chartAccountSplitLabel(t, account) : "",
    /** Chỉ sinh con khi công tắc tách đã được lưu trên tài khoản thường */
    canGenerate:
      state.canUpdate && Boolean(account?.isSplit) && !isChild && !dirty,
    generateOpen,
    setGenerateOpen,
    generating: generate.isPending,
    confirmGenerate: () => {
      if (state.recordId) generate.mutate(state.recordId);
    },
  };
}
