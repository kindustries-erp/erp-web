import * as React from "react";
import {
  OTHER_PHOTO_ANGLE,
  ReceptionStage,
  ReceptionStatus,
  canEditStage,
  type ReceptionCheckItem,
  type ReceptionDetail,
  type ReceptionPhoto,
} from "@/v2/core/vehicle-receptions";
import { useReceptionPhotoSrcs, useVehicleReceptionMutations } from "../../api";
import { useReceptionToast } from "../../hooks/useReceptionToast";

/** Lần kiểm mặc định của tab ảnh: lần giao khi xe đã nhận và chờ giao. */
const defaultStage = (status?: ReceptionStatus) =>
  status === ReceptionStatus.RECEIVED
    ? ReceptionStage.DELIVERY
    : ReceptionStage.RECEPTION;

/** Tải ảnh (theo góc hoặc theo hạng mục), xóa ảnh, xem lớn; URL ảnh qua API. */
export function useReceptionPhotos(detail: ReceptionDetail | undefined) {
  const toast = useReceptionToast();
  const { uploadPhotos, deletePhoto } = useVehicleReceptionMutations();
  const status = detail?.status;
  const [stage, setStage] = React.useState(() => defaultStage(status));
  const [uploadingAngle, setUploadingAngle] = React.useState<string | null>(
    null,
  );
  const [preview, setPreview] = React.useState<ReceptionPhoto | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<ReceptionPhoto | null>(
    null,
  );
  React.useEffect(() => setStage(defaultStage(status)), [detail?.id, status]);

  const all = React.useMemo(
    () =>
      detail ? [...detail.photos.RECEPTION, ...detail.photos.DELIVERY] : [],
    [detail],
  );
  const srcs = useReceptionPhotoSrcs(detail?.id ?? null, all);
  const itemNames = React.useMemo(() => {
    const map: Record<string, string> = {};
    for (const s of [
      ...(detail?.checks.RECEPTION ?? []),
      ...(detail?.checks.DELIVERY ?? []),
    ])
      for (const i of s.items) map[i.id] = i.itemName;
    return map;
  }, [detail]);

  const upload = async (
    angle: string,
    files: File[],
    opts: { stage?: ReceptionStage; checkId?: string } = {},
  ) => {
    if (!detail) return;
    setUploadingAngle(opts.checkId ?? angle);
    try {
      await uploadPhotos.mutateAsync({
        id: detail.id,
        stage: opts.stage ?? stage,
        angle,
        checkId: opts.checkId,
        files,
      });
      toast.ok("photosUploaded");
    } catch (error) {
      toast.fail(error);
    } finally {
      setUploadingAngle(null);
    }
  };

  const uploadForItem = (
    item: ReceptionCheckItem,
    itemStage: ReceptionStage,
    files: File[],
  ) => upload(OTHER_PHOTO_ANGLE, files, { stage: itemStage, checkId: item.id });

  const confirmDelete = async () => {
    if (!detail || !deleteTarget) return;
    try {
      await deletePhoto.mutateAsync({
        id: detail.id,
        photoId: deleteTarget.id,
      });
      toast.ok("photoDeleted");
      setDeleteTarget(null);
    } catch (error) {
      toast.fail(error);
    }
  };

  return {
    stage,
    setStage,
    photos: detail?.photos[stage] ?? [],
    editable: !!detail && canEditStage(detail.status, stage),
    srcs,
    itemNames,
    uploadingAngle,
    upload,
    uploadForItem,
    preview,
    setPreview,
    deleteTarget,
    setDeleteTarget,
    confirmDelete,
    deleting: deletePhoto.isPending,
  };
}

export type ReceptionPhotosController = ReturnType<typeof useReceptionPhotos>;
