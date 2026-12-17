export interface CompressImageOptions {
  /** Cạnh dài tối đa (px). Mặc định 1920 */
  maxSize?: number;
  /** Chất lượng JPEG 0..1. Mặc định 0.8 */
  quality?: number;
  /** Ảnh nhỏ hơn ngưỡng này và đã vừa kích thước thì giữ nguyên (byte). Mặc định 500KB */
  skipBelowBytes?: number;
}

/** Kích thước mới giữ tỉ lệ, cạnh dài không quá `max`. */
export const fitWithin = (width: number, height: number, max: number) => {
  const scale = Math.min(1, max / Math.max(width, height));
  return {
    width: Math.round(width * scale),
    height: Math.round(height * scale),
  };
};

const toJpegName = (name: string) => name.replace(/\.[^.]+$/, "") + ".jpg";

/**
 * Thu nhỏ và nén ảnh về JPEG trước khi tải lên (ảnh điện thoại thường 3-8MB).
 * Không phải ảnh, trình duyệt không hỗ trợ, hoặc nén lỗi thì trả lại file gốc.
 */
export async function compressImage(
  file: File,
  {
    maxSize = 1920,
    quality = 0.8,
    skipBelowBytes = 500 * 1024,
  }: CompressImageOptions = {},
): Promise<File> {
  if (
    !file.type.startsWith("image/") ||
    typeof createImageBitmap !== "function"
  )
    return file;
  try {
    const bitmap = await createImageBitmap(file);
    const size = fitWithin(bitmap.width, bitmap.height, maxSize);
    const fits = size.width === bitmap.width && size.height === bitmap.height;
    if (fits && file.size <= skipBelowBytes) {
      bitmap.close();
      return file;
    }
    const canvas = document.createElement("canvas");
    canvas.width = size.width;
    canvas.height = size.height;
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0, size.width, size.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", quality),
    );
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], toJpegName(file.name), {
      type: "image/jpeg",
      lastModified: file.lastModified,
    });
  } catch {
    return file;
  }
}
