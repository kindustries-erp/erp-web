import { solveGdtSvgCaptcha } from "@/v2/core/invoices";
import type { PortalCaptchaDto } from "../../api/dtos/invoiceSync.dto";

/** Captcha đã chuẩn hóa để hiển thị: ảnh, khóa xác thực và chữ tự giải (nếu giải được) */
export interface PortalCaptchaView {
  key: string;
  img: string;
  autoText: string;
}

/** Nội dung captcha từ server (SVG, base64 hoặc data URL) → data URL hiển thị được */
export function formatCaptchaImage(raw: string): string {
  if (raw.includes("<svg")) {
    return `data:image/svg+xml;utf8,${encodeURIComponent(raw)}`;
  }
  return raw.startsWith("data:") ? raw : `data:image/png;base64,${raw}`;
}

/** `null` khi server không trả khóa (không đăng nhập được với captcha này) */
export function buildPortalCaptchaView(
  dto: PortalCaptchaDto | null | undefined,
): PortalCaptchaView | null {
  if (!dto?.key) return null;
  const raw = dto.content || "";
  return {
    key: dto.key,
    img: formatCaptchaImage(raw),
    autoText: raw.includes("<svg") ? solveGdtSvgCaptcha(raw) : "",
  };
}
