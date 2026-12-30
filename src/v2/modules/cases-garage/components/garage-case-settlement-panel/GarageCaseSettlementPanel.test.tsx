import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { GarageCaseSettlementState } from "@/v2/core/cases-garage";
import {
  caseSettlement,
  insurerLine,
  settlementResult,
  settlementStatement,
  unnettedLine,
} from "@/v2/core/cases-garage/components/garage-case-settlement/mocks/garageCaseSettlement.fixture";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import { caseDebtInvoicesApi } from "../../api/caseDebtInvoicesApi";
import { caseSettlementApi } from "../../api/caseSettlementApi";
import { GarageCaseSettlementPanel } from "./GarageCaseSettlementPanel";

vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: vi.fn(() => true),
}));
vi.mock("../../api/caseSettlementApi", () => ({
  caseSettlementApi: { statements: vi.fn(), settle: vi.fn(), release: vi.fn() },
}));
vi.mock("../../api/caseDebtInvoicesApi", () => ({
  caseDebtInvoicesApi: { candidates: vi.fn() },
}));
vi.mock("../../api/queries/useCaseDetailQueries", () => ({
  useCaseSettlementsQuery: () => ({
    data: { items: [{ id: "st", cashflowVoucherId: "v-12" }] },
  }),
  useCaseLinkedInvoicesQuery: () => ({ data: { items: [] } }),
}));

const api = vi.mocked(caseSettlementApi);
const page = <T,>(items: T[]) => ({
  items,
  pagination: { page: 1, pageSize: 10, total: items.length, totalPages: 1 },
});

const setup = (data: GarageCaseSettlementState = caseSettlement()) => {
  const onOpenDocument = vi.fn();
  const InvoicePicker = ({ open }: { open: boolean }) =>
    open ? <p>chọn hóa đơn</p> : null;
  render(
    <QueryClientProvider client={new QueryClient()}>
      <GarageCaseSettlementPanel
        caseId="c1"
        query={{ data, error: null, isPending: false } as never}
        onOpenDocument={onOpenDocument}
        InvoicePicker={InvoicePicker}
      />
    </QueryClientProvider>,
  );
  return { onOpenDocument };
};

beforeEach(() => {
  vi.mocked(useV2HasPermission).mockReturnValue(true);
  api.statements.mockReset().mockResolvedValue(page([settlementStatement()]));
  api.settle.mockReset().mockResolvedValue(settlementResult());
  api.release.mockReset().mockResolvedValue(settlementResult());
  vi.mocked(caseDebtInvoicesApi.candidates).mockResolvedValue(page([]));
  useV2ToastStore.setState({ toasts: [] });
});

