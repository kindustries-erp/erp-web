import {
  OTHER_PHOTO_ANGLE,
  type CheckTemplate,
  type ReceptionPhoto,
} from "../types/vehicleReception.types";

export interface PhotoAngleGroup {
  code: string;
  name: string;
  isRequired: boolean;
  photos: ReceptionPhoto[];
}

/**
 * Gom ảnh theo góc đang dùng trong Setting; ảnh góc OTHER, ảnh hạng mục, và ảnh của góc
 * đã tắt/xóa khỏi Setting vào nhóm cuối "Ảnh khác" (`code = OTHER`).
 */
export const groupPhotosByAngle = (
  angles: CheckTemplate[],
  photos: ReceptionPhoto[],
  otherName: string,
): PhotoAngleGroup[] => {
  const active = angles.filter((a) => a.isActive);
  const codes = new Set(active.map((a) => a.code));
  const groups: PhotoAngleGroup[] = active.map((a) => ({
    code: a.code,
    name: a.name,
    isRequired: a.isRequired,
    photos: photos.filter((p) => p.angle === a.code && !p.checkId),
  }));
  groups.push({
    code: OTHER_PHOTO_ANGLE,
    name: otherName,
    isRequired: false,
    photos: photos.filter((p) => !codes.has(p.angle) || !!p.checkId),
  });
  return groups;
};
