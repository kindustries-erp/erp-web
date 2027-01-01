import type { jsPDF } from "jspdf";

export const V2_PDF_FONT = "DejaVuSans";

const FONT_PATHS = {
  regular: "/fonts/DejaVuSans.ttf",
  bold: "/fonts/DejaVuSans-Bold.ttf",
} as const;

const VFS_NAMES = {
  regular: "DejaVuSans.ttf",
  bold: "DejaVuSans-Bold.ttf",
} as const;

export interface V2PdfFontPair {
  regular: string;
  bold: string;
}

let cachedFonts: V2PdfFontPair | null = null;
let inflightFonts: Promise<V2PdfFontPair> | null = null;

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  const parts: string[] = [];
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    const slice = bytes.subarray(offset, offset + chunkSize);
    parts.push(String.fromCharCode(...slice));
  }
  return btoa(parts.join(""));
}

async function fetchFontBase64(
  url: string,
  signal?: AbortSignal,
): Promise<string> {
  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Không tải được font PDF (${response.status}): ${url}`);
  }
  return arrayBufferToBase64(await response.arrayBuffer());
}

/** Tải bộ font Tiếng Việt (lazy-load 1 lần) và lưu cache trong bộ nhớ. */
export async function loadV2PdfFonts(
  signal?: AbortSignal,
): Promise<V2PdfFontPair> {
  if (cachedFonts) return cachedFonts;
  if (!inflightFonts) {
    inflightFonts = Promise.all([
      fetchFontBase64(FONT_PATHS.regular, signal),
      fetchFontBase64(FONT_PATHS.bold, signal),
    ])
      .then(([regular, bold]) => {
        cachedFonts = { regular, bold };
        return cachedFonts;
      })
      .finally(() => {
        inflightFonts = null;
      });
  }
  const pair = await inflightFonts;
  if (signal?.aborted) {
    throw new DOMException("Export aborted", "AbortError");
  }
  return pair;
}

/** Đăng ký font Unicode (normal + bold) vào tài liệu jsPDF. */
export function registerV2PdfFonts(
  pdf: Pick<jsPDF, "addFileToVFS" | "addFont" | "setFont">,
  fonts: V2PdfFontPair,
): void {
  pdf.addFileToVFS(VFS_NAMES.regular, fonts.regular);
  pdf.addFont(VFS_NAMES.regular, V2_PDF_FONT, "normal");
  pdf.addFileToVFS(VFS_NAMES.bold, fonts.bold);
  pdf.addFont(VFS_NAMES.bold, V2_PDF_FONT, "bold");
  pdf.setFont(V2_PDF_FONT, "normal");
}

/** Chỉ dùng cho unit test. */
export function resetV2PdfFontCache(): void {
  cachedFonts = null;
  inflightFonts = null;
}
