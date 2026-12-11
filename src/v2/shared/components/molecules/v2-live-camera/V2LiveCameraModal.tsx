import * as React from "react";
import { Camera, Check, RotateCcw } from "lucide-react";
import { V2Badge } from "@/v2/shared/components/atoms/v2-badge";
import { V2Button } from "@/v2/shared/components/atoms/v2-button";
import { V2CameraInput } from "@/v2/shared/components/atoms/v2-camera-input";
import { V2Image } from "@/v2/shared/components/atoms/v2-image";
import { V2Spinner } from "@/v2/shared/components/atoms/v2-spinner";
import { V2Text } from "@/v2/shared/components/atoms/v2-text";
import { V2Modal } from "@/v2/shared/components/molecules/v2-modal";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import { cn } from "@/v2/shared/utils/cn";
import type { V2LiveCameraModalProps } from "./V2LiveCamera.type";
import { useV2LiveCameraModal } from "./V2LiveCameraModal.hook";

/**
 * Camera trong app để chụp liên tục: chụp → xem lại → "Dùng ảnh" thì gửi ảnh qua
 * `onCapture` và quay lại camera ngay. Không mở được camera thì cho dùng camera của máy.
 */
export const V2LiveCameraModal: React.FC<V2LiveCameraModalProps> = (props) => {
  const { t } = useV2Translation();
  const k = (key: string, o?: Record<string, unknown>) =>
    t(`v2.liveCamera.${key}`, o);
  const cam = useV2LiveCameraModal(props);
  const fallbackRef = React.useRef<HTMLInputElement>(null);
  const reviewing = !!cam.shot;

  return (
    <V2Modal
      open={props.open}
      onOpenChange={props.onOpenChange}
      size="xl"
      title={props.title ?? k("title")}
      bodyClassName="p-0"
      footerClassName="flex-row items-center justify-between gap-2"
      footer={
        <>
          <V2Badge variant="secondary" data-testid="live-camera-count">
            {k("taken", { count: cam.count })}
          </V2Badge>
          <V2Button type="button" variant="outline" onClick={cam.close}>
            {k("done")}
          </V2Button>
        </>
      }
    >
      <div
        className="relative flex h-[65vh] items-center justify-center bg-black"
        data-testid="live-camera"
      >
        <video
          ref={cam.attachVideo}
          autoPlay
          playsInline
          muted
          className={cn(
            "h-full w-full object-contain",
            (reviewing || cam.status !== "live") && "hidden",
          )}
        />
        {cam.shot && (
          <V2Image
            src={cam.shot.url}
            alt={k("title")}
            containerClassName="h-full w-full"
            className="h-full w-full object-contain"
          />
        )}
        {cam.status === "starting" && (
          <V2Text as="span" className="flex items-center gap-2 text-white">
            <V2Spinner size="sm" />
            {k("starting")}
          </V2Text>
        )}
        {cam.status === "error" && (
          <div className="flex max-w-xs flex-col items-center gap-3 p-4 text-center">
            <V2Text as="span" className="text-sm text-white">
              {k("error")}
            </V2Text>
            <V2Button
              type="button"
              variant="secondary"
              onClick={() => fallbackRef.current?.click()}
            >
              <Camera className="h-4 w-4" />
              {k("fallback")}
            </V2Button>
            <V2CameraInput
              ref={fallbackRef}
              data-testid="live-camera-fallback"
              onFiles={cam.acceptFiles}
            />
          </div>
        )}
        <div className="absolute inset-x-0 bottom-4 flex items-center justify-center gap-4">
          {reviewing ? (
            <>
              <V2Button
                type="button"
                variant="secondary"
                size="lg"
                onClick={cam.retake}
              >
                <RotateCcw className="h-4 w-4" />
                {k("retake")}
              </V2Button>
              <V2Button
                type="button"
                variant="primary"
                size="lg"
                onClick={cam.accept}
              >
                <Check className="h-4 w-4" />
                {k("use")}
              </V2Button>
            </>
          ) : (
            cam.status === "live" && (
              <V2Button
                type="button"
                variant="secondary"
                aria-label={k("shutter")}
                className="h-16 w-16 rounded-full border-4 border-white p-0"
                onClick={() => void cam.shoot()}
              >
                <Camera className="h-6 w-6" />
              </V2Button>
            )
          )}
        </div>
      </div>
    </V2Modal>
  );
};
V2LiveCameraModal.displayName = "V2LiveCameraModal";
