import { act, renderHook } from "@testing-library/react";
import { jsPDF } from "jspdf";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  addPngToPdf,
  buildWorkflowFileName,
  fitImageToPage,
  unionBounds,
  useWorkflowExport,
} from "./useWorkflowExport";

const saveMock = vi.fn();

vi.mock("jspdf", async (importOriginal) => {
  const actual = await importOriginal<typeof import("jspdf")>();
  class MockedJsPdf extends actual.jsPDF {
    constructor(...args: ConstructorParameters<typeof actual.jsPDF>) {
      super(...args);
      this.save = saveMock.mockReturnValue(this);
    }
  }
  return { ...actual, jsPDF: MockedJsPdf };
});

const toPngMock = vi.hoisted(() =>
  vi.fn().mockImplementation(async () => WHITE_PNG),
);

vi.mock("html-to-image", () => ({
  toPng: toPngMock,
}));

vi.mock("@/v2/shared/utils/v2PdfFonts", () => ({
  V2_PDF_FONT: "DejaVuSans",
  loadV2PdfFonts: vi.fn().mockResolvedValue({ regular: "r", bold: "b" }),
  registerV2PdfFonts: vi.fn(),
}));

vi.mock("./guide/guidePdfVector", () => ({
  renderGuideVectorPdf: vi.fn().mockReturnValue(2),
}));

describe("buildWorkflowFileName", () => {
  it("ghép id canvas và ngày YYYYMMDD với số 0 đệm", () => {
    expect(buildWorkflowFileName("end-user", new Date(2026, 0, 5))).toBe(
      "garage-workflow-end-user-20260105",
    );
  });

  it("có phiên bản thì thêm hậu tố bản", () => {
    expect(
      buildWorkflowFileName("dev", new Date(2026, 11, 1), "2026-10-19"),
    ).toBe("garage-workflow-dev-ban-2026-10-19-20261201");
  });

  it("sơ đồ khác truyền tiền tố riêng", () => {
    expect(
      buildWorkflowFileName(
        "cashflow",
        new Date(2026, 0, 5),
        undefined,
        "erp-workflow",
      ),
    ).toBe("erp-workflow-cashflow-20260105");
  });
});

describe("unionBounds", () => {
  it("lấy khung bao các hình chữ nhật và cộng padding", () => {
    const bounds = unionBounds(
      [
        { x: 10, y: 20, width: 100, height: 50 },
        { x: 200, y: 0, width: 50, height: 80 },
      ],
      10,
    );

    expect(bounds).toEqual({ x: 0, y: -10, width: 260, height: 100 });
  });

  it("không có hình nào thì trả khung rỗng", () => {
    expect(unionBounds([])).toEqual({ x: 0, y: 0, width: 0, height: 0 });
  });
});

describe("fitImageToPage", () => {
  it("ảnh ngang dùng A3 ngang và căn giữa trong lề", () => {
    const fitted = fitImageToPage(1000, 500, 10);

    expect(fitted.orientation).toBe("landscape");
    expect(fitted.pageWidth).toBe(420);
    expect(fitted.pageHeight).toBe(297);
    expect(fitted.width).toBeCloseTo(400);
    expect(fitted.height).toBeCloseTo(200);
    expect(fitted.x).toBeCloseTo(10);
    expect(fitted.y).toBeCloseTo(48.5);
  });

  it("ảnh dọc dùng A3 dọc và giới hạn theo chiều cao", () => {
    const fitted = fitImageToPage(500, 1000, 10);

    expect(fitted.orientation).toBe("portrait");
    expect(fitted.pageWidth).toBe(297);
    expect(fitted.pageHeight).toBe(420);
    expect(fitted.height).toBeCloseTo(400);
    expect(fitted.width).toBeCloseTo(200);
    expect(fitted.x + fitted.width / 2).toBeCloseTo(148.5);
  });
});

