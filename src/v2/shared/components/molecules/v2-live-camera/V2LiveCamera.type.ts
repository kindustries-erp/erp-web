export type V2LiveCameraStatus = "idle" | "starting" | "live" | "error";

/** Ưu tiên camera sau, ảnh đủ nét để đọc trầy xước trên thân xe */
export const V2_LIVE_CAMERA_CONSTRAINTS: MediaStreamConstraints = {
  audio: false,
  video: {
    facingMode: { ideal: "environment" },
    width: { ideal: 1920 },
    height: { ideal: 1080 },
  },
};

export interface V2LiveCameraModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Gọi mỗi khi người dùng bấm "Dùng ảnh"; camera quay lại chế độ chụp ngay sau đó */
  onCapture: (file: File) => void;
  title?: string;
}
