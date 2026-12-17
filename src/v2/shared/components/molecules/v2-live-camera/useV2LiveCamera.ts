import * as React from "react";
import {
  V2_LIVE_CAMERA_CONSTRAINTS,
  type V2LiveCameraStatus,
} from "./V2LiveCamera.type";

const stopStream = (s: MediaStream | null) =>
  s?.getTracks().forEach((t) => t.stop());

/**
 * Mở luồng camera (getUserMedia) khi `active`, tắt khi đóng hoặc unmount.
 * `snap()` chụp khung hình hiện tại thành file JPEG.
 */
export function useV2LiveCamera(active: boolean) {
  const videoRef = React.useRef<HTMLVideoElement | null>(null);
  const streamRef = React.useRef<MediaStream | null>(null);
  const [status, setStatus] = React.useState<V2LiveCameraStatus>("idle");

  const attachVideo = React.useCallback((el: HTMLVideoElement | null) => {
    videoRef.current = el;
    if (el && streamRef.current) el.srcObject = streamRef.current;
  }, []);

  React.useEffect(() => {
    if (!active) {
      setStatus("idle");
      return;
    }
    const media = navigator.mediaDevices;
    if (!media?.getUserMedia) {
      setStatus("error");
      return;
    }
    let cancelled = false;
    setStatus("starting");
    media
      .getUserMedia(V2_LIVE_CAMERA_CONSTRAINTS)
      .then((stream) => {
        if (cancelled) return stopStream(stream);
        streamRef.current = stream;
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          void video.play?.()?.catch(() => undefined);
        }
        setStatus("live");
      })
      .catch(() => !cancelled && setStatus("error"));
    return () => {
      cancelled = true;
      stopStream(streamRef.current);
      streamRef.current = null;
    };
  }, [active]);

  const snap = React.useCallback(async (): Promise<File | null> => {
    const video = videoRef.current;
    if (!video?.videoWidth) return null;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.85),
    );
    return blob
      ? new File([blob], `camera-${Date.now()}.jpg`, { type: "image/jpeg" })
      : null;
  }, []);

  return { status, attachVideo, snap };
}
