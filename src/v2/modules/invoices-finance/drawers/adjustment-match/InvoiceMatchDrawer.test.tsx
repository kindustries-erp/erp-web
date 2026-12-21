import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import "@/v2/core/invoices";
import { invoiceAdjustmentMatchApi } from "../../api/invoiceAdjustmentMatchApi";
import { matchInvoice, matchSuggestions } from "./invoiceMatch.fixture";
import { InvoiceMatchDrawer } from "./InvoiceMatchDrawer";

vi.mock("../../api/invoiceAdjustmentMatchApi", async (original) => ({
  ...(await original<typeof import("../../api/invoiceAdjustmentMatchApi")>()),
  invoiceAdjustmentMatchApi: {
    suggestions: vi.fn(),
    candidates: vi.fn(),
    preview: vi.fn(),
    match: vi.fn(),
  },
}));

const api = vi.mocked(invoiceAdjustmentMatchApi);
const result = {
  operation: "invoices.match-adjustments",
  dryRun: true,
  replayed: false,
  data: { matches: [] },
  balances: [
    {
      ref: { type: "INVOICE", id: "1827", code: "C26TGW-1827" },
      total: 0,
      used: 100_000,
      adding: 0,
      remaining: -100_000,
    },
  ],
  issues: [],
};
const first = {
  adjustingInvoiceId: "1840",
  originalInvoiceId: "1827",
  basis: "REFERENCE",
};

const renderDrawer = () =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <InvoiceMatchDrawer
        onClose={vi.fn()}
        scope={{ direction: "OUT", taxCode: "0101" }}
      />
    </QueryClientProvider>,
  );
const row = async (no: string) =>
  within(await screen.findByTestId(`match-row-${no}`));
const button = (name: string | RegExp) => screen.getByRole("button", { name });

describe("InvoiceMatchDrawer", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    api.suggestions.mockResolvedValue(matchSuggestions);
    api.preview.mockResolvedValue(result);
    api.match.mockResolvedValue({ ...result, dryRun: false });
  });

  it("chọn sẵn cặp chắc chắn, xem trước rồi mới ghép", async () => {
    renderDrawer();
    expect((await row("1840")).getByRole("checkbox")).toBeChecked();
    expect((await row("2001")).getByRole("checkbox")).not.toBeChecked();
    expect((await row("3001")).getByRole("checkbox")).toBeDisabled();

    fireEvent.click(button("Xem trước (1)"));
    expect(
      await screen.findByText("Hóa đơn gốc sau khi ghép"),
    ).toBeInTheDocument();
    expect(screen.getByText("C26TGW-1827")).toBeInTheDocument();
    expect(screen.getByText(/^Vượt 100\.000/)).toBeInTheDocument();
    expect(api.preview.mock.calls[0][0]).toEqual([first]);
    expect(api.match).not.toHaveBeenCalled();

    fireEvent.click(button("Ghép 1 hóa đơn"));
    await waitFor(() => expect(api.match.mock.calls[0][0]).toEqual([first]));
    // Ghép xong quay về danh sách và tải lại gợi ý.
    await waitFor(() => expect(api.suggestions).toHaveBeenCalledTimes(2));
    expect(await screen.findByTestId("match-row-1840")).toBeInTheDocument();
  });

  it("chưa có gợi ý thì tìm và tự chọn HĐ gốc", async () => {
    api.candidates.mockResolvedValue([matchInvoice("2999", 50_000)]);
    renderDrawer();
    fireEvent.click(
      (await row("3001")).getByRole("button", { name: "Chọn HĐ gốc 3001" }),
    );
    fireEvent.click(await screen.findByRole("button", { name: "Chọn 2999" }));
    expect((await row("3001")).getByText("Tự chọn")).toBeInTheDocument();
    fireEvent.click(button("Xem trước (2)"));
    await waitFor(() =>
      expect(api.preview.mock.calls[0][0]).toContainEqual({
        adjustingInvoiceId: "3001",
        originalInvoiceId: "2999",
        basis: "MANUAL",
      }),
    );
  });

  it("chạy thử có lỗi thì khóa nút ghép", async () => {
    api.preview.mockResolvedValue({
      ...result,
      balances: [],
      issues: [
        {
          code: "OVER_ORIGINAL",
          severity: "error",
          message: "Tổng giảm vượt giá trị hóa đơn gốc",
          ref: null,
          rowNumber: null,
        },
      ],
    });
    renderDrawer();
    await row("1840");
    fireEvent.click(button("Xem trước (1)"));
    expect(await screen.findByText(/vượt giá trị/)).toBeInTheDocument();
    expect(button("Ghép 1 hóa đơn")).toBeDisabled();
    fireEvent.click(button("Quay lại"));
    expect(await screen.findByTestId("match-row-1840")).toBeInTheDocument();
  });

  it("không còn gì cần ghép thì nói rõ", async () => {
    api.suggestions.mockResolvedValue([]);
    renderDrawer();
    expect(await screen.findByText(/Không còn hóa đơn/)).toBeInTheDocument();
    expect(button("Xem trước (0)")).toBeDisabled();
  });
});