/** PNG trắng 400 × 400, RGB 8 bit: điểm ảnh thô là 480.000 byte. */
const WHITE_PNG =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAZAAAAGQCAIAAAAP3aGbAAAD4klEQVR42u3UMQ0AAAzDsPIn3aLYMcmGkCMpwBORADAsAMMCDAvAsAAMCzAsAMMCMCzAsAAMC8CwAMMCMCwAwwIMC8CwAAwLMCwAwwIwLMCwAAwLwLAAwwIwLADDAgwLwLAAwwIwLADDAgwLwLAADAswLADDAjAswLAADAvAsADDAjAsAMMCDAvAsAAMCzAsAMMCMCzAsAAMC8CwAMMCMCwAwwIMC8CwAMMCMCwAwwIMC8CwAAwLMCwAwwIwLMCwAAwLwLAAwwIwLADDAgwLwLAADAswLADDAjAswLAADAvAsADDAjAsAMMCDAvAsADDAjAsAMMCDAvAsAAMCzAsAMMCMCzAsAAMC8CwAMMCMCwAwwIMC8CwAAwLMCwAwwIwLMCwAAwLwLAAwwIwLADDAgwLwLAAwwIwLADDAgwLwLAADAswLADDAjAswLAADAvAsADDAjAsAMMCDAvAsAAMCzAsAMMCMCzAsAAMC8CwAMMCMCwAwwIMC8CwAMMCMCwAwwIMC8CwAAwLMCwAwwIwLMCwAAwLwLAAwwIwLADDAgwLwLAADAswLADDAjAswLAADAvAsADDAjAsAMMCDAvAsADDAjAsAMMCDAvAsAAMCzAsAMMCMCzAsAAMC8CwAMMCMCwAwwIMC8CwAAwLMCwAwwIwLMCwAAwLwLAAwwIwLADDAgwLwLAAwwIwLADDAgwLwLAADAswLADDAjAswLAADAvAsADDAjAsAMMCDAvAsAAMCzAsAMMCMCzAsAAMC8CwAMMCMCwAwwIMC8CwAMMCMCwAwwIMC8CwAAwLMCwAwwIwLMCwAAwLwLAAwwIwLADDAgwLwLAADAswLADDAjAswLAADAvAsADDAjAswLAkAAwLwLAAwwIwLADDAgwLwLAADAswLADDAjAswLAADAvAsADDAjAsAMMCDAvAsAAMCzAsAMMCMCzAsAAMC8CwAMMCMCzAsAAMC8CwAMMCMCwAwwIMC8CwAAwLMCwAwwIwLMCwAAwLwLAAwwIwLADDAgwLwLAADAswLADDAjAswLAADAvAsADDAjAswLAADAvAsADDAjAsAMMCDAvAsAAMCzAsAMMCMCzAsAAMC8CwAMMCMCwAwwIMC8CwAAwLMCwAwwIwLMCwAAwLwLAAwwIwLMCwAAwLwLAAwwIwLADDAgwLwLAADAswLADDAjAswLAADAvAsADDAjAsAMMCDAvAsAAMCzAsAMMCMCzAsAAMC8CwAMMCMCzAsAAMC8CwAMMCMCwAwwIMC8CwAAwLMCwAwwIwLMCwAAwLwLAAwwIwLADDAgwLwLAADAswLADDAjAswLAALg18Pxp1Fba7DwAAAABJRU5ErkJggg==";

describe("addPngToPdf", () => {
  it("nén ảnh trong PDF thay vì nhúng điểm ảnh thô", () => {
    const box = { x: 0, y: 0, width: 100, height: 100 };
    const raw = new jsPDF({ unit: "mm", format: "a4" });
    raw.addImage(WHITE_PNG, "PNG", box.x, box.y, box.width, box.height);
    const compressed = new jsPDF({ unit: "mm", format: "a4" });
    addPngToPdf(compressed, WHITE_PNG, box);

    const sizeOf = (pdf: jsPDF) => pdf.output("arraybuffer").byteLength;
    expect(sizeOf(raw)).toBeGreaterThan(400_000);
    expect(sizeOf(compressed)).toBeLessThan(20_000);
  });
});

describe("useWorkflowExport", () => {
  beforeEach(() => {
    toPngMock.mockClear();
    saveMock.mockClear();
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(
      () => undefined,
    );
    if (!URL.createObjectURL) {
      URL.createObjectURL = vi.fn(() => "blob:test");
    }
    if (!URL.revokeObjectURL) {
      URL.revokeObjectURL = vi.fn();
    }
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("chụp sơ đồ truyền skipFonts: true và dùng pixelRatio 1.5 cho PDF, 2 cho PNG", async () => {
    const container = document.createElement("div");
    const bounds = { x: 0, y: 0, width: 400, height: 300 };
    const { result } = renderHook(() => useWorkflowExport());

    await act(async () => {
      await result.current.exportPng(container, bounds, "a");
    });
    expect(toPngMock).toHaveBeenCalledTimes(1);
    expect(toPngMock.mock.calls[0][1]).toMatchObject({
      skipFonts: true,
      pixelRatio: 2,
    });

    await act(async () => {
      await result.current.exportPdf(container, bounds, "b");
    });
    expect(toPngMock).toHaveBeenCalledTimes(2);
    expect(toPngMock.mock.calls[1][1]).toMatchObject({
      skipFonts: true,
      pixelRatio: 1.5,
    });
  });
});
