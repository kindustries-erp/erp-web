import { expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const api = vi.hoisted(() => ({ cancel: vi.fn() }));
vi.mock("../../api/garageCashflowApi", async (orig) => ({
  ...(await orig<typeof import("../../api/garageCashflowApi")>()),
  garageCashflowApi: api,
}));

import { debtOf, flowOf, nettingIssue } from "../../test/flowOf";
import { GarageCashflowCancelModal } from "./GarageCashflowCancelModal";

it("chạy thử trước, nói phần sẽ gỡ, xong mới cho xác nhận", async () => {
  const note = nettingIssue("Gỡ phần cấn sao kê A với hóa đơn B: 40 đ");
  let finish: (value: unknown) => void = () => undefined;
  api.cancel.mockReturnValue(new Promise((resolve) => (finish = resolve)));
  const onConfirm = vi.fn();
  render(
    <QueryClientProvider client={new QueryClient()}>
      <GarageCashflowCancelModal
        voucher={{ id: "v1", voucherCode: "PT-1" }}
        cancelling={false}
        onConfirm={onConfirm}
        onClose={vi.fn()}
      />
    </QueryClientProvider>,
  );
  const confirm = screen.getByRole("button", { name: "Hủy phiếu" });
  expect(confirm).toBeDisabled();
  finish({ ...flowOf(null, [debtOf("1", -40)]), issues: [note] });
  expect(await screen.findByText(note.message)).toBeInTheDocument();
  expect(api.cancel.mock.calls).toEqual([["v1", true]]);
  await waitFor(() => expect(confirm).toBeEnabled());
  fireEvent.click(confirm);
  expect(onConfirm).toHaveBeenCalled();
});
