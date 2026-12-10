import {
  OTHER_PHOTO_ANGLE,
  type CheckTemplate,
  type ReceptionPhoto,
} from "../types/vehicleReception.types";

/**
 * Chú thích dưới ảnh trong danh sách ảnh xe: tên hạng mục nếu ảnh gắn hạng mục,
 * tên góc nếu ảnh cũ chụp theo góc, còn lại không có.
 */
export const photoCaption = (
  photo: ReceptionPhoto,
  itemNames: Record<string, string>,
): string | null => {
  if (photo.checkId) return itemNames[photo.checkId] ?? null;
  if (photo.angle === OTHER_PHOTO_ANGLE) return null;
  return photo.angleName ?? photo.angle;
};

/** Tên các góc đang bật trong Setting, chỉ để gợi ý người chụp, không bắt buộc. */
export const suggestedAngleNames = (angles: CheckTemplate[]): string[] =>
  angles.filter((a) => a.isActive).map((a) => a.name);
