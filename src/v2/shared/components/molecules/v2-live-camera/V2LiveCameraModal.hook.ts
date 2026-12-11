import * as React from "react";
import { useV2LiveCamera } from "./useV2LiveCamera";
import type { V2LiveCameraModalProps } from "./V2LiveCamera.type";

interface Shot {
  file: File;
  url: string;
}

/** Vòng chụp: chụp → xem lại → Dùng ảnh (gửi ra ngoài) hoặc Chụp lại → về camera. */
export function useV2LiveCameraModal({
  open,
  onOpenChange,
  onCapture,
}: Pick<V2LiveCameraModalProps, "open" | "onOpenChange" | "onCapture">) {
  const camera = useV2LiveCamera(open);
  const [shot, setShot] = React.useState<Shot | null>(null);
  const [count, setCount] = React.useState(0);

  const dropShot = React.useCallback(() => {
    setShot((s) => {
      if (s) URL.revokeObjectURL(s.url);
      return null;
    });
  }, []);

  React.useEffect(() => {
    if (open) setCount(0);
    else dropShot();
  }, [open, dropShot]);

  const shoot = async () => {
    const file = await camera.snap();
    if (file) setShot({ file, url: URL.createObjectURL(file) });
  };

  const accept = () => {
    if (!shot) return;
    onCapture(shot.file);
    setCount((n) => n + 1);
    dropShot();
  };

  /** Camera không mở được: dùng ảnh chụp từ camera của máy */
  const acceptFiles = (files: File[]) => {
    files.forEach((f) => onCapture(f));
    setCount((n) => n + files.length);
  };

  return {
    ...camera,
    shot,
    count,
    shoot,
    accept,
    retake: dropShot,
    acceptFiles,
    close: () => onOpenChange(false),
  };
}
