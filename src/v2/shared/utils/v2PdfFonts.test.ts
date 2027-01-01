import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  V2_PDF_FONT,
  loadV2PdfFonts,
  registerV2PdfFonts,
  resetV2PdfFontCache,
} from "./v2PdfFonts";

describe("v2PdfFonts", () => {
  beforeEach(() => {
    resetV2PdfFontCache();
    vi.restoreAllMocks();
  });

  it("tải font 1 lần và dùng lại cache cho các lần gọi sau", async () => {
    const payload = new Uint8Array([65, 66, 67]).buffer;
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      arrayBuffer: async () => payload,
    });
    vi.stubGlobal("fetch", fetchMock);

    const first = await loadV2PdfFonts();
    const second = await loadV2PdfFonts();

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(first).toEqual({ regular: "QUJD", bold: "QUJD" });
    expect(second).toBe(first);
  });

  it("báo lỗi khi tải font thất bại và không giữ cache hỏng", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(loadV2PdfFonts()).rejects.toThrow("404");

    const okPayload = new Uint8Array([68]).buffer;
    fetchMock.mockResolvedValue({
      ok: true,
      arrayBuffer: async () => okPayload,
    });
    const recovered = await loadV2PdfFonts();
    expect(recovered).toEqual({ regular: "RA==", bold: "RA==" });
  });

  it("registerV2PdfFonts nạp đủ normal và bold vào jsPDF", () => {
    const pdf = {
      addFileToVFS: vi.fn(),
      addFont: vi.fn(),
      setFont: vi.fn(),
    };

    registerV2PdfFonts(pdf, { regular: "reg", bold: "bld" });

    expect(pdf.addFileToVFS).toHaveBeenCalledWith("DejaVuSans.ttf", "reg");
    expect(pdf.addFileToVFS).toHaveBeenCalledWith("DejaVuSans-Bold.ttf", "bld");
    expect(pdf.addFont).toHaveBeenCalledWith(
      "DejaVuSans.ttf",
      V2_PDF_FONT,
      "normal",
    );
    expect(pdf.addFont).toHaveBeenCalledWith(
      "DejaVuSans-Bold.ttf",
      V2_PDF_FONT,
      "bold",
    );
    expect(pdf.setFont).toHaveBeenCalledWith(V2_PDF_FONT, "normal");
  });
});
