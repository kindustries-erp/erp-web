import { useMutation, useQueryClient } from "@tanstack/react-query";
import type {
  CheckTemplateFormValue,
  CheckTemplateKind,
} from "@/v2/core/vehicle-receptions";
import { receptionKeys } from "../queries/useVehicleReceptionQueries";
import { vehicleCheckTemplatesGarageApi as api } from "../vehicleCheckTemplatesGarageApi";

/** Thêm, sửa, sắp xếp, xóa dòng cấu hình; xong thì tải lại cây. */
export function useCheckTemplateMutations() {
  const qc = useQueryClient();
  const onSuccess = () =>
    void qc.invalidateQueries({ queryKey: receptionKeys.templates() });

  const create = useMutation({
    mutationFn: (form: CheckTemplateFormValue) => api.create(form),
    onSuccess,
  });
  const update = useMutation({
    mutationFn: (v: { id: string; form: CheckTemplateFormValue }) =>
      api.update(v.id, v.form),
    onSuccess,
  });
  const reorder = useMutation({
    mutationFn: (v: {
      kind: CheckTemplateKind;
      ids: string[];
      parentId?: string | null;
    }) => api.reorder(v.kind, v.ids, v.parentId),
    onSuccess,
  });
  const remove = useMutation({
    mutationFn: (id: string) => api.remove(id),
    onSuccess,
  });

  return { create, update, reorder, remove };
}
