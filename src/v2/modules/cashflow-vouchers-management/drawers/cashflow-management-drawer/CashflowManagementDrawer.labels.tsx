import * as React from "react";
import { V2Button } from "@/v2/shared/components";
import { V2ConfirmModal } from "@/v2/shared/components/molecules/v2-confirm-modal";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { extractV2ApiError } from "@/v2/shared/utils/v2ApiError";
import type { V2BranchOption } from "@/v2/shared/api/v2BranchOptionsApi";
import type { CashflowManagementDetail } from "../../api/dtos/cashflowManagement.dto";
import { useCashflowManagementMutations } from "../../api/mutations/useCashflowManagementMutations";
import { CashflowLabelForm } from "./CashflowManagementDrawer.form";
import { useCashflowLabelForm } from "./CashflowManagementDrawer.form.hook";

export interface CashflowLabelEditorProps {
  record: CashflowManagementDetail;
  branchOptions: V2BranchOption[];
  /** Báo cho drawer biết đang có thay đổi chưa lưu (để hỏi khi đóng). */
  onDirtyChange: (dirty: boolean) => void;
  onDone: () => void;
}

/** Khối sửa nhãn: form, nút Lưu / Hủy và hộp hỏi khi bỏ thay đổi. */
export const CashflowLabelEditor: React.FC<CashflowLabelEditorProps> = ({
  record,
  branchOptions,
  onDirtyChange,
  onDone,
}) => {
  const { t } = useV2Translation();
  const showToast = useV2ToastStore((s) => s.showToast);
  const { update } = useCashflowManagementMutations();
  const { draft, change, payload, dirty } = useCashflowLabelForm(record);
  const [confirming, setConfirming] = React.useState(false);
  const f = (key: string) => t(`v2.cashflowManagement.form.${key}`);

  React.useEffect(() => {
    onDirtyChange(dirty);
    return () => onDirtyChange(false);
  }, [dirty, onDirtyChange]);

  const save = async () => {
    if (!payload) {
      showToast({ title: f("partnerNotInList"), variant: "destructive" });
      return;
    }
    try {
      await update.mutateAsync({ id: record.id, payload });
      showToast({ title: f("saved") });
      onDone();
    } catch (error) {
      showToast({
        title: extractV2ApiError(error, f("saveError")),
        variant: "destructive",
      });
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <CashflowLabelForm
        draft={draft}
        onChange={change}
        voucherType={record.voucherType}
        branchOptions={branchOptions}
      />
      <div className="flex justify-end gap-2">
        <V2Button
          variant="outline"
          disabled={update.isPending}
          onClick={() => (dirty ? setConfirming(true) : onDone())}
        >
          {f("cancel")}
        </V2Button>
        <V2Button
          isLoading={update.isPending}
          disabled={!dirty}
          onClick={() => void save()}
        >
          {f("save")}
        </V2Button>
      </div>
      <V2ConfirmModal
        open={confirming}
        onOpenChange={setConfirming}
        title={f("discardTitle")}
        message={f("discardMessage")}
        confirmLabel={f("discard")}
        cancelLabel={f("keep")}
        variant="danger"
        className="z-[700]"
        overlayClassName="z-[699]"
        onConfirm={onDone}
        onCancel={() => setConfirming(false)}
      />
    </div>
  );
};
CashflowLabelEditor.displayName = "CashflowLabelEditor";
