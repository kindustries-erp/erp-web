import type { AutofitEntry } from "../model";

/** Cỡ chữ mặc định của ô lưới (class `text-xs`). */
export const SPREADSHEET_CELL_FONT_SIZE = 12;

let canvasCtx: CanvasRenderingContext2D | null | undefined;

function getContext(): CanvasRenderingContext2D | null {
  if (canvasCtx === undefined) {
    try {
      canvasCtx =
        typeof document === "undefined"
          ? null
          : document.createElement("canvas").getContext("2d");
    } catch {
      canvasCtx = null;
    }
  }
  return canvasCtx;
}

/**
 * Đo độ rộng (px) chữ hiển thị của một ô bằng canvas `measureText`, theo font của body.
 * Môi trường không có canvas (jsdom, SSR) thì ước lượng 0.6 × cỡ chữ mỗi ký tự.
 */
export function measureCellText(entry: AutofitEntry): number {
  const size = entry.fontSize ?? SPREADSHEET_CELL_FONT_SIZE;
  const ctx = getContext();
  if (!ctx) return entry.text.length * size * 0.6;
  const family =
    typeof getComputedStyle === "function"
      ? getComputedStyle(document.body).fontFamily || "sans-serif"
      : "sans-serif";
  ctx.font = `${entry.bold ? 700 : 400} ${size}px ${family}`;
  return ctx.measureText(entry.text).width;
}
