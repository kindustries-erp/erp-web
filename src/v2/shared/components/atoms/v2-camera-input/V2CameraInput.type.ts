import type * as React from "react";

export const V2_CAMERA_IMAGE_ACCEPT = "image/jpeg,image/png,image/webp";

export interface V2CameraInputProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "onChange" | "hidden"
> {
  /** Nhận danh sách ảnh đã chọn (bỏ qua khi người dùng hủy) */
  onFiles: (files: File[]) => void;
  /**
   * Mặc định `environment`: điện thoại mở thẳng camera sau (mỗi lần một ảnh).
   * `false`: mở thư viện ảnh để chọn nhiều ảnh một lúc.
   */
  capture?: "environment" | "user" | false;
}
