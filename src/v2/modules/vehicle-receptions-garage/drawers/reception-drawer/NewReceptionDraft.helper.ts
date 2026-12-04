import {
  ReceptionStage,
  type ReceptionCheckSection,
  type ReceptionPhoto,
} from "@/v2/core/vehicle-receptions";

/** Ảnh đã chọn trên phiếu chưa lưu, chờ tải lên sau khi tạo phiếu. */
export interface LocalPhoto {
  photo: ReceptionPhoto;
  file: File;
}

export interface PhotoUploadGroup {
  angle: string;
  checkId?: string;
  files: File[];
}

let seq = 0;

export const toLocalPhoto = (
  angle: string,
  file: File,
  checkId: string | null,
): LocalPhoto => ({
  file,
  photo: {
    id: `local-${++seq}`,
    fileId: "",
    stage: ReceptionStage.RECEPTION,
    angle,
    angleName: null,
    checkId,
    damageType: null,
    note: null,
    fileName: file.name,
    mimeType: file.type,
    takenAt: new Date().toISOString(),
    sortOrder: seq,
  },
});

/** Gom ảnh theo góc + hạng mục thật (đổi id hạng mục nháp sang id sau khi tạo). */
export const groupLocalPhotos = (
  queue: LocalPhoto[],
  ids: Record<string, string>,
): PhotoUploadGroup[] => {
  const groups = new Map<string, PhotoUploadGroup>();
  for (const { photo, file } of queue) {
    const checkId = photo.checkId ? ids[photo.checkId] : undefined;
    const key = `${photo.angle}|${checkId ?? ""}`;
    const g = groups.get(key) ?? { angle: photo.angle, checkId, files: [] };
    g.files.push(file);
    groups.set(key, g);
  }
  return [...groups.values()];
};

/** Gắn id ảnh đã chọn vào hạng mục (nút "Cần ảnh khi NG" đổi thành số ảnh). */
export const withLocalPhotoIds = (
  sections: ReceptionCheckSection[],
  queue: LocalPhoto[],
): ReceptionCheckSection[] =>
  sections.map((s) => ({
    ...s,
    items: s.items.map((i) => ({
      ...i,
      photoIds: queue
        .filter((q) => q.photo.checkId === i.id)
        .map((q) => q.photo.id),
    })),
  }));
