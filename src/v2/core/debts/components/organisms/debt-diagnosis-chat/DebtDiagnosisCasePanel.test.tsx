import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "../../../debts.locale";
import {
  DebtDiagnosisCasePanel,
  type DebtDiagnosisCasePanelProps,
} from "./DebtDiagnosisCasePanel";
import { diagnosisAnswer } from "./debtDiagnosis.fixtures";

const api = { ask: vi.fn(), confirm: vi.fn(), removeConfirmation: vi.fn() };
const show = (
  onCreateReceipt?: DebtDiagnosisCasePanelProps["onCreateReceipt"],
) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <DebtDiagnosisCasePanel
        api={api}
        caseId="c1"
        caseCode="PDV-0001"
        onCreateReceipt={onCreateReceipt}
      />
    </QueryClientProvider>,
  );

describe("DebtDiagnosisCasePanel", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    api.ask.mockResolvedValue(diagnosisAnswer());
    api.confirm.mockResolvedValue(undefined);
  });

  it("hỏi theo id phiếu; xác nhận dòng tiền xong thì kiểm tra lại", async () => {
    show();
    fireEvent.click(
      await screen.findByRole("button", { name: /Đúng là tiền trả/ }),
    );
    await waitFor(() => expect(api.ask).toHaveBeenCalledTimes(2));
    expect(api.ask).toHaveBeenCalledWith("PDV-0001", "c1");
    expect(api.confirm).toHaveBeenCalledWith({
      caseId: "c1",
      managementId: "l1",
      party: "CUSTOMER",
    });
  });

  it("lập phiếu thu xong thì kiểm tra lại", async () => {
    const create = vi.fn();
    show(create);
    fireEvent.click(
      await screen.findByRole("button", { name: "Tạo phiếu thu" }),
    );
    act(() => create.mock.calls[0][1]());
    await waitFor(() => expect(api.ask).toHaveBeenCalledTimes(2));
  });

  it("phiếu không có công nợ thì không hiện bảng kiểm; lỗi thì báo", async () => {
    api.ask.mockResolvedValue({ type: "NOT_FOUND" });
    const { unmount } = show();
    await waitFor(() => expect(screen.queryByText("Đang kiểm tra")).toBeNull());
    expect(screen.queryByTestId(/debt-diagnosis-case-/)).toBeNull();
    unmount();
    api.ask.mockRejectedValue({ response: { data: { message: "Lỗi thử" } } });
    show();
    expect(await screen.findByText("Lỗi thử")).toBeDefined();
  });
});
