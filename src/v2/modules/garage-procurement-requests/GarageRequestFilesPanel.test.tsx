import * as React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ProcurementRequestPanelContext } from "@/v2/core/procurement";
import { GarageRequestFilesPanel } from "./GarageRequestFilesPanel";

const permissions = new Set<string>();
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: (req: { collection: string; action?: string }) =>
    permissions.has(`${req.collection}:${req.action}`),
}));
vi.mock("@/v2/shared/hooks/useViewport", () => ({
  useViewport: () => ({ isMobile: false }),
}));

const aiApi = vi.hoisted(() => ({
  previewInvoice: vi.fn(),
  createRequest: vi.fn(),
  ensureItems: vi.fn(),
}));
vi.mock("./garageAiHub.api", () => ({ garageInvoiceAssistantApi: aiApi }));

const filesApi = vi.hoisted(() => ({
  list: vi.fn().mockResolvedValue({ items: [], policy: null, categories: [] }),
  upload: vi.fn().mockResolvedValue([]),
  remove: vi.fn(),
  downloadUrl: vi.fn(),
}));
vi.mock("@/v2/shared/files", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  createV2OwnerFilesApi: (basePath: string) => ({ ...filesApi, basePath }),
}));
vi.mock("@/v2/shared/components/organisms", () => ({
  V2AttachmentsPanel: () => <div data-testid="saved-attachments" />,
}));
vi.mock("@/v2/core/procurement", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  showProcurementSuccess: vi.fn(),
  showProcurementError: vi.fn(),
}));

const preview = {
  invoice: {
    sellerName: null,
    sellerTaxCode: null,
    invoiceNo: null,
    invoiceDate: null,
    total: null,
  },
  lines: [
    {
      itemName: "Keo 502",
      itemCode: null,
      unit: "Tuýp",
      qtyRequested: 3,
      estUnitPrice: 20000,
      itemType: "VT",
      lineType: "GOODS" as const,
      match: { status: "NEW" as const },
    },
  ],
  warnings: [],
  ai: { tier: "low", model: "m", latencyMs: 1 },
};

const makeCtx = (patch: Partial<ProcurementRequestPanelContext> = {}) => ({
  documentId: null as string | null,
  creating: true,
  linesEditable: true,
  status: "DRAFT",
  lines: [],
  ...patch,
  setLines: vi.fn(),
  registerAfterSave: vi.fn(),
});

const mount = (ctx: ProcurementRequestPanelContext) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <GarageRequestFilesPanel ctx={ctx} />
    </QueryClientProvider>,
  );

const pickFile = (name = "hd.pdf") => {
  const input = document.querySelector(
    'input[type="file"]',
  ) as HTMLInputElement;
  fireEvent.change(input, {
    target: { files: [new File(["x"], name, { type: "application/pdf" })] },
  });
};

describe("GarageRequestFilesPanel", () => {
  beforeEach(() => {
    permissions.clear();
    vi.clearAllMocks();
    aiApi.previewInvoice.mockResolvedValue(preview);
    aiApi.ensureItems.mockResolvedValue([
      {
        id: "i1",
        itemCode: "VT-0042",
        itemName: "Keo 502",
        itemType: "VT",
        created: true,
      },
    ]);
  });

  it("phiếu mới không có quyền AI: không hiện gì", () => {
    const { container } = mount(makeCtx());
    expect(container.innerHTML).toBe("");
  });

  it("đọc AI -> hỏi tạo món mới -> tạo mã -> điền dòng vào form", async () => {
    permissions.add("ai_hub_garage:create");
    permissions.add("garage_items:create");
    const ctx = makeCtx();
    mount(ctx);

    pickFile();
    fireEvent.click(await screen.findByRole("button", { name: /Đọc bằng AI/ }));
    fireEvent.click(
      await screen.findByRole("button", { name: "Tạo 1 mã hàng" }),
    );

    await waitFor(() => expect(ctx.setLines).toHaveBeenCalled());
    expect(aiApi.ensureItems).toHaveBeenCalledWith([
      { itemName: "Keo 502", unit: "Tuýp", itemType: "VT" },
    ]);
    expect(ctx.setLines.mock.calls[0][0][0]).toMatchObject({
      itemCode: "VT-0042",
      itemName: "Keo 502",
      qty: "3",
      price: "20000",
      description: "ĐVT: Tuýp",
    });
  });

  it("không có quyền tạo mã hàng: điền dòng với mã trống, không hỏi", async () => {
    permissions.add("ai_hub_garage:create");
    const ctx = makeCtx();
    mount(ctx);
    pickFile();
    fireEvent.click(await screen.findByRole("button", { name: /Đọc bằng AI/ }));
    await waitFor(() => expect(ctx.setLines).toHaveBeenCalled());
    expect(aiApi.ensureItems).not.toHaveBeenCalled();
    expect(ctx.setLines.mock.calls[0][0][0]).toMatchObject({ itemCode: "" });
  });

  it("phiếu mới: tệp bật 'Lưu vào phiếu' được tải lên sau khi lưu", async () => {
    permissions.add("ai_hub_garage:create");
    permissions.add("garage_procurement_requests:update");
    const ctx = makeCtx();
    mount(ctx);
    pickFile("baogia.pdf");
    fireEvent.click(await screen.findByRole("switch"));

    const register = ctx.registerAfterSave.mock.calls
      .map((call) => call[0])
      .filter(Boolean)
      .pop() as (id: string) => void;
    act(() => register("r-new"));

    await waitFor(() => expect(filesApi.upload).toHaveBeenCalled());
    const [files, category] = filesApi.upload.mock.calls[0];
    expect(files[0].name).toBe("baogia.pdf");
    expect(category).toBe("HOA_DON");
  });

  it("phiếu đã hủy (không sửa được): chỉ hiện đính kèm, không có AI", () => {
    permissions.add("ai_hub_garage:create");
    permissions.add("garage_procurement_requests:update");
    mount(
      makeCtx({
        documentId: "r1",
        creating: false,
        linesEditable: false,
        status: "CANCELLED",
      }),
    );
    expect(screen.getByTestId("saved-attachments")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Đọc/ })).toBeNull();
    expect(document.querySelector('input[type="file"]')).toBeNull();
  });
});
