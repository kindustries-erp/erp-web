import * as React from "react";
import {
  CheckTemplateKind,
  moveInList,
  type CheckTemplate,
  type CheckTemplateFormValue,
  type CheckTemplateSection,
} from "@/v2/core/vehicle-receptions";
import { useCheckTemplateMutations, useCheckTemplatesQuery } from "../../api";
import { useReceptionToast } from "../../hooks/useReceptionToast";

export interface TemplateFormState {
  kind: CheckTemplateKind;
  section?: CheckTemplateSection | null;
  row?: CheckTemplate | null;
}

/** Cây cấu hình (kể cả dòng đang tắt), form thêm/sửa, sắp xếp và xóa có xác nhận. */
export function useCheckSettingsPanel() {
  const toast = useReceptionToast();
  const tree = useCheckTemplatesQuery(true);
  const m = useCheckTemplateMutations();
  const [formState, setFormState] = React.useState<TemplateFormState | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = React.useState<CheckTemplate | null>(
    null,
  );

  const sectionOf = (row: CheckTemplate) =>
    tree.data?.sections.find((s) => s.id === row.parentId) ?? null;

  const submit = async (form: CheckTemplateFormValue) => {
    try {
      if (formState?.row)
        await m.update.mutateAsync({ id: formState.row.id, form });
      else await m.create.mutateAsync(form);
      toast.ok("templateSaved");
      setFormState(null);
    } catch (error) {
      toast.fail(error);
    }
  };

  const move = async (
    row: CheckTemplate,
    siblings: CheckTemplate[],
    delta: -1 | 1,
  ) => {
    const ids = moveInList(
      siblings.map((s) => s.id),
      row.id,
      delta,
    );
    if (!ids) return;
    try {
      await m.reorder.mutateAsync({
        kind: row.kind,
        ids,
        parentId: row.parentId,
      });
    } catch (error) {
      toast.fail(error);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await m.remove.mutateAsync(deleteTarget.id);
      toast.ok("templateDeleted");
      setDeleteTarget(null);
    } catch (error) {
      toast.fail(error);
    }
  };

  return {
    t: toast.t,
    tree: tree.data,
    loading: tree.isLoading,
    busy: m.reorder.isPending || m.remove.isPending,
    formState,
    saving: m.create.isPending || m.update.isPending,
    openAddSection: () => setFormState({ kind: CheckTemplateKind.SECTION }),
    openAddItem: (section: CheckTemplateSection) =>
      setFormState({ kind: CheckTemplateKind.ITEM, section }),
    openAddAngle: () => setFormState({ kind: CheckTemplateKind.PHOTO_ANGLE }),
    openEdit: (row: CheckTemplate) =>
      setFormState({ kind: row.kind, row, section: sectionOf(row) }),
    closeForm: () => setFormState(null),
    submit,
    move,
    deleteTarget,
    setDeleteTarget,
    confirmDelete,
  };
}