describe("GarageCaseSettlementPanel", () => {
  it("thu tiền: chọn sao kê, xem trước bằng chạy thử, lưu đúng lệnh đã xem", async () => {
    setup();
    fireEvent.click(screen.getByRole("button", { name: /^Thu tiền: Khách/ }));
    const save = await screen.findByRole("button", { name: "Lưu" });
    expect(save).toBeDisabled();
    expect(api.settle).not.toHaveBeenCalled();
    fireEvent.click(await screen.findByRole("radio", { name: /BNK-0711/ }));
    await waitFor(() => expect(save).toBeEnabled());
    const request = {
      debtId: "d-cus",
      payment: { kind: "STATEMENT", statementId: "b-711", amount: 3_500_000 },
      invoices: [{ invoiceId: "i-101", amount: 3_500_000 }],
    };
    expect(api.settle).toHaveBeenCalledExactlyOnceWith(request, true);
    fireEvent.click(save);
    await waitFor(() => expect(screen.queryByText("Đang tính")).toBeNull());
    await waitFor(() =>
      expect(api.settle).toHaveBeenLastCalledWith(request, false),
    );
    await waitFor(() =>
      expect(screen.queryByTestId("settlement-modal")).toBeNull(),
    );
  });

  it("đổi số tiền thì khóa Lưu tới khi chạy thử lại", async () => {
    setup();
    fireEvent.click(screen.getByRole("button", { name: /^Thu tiền: Khách/ }));
    fireEvent.click(await screen.findByRole("radio", { name: "Tiền mặt" }));
    const save = screen.getByRole("button", { name: "Lưu" });
    await waitFor(() => expect(save).toBeEnabled());
    const amount = screen.getByRole("textbox", { name: "Số tiền thu" });
    fireEvent.focus(amount);
    fireEvent.change(amount, { target: { value: "1000000" } });
    expect(save).toBeDisabled();
    await waitFor(() => expect(save).toBeEnabled());
    expect(api.settle.mock.lastCall?.[0].payment).toMatchObject({
      kind: "CASH",
      amount: 1_000_000,
    });
  });

  it("lưu lỗi thì giữ cửa sổ và báo câu của API", async () => {
    setup();
    fireEvent.click(screen.getByRole("button", { name: /^Thu tiền: Khách/ }));
    fireEvent.click(await screen.findByRole("radio", { name: "Tiền mặt" }));
    const save = screen.getByRole("button", { name: "Lưu" });
    await waitFor(() => expect(save).toBeEnabled());
    api.settle.mockRejectedValueOnce({
      response: { status: 400, data: { message: "Khoản đã thu đủ" } },
    });
    fireEvent.click(save);
    await waitFor(() =>
      expect(useV2ToastStore.getState().toasts[0]?.title).toBe(
        "Khoản đã thu đủ",
      ),
    );
    expect(screen.getByTestId("settlement-modal")).toBeInTheDocument();
  });

  it("hủy phiếu và gỡ hóa đơn gửi đúng lệnh gỡ", async () => {
    setup();
    const choose = (name: string) => {
      fireEvent.click(
        screen.getByRole("button", { name: /^Thao tác khác: Bảo hiểm/ }),
      );
      fireEvent.click(screen.getByRole("button", { name }));
    };
    choose("Hủy phiếu PT-0012");
    const dialog = within(await screen.findByRole("dialog"));
    const confirm = dialog.getByRole("button", { name: "Hủy phiếu" });
    await waitFor(() => expect(confirm).toBeEnabled());
    fireEvent.click(confirm);
    await waitFor(() =>
      expect(api.release).toHaveBeenLastCalledWith(
        { debtId: "d-ins", voucherId: "v-12", cancelVoucher: true },
        false,
      ),
    );
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    choose("Gỡ hóa đơn C26T-102");
    await waitFor(() =>
      expect(api.release).toHaveBeenLastCalledWith(
        { debtId: "d-ins", allocationIds: ["a-102"] },
        true,
      ),
    );
  });

  it("bấm mã phiếu thì mở chứng từ của phiếu dịch vụ", () => {
    const { onOpenDocument } = setup(
      caseSettlement({ lines: [insurerLine()] }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Xem PT-0012" }));
    expect(onOpenDocument).toHaveBeenCalledWith({
      kind: "settlement",
      record: expect.objectContaining({ id: "st" }),
    });
  });

  it("sao kê, hóa đơn ngoài danh sách của phiếu vẫn mở được chứng từ gốc", () => {
    const { onOpenDocument } = setup(
      caseSettlement({ lines: [unnettedLine()] }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Xem BNK-0720" }));
    fireEvent.click(screen.getByRole("button", { name: "Xem C26T-102" }));
    expect(onOpenDocument.mock.calls.map(([ref]) => ref)).toEqual([
      {
        kind: "node",
        node: expect.objectContaining({
          id: "b-720",
          docType: "BANK_TXN",
          metadata: { sourceType: "BANK" },
        }),
      },
      {
        kind: "node",
        node: expect.objectContaining({ id: "i-102", docType: "INVOICE" }),
      },
    ]);
  });

  it("phiếu xe ngoài chưa vào công nợ: gắn hóa đơn đầu ra tại chỗ, theo quyền", () => {
    const data = caseSettlement({ lines: [], needsOutInvoice: true });
    setup(data);
    fireEvent.click(screen.getByRole("button", { name: /Gắn hóa đơn đầu ra/ }));
    expect(screen.getByText("chọn hóa đơn")).toBeInTheDocument();
  });
});
