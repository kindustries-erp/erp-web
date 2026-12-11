import * as React from "react";
import { Camera, ImagePlus } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2CameraInput } from "@/v2/shared/components/atoms/v2-camera-input";
import { V2LiveCameraModal } from "@/v2/shared/components/molecules/v2-live-camera";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";

export interface ReceptionPhotoActionsProps {
  onFiles: (files: File[]) => void;
  uploading?: boolean;
  disabled?: boolean;
}

/**
 * Hai cách thêm ảnh xe: "Chụp ảnh" mở camera trong app để chụp liên tục (mỗi ảnh
 * bấm "Dùng ảnh" là thêm ngay), "Tải ảnh lên" chọn một loạt ảnh từ thư viện.
 */
export const ReceptionPhotoActions: React.FC<ReceptionPhotoActionsProps> = ({
  onFiles,
  uploading,
  disabled,
}) => {
  const { t } = useV2Translation();
  const k = (key: string) => `v2.vehicleReceptions.photos.${key}`;
  const [cameraOpen, setCameraOpen] = React.useState(false);
  const galleryRef = React.useRef<HTMLInputElement>(null);
  const btn = "min-h-[44px] flex-1 gap-1.5 sm:min-h-9 sm:flex-none";

  return (
    <div className="flex flex-wrap gap-2">
      <V2Button
        type="button"
        variant="primary"
        className={btn}
        disabled={disabled}
        data-testid="photo-camera-open"
        onClick={() => setCameraOpen(true)}
      >
        <Camera className="h-4 w-4" />
        {t(k("takePhoto"))}
      </V2Button>
      <V2Button
        type="button"
        variant="outline"
        className={btn}
        disabled={disabled}
        isLoading={uploading}
        onClick={() => galleryRef.current?.click()}
      >
        <ImagePlus className="h-4 w-4" />
        {t(k("uploadMany"))}
      </V2Button>
      <V2CameraInput
        ref={galleryRef}
        capture={false}
        data-testid="photo-input"
        onFiles={onFiles}
      />
      <V2LiveCameraModal
        open={cameraOpen}
        onOpenChange={setCameraOpen}
        title={t(k("takePhoto"))}
        onCapture={(file) => onFiles([file])}
      />
    </div>
  );
};
ReceptionPhotoActions.displayName = "ReceptionPhotoActions";
