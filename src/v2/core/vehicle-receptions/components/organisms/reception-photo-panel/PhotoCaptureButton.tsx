import * as React from "react";
import { Camera } from "lucide-react";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2CameraInput } from "@/v2/shared/components/atoms/v2-camera-input";

export interface PhotoCaptureButtonProps {
  label: string;
  onFiles: (files: File[]) => void;
  disabled?: boolean;
  loading?: boolean;
  testId?: string;
  /** "tile": ô vuông nét đứt dùng trong lưới ảnh */
  variant?: "button" | "tile";
}

/** Nút chụp hoặc chọn ảnh; điện thoại mở thẳng camera sau (`capture="environment"`). */
export const PhotoCaptureButton: React.FC<PhotoCaptureButtonProps> = ({
  label,
  onFiles,
  disabled,
  loading,
  testId,
  variant = "button",
}) => {
  const ref = React.useRef<HTMLInputElement>(null);
  return (
    <>
      {variant === "tile" ? (
        <V2Button
          type="button"
          variant="outline"
          disabled={disabled}
          isLoading={loading}
          aria-label={label}
          className="flex h-16 w-20 flex-col items-center justify-center gap-0.5 border-dashed p-1 text-xs text-muted-foreground"
          onClick={() => ref.current?.click()}
        >
          <Camera className="h-5 w-5" />
          {label}
        </V2Button>
      ) : (
        <V2Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          isLoading={loading}
          className="min-h-[44px] gap-1 sm:min-h-8"
          onClick={() => ref.current?.click()}
        >
          <Camera className="h-4 w-4" />
          {label}
        </V2Button>
      )}
      <V2CameraInput ref={ref} data-testid={testId} onFiles={onFiles} />
    </>
  );
};
PhotoCaptureButton.displayName = "PhotoCaptureButton";
