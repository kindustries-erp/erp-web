import * as React from "react";
import {
  V2_CAMERA_IMAGE_ACCEPT,
  type V2CameraInputProps,
} from "./V2CameraInput.type";

/**
 * Input ảnh ẩn, mở camera sau hoặc thư viện ảnh. Gọi `ref.current.click()` từ nút kích hoạt.
 * Giá trị được xóa sau mỗi lần chọn để chọn lại cùng một file vẫn kích hoạt.
 */
export const V2CameraInput = React.forwardRef<
  HTMLInputElement,
  V2CameraInputProps
>(
  (
    {
      onFiles,
      accept = V2_CAMERA_IMAGE_ACCEPT,
      capture = "environment",
      multiple = true,
      ...props
    },
    ref,
  ) => (
    <input
      ref={ref}
      type="file"
      hidden
      accept={accept}
      capture={capture || undefined}
      multiple={multiple}
      {...props}
      onChange={(e) => {
        const files = Array.from(e.target.files ?? []);
        e.target.value = "";
        if (files.length) onFiles(files);
      }}
    />
  ),
);
V2CameraInput.displayName = "V2CameraInput";
