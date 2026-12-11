import * as React from "react";
import {
  OTHER_PHOTO_ANGLE,
  ReceptionStage,
  carryDraft,
  isChecklistDirty,
  mapDraftItemIds,
  templatesToSections,
  toChecklistDraft,
  type ChecklistDraft,
  type CheckTemplateTree,
  type ReceptionCheckItem,
  type ReceptionDetail,
  type ReceptionPhoto,
  type VehicleBodyType,
} from "@/v2/core/vehicle-receptions";
import { useVehicleReceptionMutations } from "../../api";
import type { ReceptionChecksController } from "./ReceptionChecks.hook";
import {
  groupLocalPhotos,
  toLocalPhoto,
  withLocalPhotoIds,
  type LocalPhoto,
} from "./NewReceptionDraft.helper";
import type { ReceptionPhotosController } from "./ReceptionPhotos.hook";

/**
 * Phiếu chưa lưu: nhập checklist lúc nhận và chụp ảnh ngay trên form tạo.
 * Khi tạo phiếu xong, `submit` lưu kết quả kiểm và tải ảnh lên phiếu vừa tạo.
 */
export function useNewReceptionDraft(
  active: boolean,
  tree: CheckTemplateTree | undefined,
  bodyType: VehicleBodyType,
) {
  const m = useVehicleReceptionMutations();
  const sections = React.useMemo(
    () => templatesToSections(tree, bodyType),
    [tree, bodyType],
  );
  const [draft, setDraft] = React.useState<ChecklistDraft>(() =>
    toChecklistDraft(sections),
  );
  const [queue, setQueue] = React.useState<LocalPhoto[]>([]);
  const [srcs, setSrcs] = React.useState<Record<string, string>>({});
  const [preview, setPreview] = React.useState<ReceptionPhoto | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<ReceptionPhoto | null>(
    null,
  );

  React.useEffect(
    () => setDraft((prev) => carryDraft(toChecklistDraft(sections), prev)),
    [sections],
  );
  const reset = React.useCallback(() => {
    setDraft(toChecklistDraft(sections));
    setQueue([]);
    setSrcs((old) => {
      Object.values(old).forEach((u) => URL.revokeObjectURL(u));
      return {};
    });
  }, [sections]);
  React.useEffect(() => {
    if (!active) reset();
  }, [active, reset]);

  const add = (angle: string, files: File[], checkId: string | null = null) => {
    const items = files.map((f) => toLocalPhoto(angle, f, checkId));
    setQueue((q) => [...q, ...items]);
    setSrcs((s) => ({
      ...s,
      ...Object.fromEntries(
        items.map((i) => [i.photo.id, URL.createObjectURL(i.file)]),
      ),
    }));
  };
  const removeLocal = (photo: ReceptionPhoto) => {
    setQueue((q) => q.filter((x) => x.photo.id !== photo.id));
    if (srcs[photo.id]) URL.revokeObjectURL(srcs[photo.id]);
    setDeleteTarget(null);
  };

  const itemNames = React.useMemo(
    () =>
      Object.fromEntries(
        sections.flatMap((s) => s.items.map((i) => [i.id, i.itemName])),
      ),
    [sections],
  );

  /** Sau khi tạo: lưu checklist rồi tải ảnh (gom theo góc / hạng mục). */
  const submit = async (created: ReceptionDetail) => {
    const realSections = created.checks.RECEPTION;
    if (isChecklistDirty(realSections, draft))
      await m.saveChecks.mutateAsync({
        id: created.id,
        stage: ReceptionStage.RECEPTION,
        sections: realSections,
        draft,
      });
    const ids = mapDraftItemIds(sections, realSections);
    for (const g of groupLocalPhotos(queue, ids))
      await m.uploadPhotos.mutateAsync({
        id: created.id,
        stage: ReceptionStage.RECEPTION,
        ...g,
      });
    reset();
  };

  const viewSections = React.useMemo(
    () => withLocalPhotoIds(sections, queue),
    [sections, queue],
  );

  const checks: ReceptionChecksController = {
    stage: ReceptionStage.RECEPTION,
    sections: viewSections,
    draft,
    setDraft,
    editable: true,
    dirty: false,
    save: async () => true,
    saving: false,
  };
  const photos: ReceptionPhotosController = {
    stage: ReceptionStage.RECEPTION,
    setStage: () => undefined,
    photos: queue.map((q) => q.photo),
    editable: true,
    srcs,
    itemNames,
    uploadingAngle: null,
    upload: async (angle, files) => add(angle, files),
    uploadForItem: async (item: ReceptionCheckItem, _stage, files) =>
      add(OTHER_PHOTO_ANGLE, files, item.id),
    preview,
    setPreview,
    deleteTarget,
    setDeleteTarget,
    confirmDelete: async () => {
      if (deleteTarget) removeLocal(deleteTarget);
    },
    deleting: false,
  };

  return { checks, photos, submit, photoCount: queue.length };
}

export type NewReceptionDraft = ReturnType<typeof useNewReceptionDraft>;
