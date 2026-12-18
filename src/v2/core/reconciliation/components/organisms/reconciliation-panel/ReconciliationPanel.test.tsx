import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { ReconciliationPort } from "../../../domain/types/reconciliation.types";
import { REVIEW_MOCK } from "../reconciliation-review-drawer/ReconciliationReviewDrawer.mock";
import { ReconciliationPanel } from "./ReconciliationPanel";
import { useReconciliationPanel } from "./ReconciliationPanel.hook";

const change = {
  id: "c1",
  kind: "LINK_ADD" as const,
  entityCode: "BNK-1",
  linkCode: "C26T-1",
  field: null,
  before: "0.00",
  after: "1000.00",
  current: "0.00",
  beforeLabel: null,
  afterLabel: null,
  currentLabel: null,
  conflict: false,
};

function setup(canUpdate = true, withReview = false) {
  const port: ReconciliationPort = {
    queryKey: ["test"],
    exportFile: vi.fn(async () => undefined),
    preview: vi.fn(async () => ({
      batchId: "b1",
      changes: [change],
      errors: [{ rowNumber: 4, message: "Sai cột khóa" }],
      ...(withReview ? { review: REVIEW_MOCK } : {}),
    })),
    apply: vi.fn(async () => ({ applied: 1 })),
    history: vi.fn(async () => ({
      items: [],
      pagination: { page: 1, totalPages: 0, total: 0 },
    })),
    downloadFile: vi.fn(async () => undefined),
    revert: vi.fn(async () => ({ revertable: [], skipped: [] })),
    onDataChanged: vi.fn(),
  };
  // Khung như drawer: giữ state và đặt nút áp dụng bên ngoài panel.
  const Harness = () => {
    const state = useReconciliationPanel(port);
    return (
      <>
        <ReconciliationPanel
          state={state}
          canUpdate={canUpdate}
          accounts={[]}
          defaultFrom="2026-01-01"
          defaultTo="2026-01-31"
          reviewView={withReview ? { rowColumns: [] } : undefined}
        />
        {state.canApply && (
          <button type="button" onClick={() => state.setConfirming(true)}>
            footer {state.selected.length}
          </button>
        )}
      </>
    );
  };
  const view = render(
    <QueryClientProvider client={new QueryClient()}>
      <Harness />
    </QueryClientProvider>,
  );
  return { port, view };
}

describe("ReconciliationPanel", () => {
  it("upload, xem lỗi, xác nhận rồi mới áp", async () => {
    const { port, view } = setup();
    const input = view.container.querySelector('input[type="file"]')!;
    fireEvent.change(input, {
      target: { files: [new File(["x"], "doi-chieu.xlsx")] },
    });
    await screen.findByText(/Sai cột khóa/);
    expect(port.apply).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "footer 1" }));
    expect(port.apply).not.toHaveBeenCalled();
    const buttons = screen.getAllByRole("button", { name: /xác nhận/i });
    fireEvent.click(buttons[buttons.length - 1]);
    await waitFor(() => expect(port.apply).toHaveBeenCalledWith("b1", ["c1"]));
    await waitFor(() => expect(port.onDataChanged).toHaveBeenCalled());
  });

  it("có review: tự mở drawer xem trước, footer không có nút áp; đóng rồi mở lại được", async () => {
    const { view } = setup(true, true);
    const input = view.container.querySelector('input[type="file"]')!;
    fireEvent.change(input, {
      target: { files: [new File(["x"], "doi-chieu.xlsx")] },
    });
    await screen.findByText("Xem trước file đối chiếu");
    expect(screen.getByText("doi-chieu.xlsx · 4 dòng")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /^footer/ })).toBeNull();
    fireEvent.click(screen.getAllByRole("button", { name: "Đóng" })[0]);
    await waitFor(() =>
      expect(screen.queryByText("Xem trước file đối chiếu")).toBeNull(),
    );
    fireEvent.click(
      screen.getByRole("button", { name: /Xem trước và áp dụng/ }),
    );
    await screen.findByText("Xem trước file đối chiếu");
  });

  it("không có quyền sửa thì không có ô upload", () => {
    const { view } = setup(false);
    expect(view.container.querySelector('input[type="file"]')).toBeNull();
  });
});
