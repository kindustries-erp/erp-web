import * as React from "react";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import {
  photoCaption,
  suggestedAngleNames,
} from "../../../domain/rules/receptionPhotos.rule";
import type {
  CheckTemplate,
  ReceptionPhoto,
} from "../../../domain/types/vehicleReception.types";
import { PhotoThumb } from "./PhotoThumb";
import { ReceptionPhotoActions } from "./ReceptionPhotoActions";

export interface ReceptionPhotoPanelProps {
  /** Góc chụp trong Setting, chỉ hiện làm gợi ý */
  angles?: CheckTemplate[];
  /** Ảnh của lần kiểm đang xem */
  photos: ReceptionPhoto[];
  /** photoId → URL hiển thị (object URL do module tải qua API) */
  photoSrcs: Record<string, string | undefined>;
  /** Tên hạng mục theo checkId, ghi dưới ảnh hạng mục */
  itemNames?: Record<string, string>;
  editable: boolean;
  /** Đang tải ảnh lên */
  uploading?: boolean;
  onUpload: (files: File[]) => void;
  onDelete: (photo: ReceptionPhoto) => void;
  onPreview?: (photo: ReceptionPhoto) => void;
}

/** Ảnh tình trạng xe: một danh sách chung, chụp liên tục hoặc tải nhiều ảnh một lần. */
export const ReceptionPhotoPanel: React.FC<ReceptionPhotoPanelProps> = ({
  angles = [],
  photos,
  photoSrcs,
  itemNames = {},
  editable,
  uploading,
  onUpload,
  onDelete,
  onPreview,
}) => {
  const { t } = useV2Translation();
  const k = (key: string) => `v2.vehicleReceptions.photos.${key}`;
  const hint = suggestedAngleNames(angles);

  return (
    <div className="flex flex-col gap-2" data-testid="reception-photo-panel">
      {editable && (
        <>
          <ReceptionPhotoActions onFiles={onUpload} uploading={uploading} />
          {hint.length > 0 && (
            <V2Text as="p" className="text-xs text-muted-foreground">
              {t(k("hint"), { names: hint.join(", ") })}
            </V2Text>
          )}
        </>
      )}
      {photos.length > 0 ? (
        <div className="flex flex-wrap items-start gap-2">
          {photos.map((p) => (
            <PhotoThumb
              key={p.id}
              photo={p}
              src={photoSrcs[p.id]}
              caption={photoCaption(p, itemNames)}
              onPreview={onPreview}
              onDelete={editable ? onDelete : undefined}
            />
          ))}
        </div>
      ) : (
        <V2Text as="span" className="text-sm text-muted-foreground">
          {t(k("empty"))}
        </V2Text>
      )}
    </div>
  );
};
ReceptionPhotoPanel.displayName = "ReceptionPhotoPanel";
