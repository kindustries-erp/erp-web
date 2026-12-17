import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const port = vi.hoisted(() => ({
  queryKey: ["recon-test"],
  exportFile: vi.fn(),
  preview: vi.fn(),
  apply: vi.fn(),
  history: vi.fn(),
  downloadFile: vi.fn(),
  revert: vi.fn(),
  onDataChanged: vi.fn(),
}));
vi.mock("./useCashflowReconciliationPort", () => ({
  useCashflowReconciliationPort: () => port,
}));
vi.mock("../../api/queries/useCashflowManagementQueries", () => ({
  useCashflowAccountRowsQuery: () => ({ data: [] }),
}));

import { CashflowReconciliationDrawer } from "./CashflowReconciliationDrawer";

const renderDrawer = (open: boolean) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <CashflowReconciliationDrawer
        open={open}
        sourceType="BANK"
        defaultAccountId={null}
        canUpdate
        onClose={vi.fn()}
      />
    </QueryClientProvider>,
  );

describe("CashflowReconciliationDrawer", () => {
  it("đang đóng thì không tải lịch sử", () => {
    renderDrawer(false);
    expect(port.history).not.toHaveBeenCalled();
  });

  it("xem trước xong mới có nút Áp dụng ở footer", async () => {
    port.history.mockResolvedValue({
      items: [],
      pagination: { page: 1, totalPages: 0, total: 0 },
    });
    port.preview.mockResolvedValue({
      batchId: "b1",
      errors: [],
      changes: [
        {
          id: "c1",
          kind: "LINK_ADD",
          entityCode: "BNK-1",
          linkCode: "C26T-1",
          field: null,
          before: "0.00",
          after: "1000.00",
          current: "0.00",
          conflict: false,
        },
      ],
    });
    renderDrawer(true);
    const apply = () =>
      screen.queryByRole("button", { name: /Áp dụng 1 thay đổi/ });
    expect(apply()).toBeNull();

    const input = document.querySelector('input[type="file"]')!;
    fireEvent.change(input, {
      target: { files: [new File(["x"], "doi-chieu.xlsx")] },
    });
    await waitFor(() => expect(apply()).toBeEnabled());
    fireEvent.click(apply()!);
    expect(
      screen.getAllByRole("button", { name: /xác nhận/i }).length,
    ).toBeGreaterThan(0);
    expect(port.apply).not.toHaveBeenCalled();
  });
});
