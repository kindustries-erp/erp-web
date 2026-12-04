import * as React from "react";
import { ImageOff, Trash2 } from "lucide-react";
import { V2Image } from "@/v2/shared/components/atoms/v2-image";
import { V2ToolbarIconButton } from "@/v2/shared/components/atoms/v2-toolbar-icon-button";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { ReceptionPhoto } from "../../../domain/types/vehicleReception.types";

export interface PhotoThumbProps {
  photo: ReceptionPhoto;
  src?: string;
  /** Ghi chú phụ dưới ảnh (ví dụ tên hạng mục) */
  caption?: string | null;
  onDelete?: (photo: ReceptionPhoto) => void;
  onPreview?: (photo: ReceptionPhoto) => void;
  /** "sm": ảnh nhỏ trong lưới góc chụp */
  size?: "md" | "sm";
}

/** Ảnh thu nhỏ; bấm để xem lớn, nút xóa khi lần kiểm còn mở. */
export const PhotoThumb: React.FC<PhotoThumbProps> = ({
  photo,
  src,
  caption,
  onDelete,
  onPreview,
  size = "md",
}) => {
  const box = size === "sm" ? "h-16 w-20" : "h-24 w-28";
  const { t } = useV2Translation();
  const alt = photo.note || photo.angleName || photo.fileName || photo.angle;
  return (
    <figure
      className={`relative flex flex-col gap-1 ${size === "sm" ? "w-20" : "w-28"}`}
      data-testid={`photo-${photo.id}`}
    >
      <V2Image
        src={src}
        alt={alt}
        fallbackIcon={<ImageOff className="h-5 w-5 text-muted-foreground" />}
        containerClassName={`${box} rounded-md border border-border bg-muted`}
        className={`${box} cursor-zoom-in rounded-md border border-border object-cover`}
        onClick={() => onPreview?.(photo)}
      />
      {onDelete && (
        <V2ToolbarIconButton
          label={t("v2.vehicleReceptions.photos.delete")}
          icon={<Trash2 className="h-3.5 w-3.5 text-destructive" />}
          className="absolute right-1 top-1 bg-background/90"
          onClick={() => onDelete(photo)}
        />
      )}
      {(caption || photo.note) && (
        <figcaption className="truncate text-xs text-muted-foreground">
          {[caption, photo.note].filter(Boolean).join(" · ")}
        </figcaption>
      )}
    </figure>
  );
};
PhotoThumb.displayName = "PhotoThumb";
