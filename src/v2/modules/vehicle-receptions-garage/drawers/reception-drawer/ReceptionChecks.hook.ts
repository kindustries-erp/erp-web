import * as React from "react";
import {
  canEditStage,
  isChecklistDirty,
  toChecklistDraft,
  type ChecklistDraft,
  type ReceptionDetail,
  type ReceptionStage,
} from "@/v2/core/vehicle-receptions";
import { useVehicleReceptionMutations } from "../../api";
import { useReceptionToast } from "../../hooks/useReceptionToast";

/** Bản nháp checklist của một lần kiểm; nạp lại khi chi tiết phiếu đổi. */
export function useReceptionChecks(
  detail: ReceptionDetail | undefined,
  stage: ReceptionStage,
) {
  const toast = useReceptionToast();
  const { saveChecks } = useVehicleReceptionMutations();
  const sections = React.useMemo(
    () => detail?.checks[stage] ?? [],
    [detail, stage],
  );
  const [draft, setDraft] = React.useState<ChecklistDraft>(() =>
    toChecklistDraft(sections),
  );
  React.useEffect(() => setDraft(toChecklistDraft(sections)), [sections]);

  const editable = !!detail && canEditStage(detail.status, stage);
  const dirty = isChecklistDirty(sections, draft);

  const save = async () => {
    if (!detail || !dirty) return true;
    try {
      await saveChecks.mutateAsync({ id: detail.id, stage, sections, draft });
      toast.ok("checksSaved");
      return true;
    } catch (error) {
      toast.fail(error);
      return false;
    }
  };

  return {
    stage,
    sections,
    draft,
    setDraft,
    editable,
    dirty,
    save,
    saving: saveChecks.isPending,
  };
}

export type ReceptionChecksController = ReturnType<typeof useReceptionChecks>;

/** Trạng thái lưu đủ để chân drawer hiện nút "Lưu kết quả kiểm tra". */
export type ChecksSaveState = Pick<
  ReceptionChecksController,
  "editable" | "dirty" | "saving" | "save"
>;

/** Gộp các lần kiểm sửa được trên cùng một trang; lưu lần lượt, dừng khi một lần lỗi. */
export function mergeChecks(
  list: ReceptionChecksController[],
): ChecksSaveState | null {
  const editable = list.filter((c) => c.editable);
  if (!editable.length) return null;
  return {
    editable: true,
    dirty: editable.some((c) => c.dirty),
    saving: editable.some((c) => c.saving),
    save: async () => {
      for (const c of editable) if (!(await c.save())) return false;
      return true;
    },
  };
}
