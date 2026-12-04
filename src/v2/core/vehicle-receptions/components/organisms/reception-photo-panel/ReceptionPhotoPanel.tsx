import * as React from "react";
import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { DrawerSection } from "@/v2/shared/components/molecules/v2-drawer-section";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { groupPhotosByAngle } from "../../../domain/rules/receptionPhotos.rule";
import type {
  CheckTemplate,
  ReceptionPhoto,
} from "../../../domain/types/vehicleReception.types";
import { PhotoCaptureButton } from "./PhotoCaptureButton";
import { PhotoThumb } from "./PhotoThumb";
import { ReceptionPhotoAngleCard } from "./ReceptionPhotoAngleCard";

export interface ReceptionPhotoPanelProps {
  /** Góc chụp lấy từ Setting */
  angles: CheckTemplate[];
  /** Ảnh của lần kiểm đang xem */
  photos: ReceptionPhoto[];
  /** photoId → URL hiển thị (object URL do module tải qua API) */
  photoSrcs: Record<string, string | undefined>;
  /** Tên hạng mục theo checkId, ghi dưới ảnh hạng mục */
  itemNames?: Record<string, string>;
  editable: boolean;
  /** Góc đang tải ảnh lên */
  uploadingAngle?: string | null;
  onUpload: (angle: string, files: File[]) => void;
  onDelete: (photo: ReceptionPhoto) => void;
  onPreview?: (photo: ReceptionPhoto) => void;
  /** "grid": mỗi góc một ô thẻ, xếp lưới (màn hình nhập một trang) */
  layout?: "list" | "grid";
}

/** Ảnh tình trạng xe theo từng góc chụp; góc bắt buộc chưa có ảnh được đánh dấu. */
export const ReceptionPhotoPanel: React.FC<ReceptionPhotoPanelProps> = ({
  angles,
  photos,
  photoSrcs,
  itemNames = {},
  editable,
  uploadingAngle,
  onUpload,
  onDelete,
  onPreview,
  layout = "list",
}) => {
  const { t } = useV2Translation();
  const k = (key: string) => `v2.vehicleReceptions.photos.${key}`;
  const groups = groupPhotosByAngle(angles, photos, t(k("otherAngle")));

  if (layout === "grid")
    return (
      <div
        className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3"
        data-testid="reception-photo-panel"
      >
        {groups.map((g) => (
          <ReceptionPhotoAngleCard
            key={g.code}
            group={g}
            photoSrcs={photoSrcs}
            itemNames={itemNames}
            editable={editable}
            uploading={uploadingAngle === g.code}
            busy={!!uploadingAngle}
            onUpload={onUpload}
            onDelete={onDelete}
            onPreview={onPreview}
          />
        ))}
      </div>
    );

  return (
    <div className="flex flex-col gap-3" data-testid="reception-photo-panel">
      {groups.map((g) => {
        const missing = g.isRequired && g.photos.length === 0;
        return (
          <DrawerSection
            key={g.code}
            title={g.name}
            count={g.photos.length}
            titleExtra={
              g.isRequired ? (
                <V2Badge
                  variant={missing ? "destructive" : "outline"}
                  size="xs"
                >
                  {t(k("required"))}
                </V2Badge>
              ) : undefined
            }
          >
            <div className="flex flex-wrap items-start gap-2">
              {g.photos.map((p) => (
                <PhotoThumb
                  key={p.id}
                  photo={p}
                  src={photoSrcs[p.id]}
                  caption={p.checkId ? itemNames[p.checkId] : null}
                  onPreview={onPreview}
                  onDelete={editable ? onDelete : undefined}
                />
              ))}
              {!g.photos.length && !editable && (
                <V2Text as="span" className="text-sm text-muted-foreground">
                  {t(k("empty"))}
                </V2Text>
              )}
            </div>
            {editable && (
              <div className="mt-2">
                <PhotoCaptureButton
                  label={t(k("upload"))}
                  testId={`photo-input-${g.code}`}
                  loading={uploadingAngle === g.code}
                  disabled={!!uploadingAngle}
                  onFiles={(files) => onUpload(g.code, files)}
                />
              </div>
            )}
          </DrawerSection>
        );
      })}
    </div>
  );
};
ReceptionPhotoPanel.displayName = "ReceptionPhotoPanel";
