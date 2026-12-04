import * as React from "react";
import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type { PhotoAngleGroup } from "../../../domain/rules/receptionPhotos.rule";
import type { ReceptionPhoto } from "../../../domain/types/vehicleReception.types";
import { PhotoCaptureButton } from "./PhotoCaptureButton";
import { PhotoThumb } from "./PhotoThumb";

export interface ReceptionPhotoAngleCardProps {
  group: PhotoAngleGroup;
  photoSrcs: Record<string, string | undefined>;
  itemNames: Record<string, string>;
  editable: boolean;
  uploading: boolean;
  busy: boolean;
  onUpload: (angle: string, files: File[]) => void;
  onDelete: (photo: ReceptionPhoto) => void;
  onPreview?: (photo: ReceptionPhoto) => void;
}

/** Ô một góc chụp trong lưới ảnh: tên góc, ảnh nhỏ đã chụp và ô chụp thêm. */
export const ReceptionPhotoAngleCard: React.FC<
  ReceptionPhotoAngleCardProps
> = ({
  group: g,
  photoSrcs,
  itemNames,
  editable,
  uploading,
  busy,
  onUpload,
  onDelete,
  onPreview,
}) => {
  const { t } = useV2Translation();
  const k = (key: string) => `v2.vehicleReceptions.photos.${key}`;
  const missing = g.isRequired && g.photos.length === 0;
  return (
    <div
      data-testid={`photo-angle-${g.code}`}
      className={cn(
        "flex flex-col gap-1.5 rounded-lg border p-2",
        missing ? "border-destructive" : "border-border",
        g.photos.length > 0 && "bg-success-bg",
      )}
    >
      <div className="flex items-center gap-1">
        <V2Text
          as="span"
          className="min-w-0 flex-1 truncate text-sm font-medium"
        >
          {g.name}
        </V2Text>
        {g.isRequired && (
          <V2Badge variant={missing ? "destructive" : "outline"} size="xs">
            {t(k("required"))}
          </V2Badge>
        )}
        {g.photos.length > 0 && (
          <V2Badge variant="secondary" size="xs">
            {g.photos.length}
          </V2Badge>
        )}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {g.photos.map((p) => (
          <PhotoThumb
            key={p.id}
            size="sm"
            photo={p}
            src={photoSrcs[p.id]}
            caption={p.checkId ? itemNames[p.checkId] : null}
            onPreview={onPreview}
            onDelete={editable ? onDelete : undefined}
          />
        ))}
        {editable ? (
          <PhotoCaptureButton
            variant="tile"
            label={t(k("capture"))}
            testId={`photo-input-${g.code}`}
            loading={uploading}
            disabled={busy}
            onFiles={(files) => onUpload(g.code, files)}
          />
        ) : (
          !g.photos.length && (
            <V2Text as="span" className="text-xs text-muted-foreground">
              {t(k("empty"))}
            </V2Text>
          )
        )}
      </div>
    </div>
  );
};
ReceptionPhotoAngleCard.displayName = "ReceptionPhotoAngleCard";
