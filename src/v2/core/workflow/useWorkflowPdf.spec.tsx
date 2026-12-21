import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { GuideDocument } from "./guide/guideTypes";
import { useWorkflowPdf } from "./useWorkflowPdf";

const api = vi.hoisted(() => ({
  exportPng: vi.fn(),
  exportPdf: vi.fn(),
  exportGuidePdf: vi.fn(),
}));
vi.mock("./useWorkflowExport", () => ({
  useWorkflowExport: () => ({ exporting: false, ...api }),
}));

const guide: GuideDocument = {
  title: "Đơn mua hàng",
  subtitle: "Mua hàng",
  tocTitle: "",
  exampleLabel: "",
  sections: [
    {
      id: "a",
      title: "Mục",
      blocks: [{ type: "paragraph", text: "Nội dung" }],
    },
  ],
};

const canvasJob = (format: "png" | "pdf") => ({
  format,
  container: document.createElement("div"),
  bounds: { x: 0, y: 0, width: 10, height: 10 },
  fileBaseName: "file",
});

const onError = vi.fn();
const Host = () => {
  const pdf = useWorkflowPdf("Trang");
  const start = (job: Promise<void>) => void job.catch(onError);
  return (
    <>
      <output>{pdf.exporting ? "đang xuất" : "rảnh"}</output>
      <button onClick={() => start(pdf.exportGuide(guide, "mot-the"))}>
        guide
      </button>
      <button
        onClick={() => start(pdf.exportCanvas({ ...canvasJob("pdf"), guide }))}
      >
        pdf
      </button>
      <button onClick={() => start(pdf.exportCanvas(canvasJob("png")))}>
        png
      </button>
      {pdf.guideLayer}
    </>
  );
};

const click = async (name: string) => {
  fireEvent.click(screen.getByText(name));
  expect(screen.getByText("đang xuất")).toBeInTheDocument();
  await screen.findByText("rảnh");
};

describe("useWorkflowPdf", () => {
  let view: ReturnType<typeof render>;
  beforeEach(() => {
    vi.clearAllMocks();
    Object.values(api).forEach((fn) => fn.mockResolvedValue(undefined));
    view = render(<Host />);
  });

  it("truyền payload vector tới exportGuidePdf và không dựng DOM ẩn", async () => {
    await click("guide");
    const [payload, name] = api.exportGuidePdf.mock.calls[0];
    expect(payload.units.length).toBeGreaterThan(0);
    expect(payload.headerTitle).toBe("Đơn mua hàng");
    expect(payload.pageLabel).toBe("Trang");
    expect(name).toBe("mot-the");
    expect(screen.queryByText("Nội dung")).toBeNull();
  });

  it("PDF sơ đồ kèm payload vector; PNG thì không", async () => {
    await click("pdf");
    expect(api.exportPdf.mock.calls[0][3].units.length).toBeGreaterThan(0);
    await click("png");
    expect(api.exportPng).toHaveBeenCalledOnce();
  });

  it("xuất lỗi thì báo lại cho nơi gọi và trở về trạng thái rảnh", async () => {
    api.exportPdf.mockRejectedValue(new Error("hỏng"));
    await click("pdf");
    await waitFor(() => expect(onError).toHaveBeenCalledOnce());
  });

  it("rời trang khi chưa kịp bắt đầu xuất thì hủy qua AbortSignal và báo lỗi", async () => {
    fireEvent.click(screen.getByText("guide"));
    view.unmount();
    await waitFor(() => expect(onError).toHaveBeenCalledOnce());
    expect(api.exportGuidePdf).not.toHaveBeenCalled();
  });
});
