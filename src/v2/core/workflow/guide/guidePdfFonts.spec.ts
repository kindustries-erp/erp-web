import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  GUIDE_PDF_FONT,
  loadGuideFonts,
  registerGuideFonts,
  resetGuideFontCache,
} from "./guidePdfFonts";

describe("guidePdfFonts", () => {
  beforeEach(() => {
    resetGuideFontCache();
    vi.restoreAllMocks();
  });

  it("tải font 1 lần và dùng lại cache cho các lần gọi sau", async () => {
    const payload = new Uint8Array([65, 66, 67]).buffer;
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      arrayBuffer: async () => payload,
    });
    vi.stubGlobal("fetch", fetchMock);

    const first = await loadGuideFonts();
    const second = await loadGuideFonts();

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

    await expect(loadGuideFonts()).rejects.toThrow("404");

    const okPayload = new Uint8Array([68]).buffer;
    fetchMock.mockResolvedValue({
      ok: true,
      arrayBuffer: async () => okPayload,
    });
    const recovered = await loadGuideFonts();
    expect(recovered).toEqual({ regular: "RA==", bold: "RA==" });
  });

  it("registerGuideFonts nạp đủ normal và bold vào jsPDF", () => {
    const pdf = {
      addFileToVFS: vi.fn(),
      addFont: vi.fn(),
      setFont: vi.fn(),
    };

    registerGuideFonts(pdf, { regular: "reg", bold: "bld" });

    expect(pdf.addFileToVFS).toHaveBeenCalledWith("DejaVuSans.ttf", "reg");
    expect(pdf.addFileToVFS).toHaveBeenCalledWith("DejaVuSans-Bold.ttf", "bld");
    expect(pdf.addFont).toHaveBeenCalledWith(
      "DejaVuSans.ttf",
      GUIDE_PDF_FONT,
      "normal",
    );
    expect(pdf.addFont).toHaveBeenCalledWith(
      "DejaVuSans-Bold.ttf",
      GUIDE_PDF_FONT,
      "bold",
    );
    expect(pdf.setFont).toHaveBeenCalledWith(GUIDE_PDF_FONT, "normal");
  });
});
