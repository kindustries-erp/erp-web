import { useMutation, useQueryClient } from "@tanstack/react-query";
import type {
  ChecklistDraft,
  ReceptionCheckSection,
  ReceptionDetail,
  ReceptionFormValue,
  ReceptionStage,
} from "@/v2/core/vehicle-receptions";
import { compressImage } from "@/v2/shared/utils/compressImage";
import { receptionKeys } from "../queries/useVehicleReceptionQueries";
import {
  vehicleReceptionsGarageApi as api,
  type UploadPhotosInput,
} from "../vehicleReceptionsGarageApi";

/** Mọi lệnh ghi của phiếu; API trả chi tiết mới nên ghi thẳng vào cache chi tiết. */
export function useVehicleReceptionMutations() {
  const qc = useQueryClient();
  const settle = (detail?: ReceptionDetail) => {
    void qc.invalidateQueries({ queryKey: receptionKeys.lists() });
    if (detail) qc.setQueryData(receptionKeys.detail(detail.id), detail);
  };
  const refetchDetail = (id: string) => {
    void qc.invalidateQueries({ queryKey: receptionKeys.lists() });
    void qc.invalidateQueries({ queryKey: receptionKeys.detail(id) });
  };

  const create = useMutation({
    mutationFn: (form: ReceptionFormValue) => api.create(form),
    onSuccess: settle,
  });
  const update = useMutation({
    mutationFn: (v: { id: string; form: ReceptionFormValue }) =>
      api.update(v.id, v.form),
    onSuccess: settle,
  });
  const saveChecks = useMutation({
    mutationFn: (v: {
      id: string;
      stage: ReceptionStage;
      sections: ReceptionCheckSection[];
      draft: ChecklistDraft;
    }) => api.saveChecks(v.id, v.stage, v.sections, v.draft),
    onSuccess: settle,
  });
  const receive = useMutation({ mutationFn: api.receive, onSuccess: settle });
  const deliver = useMutation({ mutationFn: api.deliver, onSuccess: settle });
  const cancel = useMutation({
    mutationFn: (v: { id: string; reason: string }) =>
      api.cancel(v.id, v.reason),
    onSuccess: settle,
  });
  const remove = useMutation({
    mutationFn: api.remove,
    onSuccess: () =>
      void qc.invalidateQueries({ queryKey: receptionKeys.lists() }),
  });
  const uploadPhotos = useMutation({
    mutationFn: async (v: { id: string } & UploadPhotosInput) =>
      api.uploadPhotos(v.id, {
        ...v,
        files: await Promise.all(v.files.map((f) => compressImage(f))),
      }),
    onSuccess: (_d, v) => refetchDetail(v.id),
  });
  const deletePhoto = useMutation({
    mutationFn: (v: { id: string; photoId: string }) =>
      api.deletePhoto(v.id, v.photoId),
    onSuccess: (_d, v) => refetchDetail(v.id),
  });

  return {
    create,
    update,
    saveChecks,
    receive,
    deliver,
    cancel,
    remove,
    uploadPhotos,
    deletePhoto,
  };
}
