import * as React from "react";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import { toLocalDateTime } from "@/v2/shared/components/molecules/v2-date-time-picker/V2DateTimePicker.helper";
import type { CashflowSourceType } from "../../api/dtos/cashflowManagement.dto";
import { useCashflowManagementMutations } from "../../api/mutations/useCashflowManagementMutations";
import { useCashflowBranchOptionsQuery } from "../../api/queries/useCashflowBranchOptionsQuery";
import { useCashflowAccountOptionsQuery } from "../../api/queries/useCashflowManagementQueries";
import {
  emptyCashflowManualForm,
  isCashflowManualFormDirty,
  patchCashflowManualForm,
  toCashflowManualPayload,
  validateCashflowManualForm,
  type CashflowManualFieldError,
  type CashflowManualForm,
} from "./CashflowManualDrawer.helper";

export interface CashflowManualDrawerProps {
  open: boolean;
  sourceType: CashflowSourceType;
  /** Tài khoản/sổ quỹ đang lọc ở bảng, dùng làm giá trị mặc định. */
  defaultAccountId?: string | null;
  onClose: () => void;
}

const nowForm = (accountId: string | null) =>
  emptyCashflowManualForm(toLocalDateTime(new Date()), accountId);

/** Trạng thái drawer nhập tay: form, kiểm tra, gửi API và làm mới bảng. */
export function useCashflowManualDrawer({
  open,
  sourceType,
  defaultAccountId = null,
  onClose,
}: CashflowManualDrawerProps) {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  const { createManual } = useCashflowManagementMutations();
  const accounts = useCashflowAccountOptionsQuery(sourceType);
  const branches = useCashflowBranchOptionsQuery();
  const [initial, setInitial] = React.useState(() => nowForm(defaultAccountId));
  const [form, setForm] = React.useState(initial);
  const [errorField, setErrorField] =
    React.useState<CashflowManualFieldError | null>(null);

  // Mỗi lần mở: form trống, thời điểm là bây giờ, tài khoản mặc định theo bộ lọc.
  React.useEffect(() => {
    if (!open) return;
    const fresh = nowForm(defaultAccountId);
    setInitial(fresh);
    setForm(fresh);
    setErrorField(null);
  }, [open, sourceType, defaultAccountId]);

  const change = React.useCallback((patch: Partial<CashflowManualForm>) => {
    setErrorField(null);
    setForm((current) => patchCashflowManualForm(current, patch));
  }, []);

  const submit = async () => {
    const invalid = validateCashflowManualForm(form);
    if (invalid) {
      setErrorField(invalid);
      showToast({
        title: t("v2.cashflowManagement.manual.missingInfo"),
        variant: "destructive",
      });
      return;
    }
    try {
      await createManual.mutateAsync(toCashflowManualPayload(form, sourceType));
      showToast({ title: t("v2.cashflowManagement.manual.saved") });
      onClose();
    } catch (error) {
      showToast({
        title: extractV2ApiError(
          error,
          t("v2.cashflowManagement.manual.saveError"),
        ),
        variant: "destructive",
      });
    }
  };

  return {
    t,
    form,
    change,
    errorField,
    submit,
    saving: createManual.isPending,
    accountOptions: accounts.data ?? [],
    branchOptions: branches.data ?? [],
    loading: accounts.isFetching && !accounts.data,
    dirty: isCashflowManualFormDirty(form, initial),
  };
}
