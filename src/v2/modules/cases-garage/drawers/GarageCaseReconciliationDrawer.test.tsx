import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const port = vi.hoisted(() => ({
  queryKey: ["garage-recon-test"],
  textScope: "v2.garageCaseReconciliation",
  exportFile: vi.fn(),
  preview: vi.fn(),
  apply: vi.fn(),
  history: vi.fn(),
  downloadFile: vi.fn(),
  revert: vi.fn(),
  onDataChanged: vi.fn(),
}));
vi.mock("../hooks/useGarageCaseReconciliationPort", () => ({
  GARAGE_RECON_TEXT_SCOPE: "v2.garageCaseReconciliation",
  useGarageCaseReconciliationPort: () => port,
}));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => true,
}));

import "../garageCaseReconciliation.locale";
import { GarageCaseReconciliationDrawer } from "./GarageCaseReconciliationDrawer";

const renderDrawer = (target: { caseId?: string; caseCode?: string } | null) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <GarageCaseReconciliationDrawer target={target} onClose={vi.fn()} />
    </QueryClientProvider>,
  );

const change = (id: string, kind: "CREATE" | "MISMATCH" | "LINK_ADD") => ({
  id,
  kind,
  entityCode: "GR-PDV-1",
  linkCode:
    kind === "CREATE"
      ? "Thu 100.000 · Tiền mặt"
      : kind === "LINK_ADD"
        ? "Hóa đơn 1C26TAA 123"
        : "PT-1",
  field:
    kind === "MISMATCH" ? "amount" : kind === "LINK_ADD" ? "invoice" : null,
  before: null,
  after: "100000.00",
  current: null,
  beforeLabel: null,
  afterLabel: "100.000",
  currentLabel: null,
  conflict: false,
  selectable: kind !== "MISMATCH",
});

describe("GarageCaseReconciliationDrawer", () => {
  it("đang đóng thì không tải lịch sử", () => {
    renderDrawer(null);
    expect(port.history).not.toHaveBeenCalled();
  });

  it("một PDV: tiêu đề có mã, ẩn khoảng ngày", async () => {
    port.history.mockResolvedValue({
      items: [],
      pagination: { page: 1, totalPages: 0, total: 0 },
    });
    renderDrawer({ caseId: "c1", caseCode: "GR-PDV-1" });
    expect(
      screen.getAllByText("Đối chiếu thu chi GR-PDV-1").length,
    ).toBeGreaterThan(0);
    expect(screen.queryByText("Kỳ phiếu dịch vụ")).toBeNull();
  });

  it("xem trước: tạo phiếu và gắn chứng từ được chọn, dòng lệch chỉ xem, nút Áp dụng N dòng mở xác nhận", async () => {
    port.history.mockResolvedValue({
      items: [],
      pagination: { page: 1, totalPages: 0, total: 0 },
    });
    port.preview.mockResolvedValue({
      batchId: "b1",
      errors: [],
      changes: [
        change("a", "CREATE"),
        change("b", "MISMATCH"),
        change("c", "LINK_ADD"),
      ],
    });
    renderDrawer({});
    const input = document.querySelector('input[type="file"]')!;
    fireEvent.change(input, {
      target: { files: [new File(["x"], "doi-chieu.xlsx")] },
    });
    const apply = () =>
      screen.queryByRole("button", { name: /Áp dụng 2 dòng/ });
    await waitFor(() => expect(apply()).toBeEnabled());
    expect(screen.getAllByText("Chỉ xem").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Gắn chứng từ").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Hóa đơn 1C26TAA 123").length).toBeGreaterThan(
      0,
    );
    fireEvent.click(apply()!);
    expect(
      screen.getAllByText("Áp dụng file đối chiếu").length,
    ).toBeGreaterThan(0);
    expect(port.apply).not.toHaveBeenCalled();
  });
});
