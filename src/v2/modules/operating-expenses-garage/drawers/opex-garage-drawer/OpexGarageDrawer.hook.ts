import * as React from "react";
import {
  countRecurrencePeriods,
  defaultRecurrenceUntil,
  type OperatingExpenseFormValue,
  type OpexRecurrenceScope,
} from "@/v2/core/operating-expenses";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { useOpexGarageDetailQuery, useOpexGarageMutations } from "../../api";
import {
  isOpexFormValid,
  needsRecurringScope,
  toOpexForm,
} from "./OpexGarageDrawer.helper";
import {
  OpexDrawerMode,
  type OpexGarageDrawerProps,
} from "./OpexGarageDrawer.type";

/** Form, lưu (tạo/sửa/áp lặp tháng) và hộp chọn phạm vi lặp của drawer chi phí. */
export function useOpexGarageDrawer({ state, onClose }: OpexGarageDrawerProps) {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  const detail = useOpexGarageDetailQuery(
    state && !state.record ? (state.recordId ?? null) : null,
  );
  const record = state?.record ?? detail.data;
  const mode = state?.mode ?? OpexDrawerMode.VIEW;
  const [form, setForm] = React.useState<OperatingExpenseFormValue>(() =>
    toOpexForm(record, mode),
  );
  const [scopeOpen, setScopeOpen] = React.useState(false);
  const { create, update, applyRecurring } = useOpexGarageMutations();

  React.useEffect(() => {
    setForm(toOpexForm(record, mode));
    setScopeOpen(false);
  }, [record, mode]);

  const patch = (p: Partial<OperatingExpenseFormValue>) =>
    setForm((f) => ({ ...f, ...p }));
  const fail = (error: unknown) =>
    showToast({
      title: extractV2ApiError(error, t("v2.opexGarage.toast.saveError")),
      variant: "destructive",
    });
  const done = (key: string, values?: Record<string, unknown>) => {
    showToast({
      title: t(`v2.opexGarage.toast.${key}`, values),
      variant: "success",
    });
    onClose();
  };

  const runScope = async (scope: OpexRecurrenceScope) => {
    if (!record) return;
    try {
      const res = await applyRecurring.mutateAsync({
        id: record.id,
        scope,
        form,
      });
      setScopeOpen(false);
      done("recurring", { updated: res.updated, created: res.created });
    } catch (error) {
      fail(error);
    }
  };

  const save = async () => {
    if (!isOpexFormValid(form)) {
      showToast({
        title: t("v2.opexGarage.drawer.required"),
        variant: "warning",
      });
      return;
    }
    if (mode === OpexDrawerMode.EDIT && needsRecurringScope(record, form)) {
      setScopeOpen(true);
      return;
    }
    try {
      if (mode === OpexDrawerMode.EDIT && record) {
        await update.mutateAsync({ id: record.id, form });
        done("updated");
      } else {
        await create.mutateAsync(form);
        done("created");
      }
    } catch (error) {
      fail(error);
    }
  };

  const period = { year: form.periodYear, month: form.periodMonth };
  const until =
    form.recurrenceUntilYear && form.recurrenceUntilMonth
      ? { year: form.recurrenceUntilYear, month: form.recurrenceUntilMonth }
      : defaultRecurrenceUntil(period);

  return {
    t,
    mode,
    record,
    form,
    patch,
    save,
    loading: detail.isLoading,
    saving: create.isPending || update.isPending,
    scopeOpen,
    closeScope: () => setScopeOpen(false),
    runScope,
    scopeSaving: applyRecurring.isPending,
    futureCount: form.recurring ? countRecurrencePeriods(period, until) : 0,
  };
}

export type OpexGarageDrawerController = ReturnType<typeof useOpexGarageDrawer>;
