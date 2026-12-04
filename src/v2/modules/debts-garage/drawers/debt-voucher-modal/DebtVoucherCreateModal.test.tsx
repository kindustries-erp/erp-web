import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const voucherApi = vi.hoisted(() => ({ create: vi.fn() }));
vi.mock("../../api/debtsGarageVoucherApi", async (orig) => {
  const actual = await orig<typeof import("../../api/debtsGarageVoucherApi")>();
  return { ...actual, debtsGarageVoucherApi: voucherApi };
});

import { DebtVoucherCreateModal } from "./DebtVoucherCreateModal";

const context = {
  caseCode: "PSC-0001",
  licensePlate: "30A12345",
  customerName: "Khách mẫu A",
  outstanding: 7_000_000,
};

const renderModal = (onClose = vi.fn()) => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const invalidate = vi.spyOn(client, "invalidateQueries");
  render(
    <QueryClientProvider client={client}>
      <DebtVoucherCreateModal caseId="c1" context={context} onClose={onClose} />
    </QueryClientProvider>,
  );
  return { onClose, invalidate };
};

describe("DebtVoucherCreateModal", () => {
  beforeEach(() => vi.clearAllMocks());

  it("lưu phiếu thu điền sẵn cho đúng vụ việc, tải lại công nợ rồi đóng", async () => {
    voucherApi.create.mockResolvedValue({ id: "v1", voucherCode: "PT-001" });
    const { onClose, invalidate } = renderModal();
    expect(screen.getByText("PSC-0001 · 30A12345")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("debt-voucher-save"));
    await waitFor(() =>
      expect(voucherApi.create).toHaveBeenCalledWith(
        expect.objectContaining({
          caseId: "c1",
          voucherType: "RECEIPT",
          amount: 7_000_000,
          partnerName: "Khách mẫu A",
        }),
      ),
    );
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(invalidate).toHaveBeenCalledWith({
      queryKey: ["v2", "debts-garage"],
    });
  });

  it("API từ chối thì giữ modal và hiện lỗi", async () => {
    voucherApi.create.mockRejectedValue({
      response: { status: 400, data: { message: "Số tiền vượt còn nợ" } },
    });
    const { onClose } = renderModal();
    fireEvent.click(screen.getByTestId("debt-voucher-save"));
    expect(await screen.findByText(/Số tiền vượt còn nợ/)).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });
});
