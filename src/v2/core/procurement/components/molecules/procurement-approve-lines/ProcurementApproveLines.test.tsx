import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ProcurementApi } from "../../../procurement.types";
import { ProcurementApproveLines } from "./ProcurementApproveLines";

const show = (lines: unknown[]) => {
  const api = {
    get: vi.fn().mockResolvedValue({ lines }),
  } as unknown as ProcurementApi<unknown>;
  render(
    <QueryClientProvider client={new QueryClient()}>
      <ProcurementApproveLines documentId="r1" api={api} queryKey="pr" />
    </QueryClientProvider>,
  );
};

describe("ProcurementApproveLines", () => {
  it("mỗi dòng một bullet: tên, số lượng, thành tiền; thiếu giá hiện —", async () => {
    show([
      { itemName: "Lọc gió", qtyRequested: "2.000", estUnitPrice: "100" },
      { itemName: "Dầu máy", qtyRequested: "1", estUnitPrice: null },
    ]);
    const items = await screen.findAllByRole("listitem");
    expect(items[0]).toHaveTextContent(/Lọc gió · SL 2 · 200/);
    expect(items[1]).toHaveTextContent("Dầu máy · SL 1 · —");
  });

  it("không có dòng", async () => {
    show([]);
    expect(await screen.findByText("Chưa có dòng hàng")).toBeInTheDocument();
  });
});
