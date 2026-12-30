import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";
import "@/v2/core/invoices";
import type { InvoiceRow } from "@/v2/core/invoices/domain/invoice.types";
import type { TraceabilityGraphData } from "@/v2/shared/components/organisms/v2-document-traceability";
import { invoiceDrawerApi } from "../api/invoiceDrawerApi";
import { invoiceNetoffApi } from "../api/invoiceNetoffApi";
import { invoiceVoucherLinkApi } from "../api/invoiceVoucherLinkApi";
import { InvoiceDrawerWithNetoff } from "./InvoiceDrawerWithNetoff";
import { netoffTabFixture } from "./invoiceDrawerNetoffTab.fixtures";

vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => true,
}));
vi.mock("../api/invoiceNetoffApi", () => ({
  invoiceNetoffApi: {
    detail: vi.fn(),
    suggestions: vi.fn(),
    preview: vi.fn(),
    allocate: vi.fn(),
    reverse: vi.fn(),
  },
}));
vi.mock("../api/invoiceVoucherLinkApi", () => ({
  invoiceVoucherLinkApi: {
    linked: vi.fn(),
    suggestions: vi.fn(),
    link: vi.fn(),
    unlink: vi.fn(),
  },
}));

const flowResult = {
  operation: "netoff.apply",
  dryRun: false,
  replayed: false,
  data: null,
  balances: [],
  issues: [],
};

vi.mock("../api/invoiceDrawerApi", () => ({
  invoiceDrawerApi: {
    journalEntry: vi.fn(),
    traceability: vi.fn(),
    timeline: vi.fn(),
    partnerInvoices: vi.fn(),
    syncDetail: vi.fn(),
  },
}));

const drawerApi = vi.mocked(invoiceDrawerApi);
const netoffApi = vi.mocked(invoiceNetoffApi);
const linkApi = vi.mocked(invoiceVoucherLinkApi);
const { netoff } = netoffTabFixture();

const invoice: InvoiceRow = {
  id: "inv-1",
  direction: "OUT",
  invoiceNo: "0001",
  serialNo: "C26T",
  invoiceDate: "2026-10-01",
  partner: "Công ty A",
  taxCode: "0101010101",
  taxTab: "new",
  branchId: "b1",
  branchIds: ["b1"],
  branches: [],
  preVat: 1000000,
  vat: 0,
  total: 1000000,
  paid: 0,
  posting: "UNPOSTED",
  note: "",
};

const renderDrawer = () =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <InvoiceDrawerWithNetoff
        invoice={invoice}
        open
        initialTab="netoff"
        onClose={vi.fn()}
      />
    </QueryClientProvider>,
  );

const openLinks = async () =>
  userEvent.click(await screen.findByRole("tab", { name: /Liên kết tra cứu/ }));

describe("InvoiceDrawerWithNetoff", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    netoffApi.detail.mockResolvedValue(netoff.detail.data!);
    netoffApi.suggestions.mockResolvedValue(netoff.candidates);
    netoffApi.preview.mockResolvedValue({ ...flowResult, dryRun: true });
    netoffApi.allocate.mockResolvedValue(flowResult);
    drawerApi.journalEntry.mockResolvedValue(null);
    drawerApi.traceability.mockResolvedValue({
      rootId: "inv-1",
      rootType: "INVOICE",
      nodes: [],
      edges: [],
    } as unknown as TraceabilityGraphData);
    drawerApi.timeline.mockResolvedValue([]);
    linkApi.linked.mockResolvedValue([]);
    linkApi.suggestions.mockResolvedValue([
      {
        voucherId: "v9",
        code: "BNK-9",
        transDate: "2026-01-04",
        description: "",
        partnerName: null,
        amount: 5,
      },
    ]);
    linkApi.link.mockResolvedValue(undefined);
  });

  it("chọn dòng tiền, chạy thử rồi cấn ở footer", async () => {
    renderDrawer();
    await userEvent.click(
      await screen.findByRole("button", { name: /(Chọn|Select) BNK-2/ }),
    );
    await userEvent.click(
      screen.getByRole("button", { name: /^(Cấn trừ|Net off)$/ }),
    );
    const last = () =>
      screen
        .getAllByRole("button", { name: /^(Cấn trừ|Net off)$/ })
        .slice(-1)[0];
    await waitFor(() => {
      expect(netoffApi.preview).toHaveBeenCalled();
      expect(last()).toBeEnabled();
    });
    await userEvent.click(last());

    await waitFor(() =>
      expect(netoffApi.allocate).toHaveBeenCalledWith(
        { invoiceId: "inv-1", lines: [{ targetId: "v2", amount: 400000 }] },
        expect.anything(),
      ),
    );
  });

  it("gắn dòng tiền tra cứu", async () => {
    renderDrawer();
    await openLinks();
    await userEvent.click(
      await screen.findByRole("button", { name: /(Gắn|Link) BNK-9/ }),
    );
    await waitFor(() =>
      expect(linkApi.link).toHaveBeenCalledWith("inv-1", "v9"),
    );
  });

  it("lỗi tải liên kết thì báo lỗi, không nói là chưa gắn", async () => {
    linkApi.linked.mockRejectedValue(new Error("boom"));
    renderDrawer();
    await openLinks();
    expect(
      await screen.findByText(/boom|Không tải được liên kết|Could not load/),
    ).toBeInTheDocument();
    expect(screen.queryByText("Chưa gắn dòng tiền nào")).toBeNull();
  });

  it("không có quyền xem dòng tiền thì chỉ ẩn phần cấn trừ, giữ sơ đồ chứng từ", async () => {
    netoffApi.detail.mockRejectedValue({ response: { status: 403 } });
    renderDrawer();
    await waitFor(() => expect(linkApi.linked).toHaveBeenCalled());
    await waitFor(() => expect(drawerApi.traceability).toHaveBeenCalled());
    expect(screen.queryByRole("tab", { name: /^Cấn trừ/ })).toBeNull();
    expect(
      screen.getByRole("tab", { name: "Chứng từ liên kết" }),
    ).toHaveAttribute("aria-selected", "true");
  });

  it("menu Thao tác đồng bộ lại hóa đơn từ Cổng thuế", async () => {
    drawerApi.syncDetail.mockResolvedValue({
      id: "inv-1",
      detailSynced: true,
      warnings: [],
    });
    renderDrawer();
    await userEvent.click(screen.getByRole("button", { name: /Thao tác/ }));
    await userEvent.click(await screen.findByText("Đồng bộ từ GĐT"));
    await waitFor(() =>
      expect(drawerApi.syncDetail).toHaveBeenCalledWith("inv-1"),
    );
  });

  it("đổi sang phần khác rồi quay lại, phiếu cấn đang chọn vẫn còn", async () => {
    renderDrawer();
    await userEvent.click(
      await screen.findByRole("button", { name: /(Chọn|Select) BNK-2/ }),
    );
    await openLinks();
    expect(
      screen.queryByRole("button", { name: /^(Cấn trừ|Net off)$/ }),
    ).toBeNull();
    await userEvent.click(screen.getByRole("tab", { name: /^Cấn trừ/ }));
    expect(
      screen.getByRole("button", { name: /^(Cấn trừ|Net off)$/ }),
    ).toBeEnabled();
    expect(
      screen.queryByRole("button", { name: /(Chọn|Select) BNK-2/ }),
    ).toBeNull();
  });
});
