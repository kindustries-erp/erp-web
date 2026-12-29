import { describe, expect, it, vi, beforeEach } from "vitest";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const api = vi.hoisted(() => ({
  get: vi.fn(),
  allocations: vi.fn(),
  caseDebtLines: vi.fn(),
  create: vi.fn(),
  update: vi.fn(),
  duplicateCheck: vi.fn(),
}));
const search = vi.hoisted(() => vi.fn());
vi.mock("../../api/garageCashflowApi", async (orig) => {
  const actual = await orig<typeof import("../../api/garageCashflowApi")>();
  return {
    ...actual,
    garageCashflowApi: { ...actual.garageCashflowApi, ...api },
  };
});
vi.mock("../../api/garageCashflowAccountsApi", () => ({
  GARAGE_COMPANY_ACCOUNTS_URL: "",
  fetchGarageCompanyAccounts: vi.fn().mockResolvedValue([]),
}));
vi.mock("../../api/garageCashflowCaseLookupApi", () => ({
  garageCashflowCaseLookupApi: { search },
}));

import { flowOf } from "../../test/flowOf";
import { GarageCashflowDrawer } from "./GarageCashflowDrawer";
import { GarageCashflowDrawerMode as Mode } from "./GarageCashflowDrawer.type";

const cases = [
  {
    id: "c1",
    caseCode: "SC-001",
    licensePlate: "51A-1",
    customerName: "Khách A",
    revenue: 3000,
    receivableBalance: 800,
  },
  {
    id: "c2",
    caseCode: "SC-002",
    licensePlate: "51A-2",
    customerName: "Khách B",
    revenue: 1000,
    receivableBalance: 900,
  },
];

const receipt = {
  id: "v1",
  branchExternalId: null,
  voucherCode: "PT-001",
  voucherType: "RECEIPT",
  status: "PAID",
  transDate: "2026-12-05",
  amount: 1000,
  caseId: "c1",
  licensePlate: "51A-1",
  paymentMethod: "Tiền mặt",
  paymentContent: "Thu tiền sửa chữa",
  partnerName: "Khách A",
  payerType: "KH",
  note: null,
  source: "MANUAL",
  createdBy: null,
  isAutoExpected: false,
  createdAt: "2026-12-05T00:00:00Z",
  warnings: [],
  caseSplits: [
    {
      id: "s1",
      caseId: "c1",
      caseCode: "SC-001",
      licensePlate: "51A-1",
      amount: 600,
      revenue: 3000,
      receivableBalance: 200,
      payableBalance: 0,
    },
    {
      id: "s2",
      caseId: "c2",
      caseCode: "SC-002",
      licensePlate: "51A-2",
      amount: 400,
      revenue: 1000,
      receivableBalance: 500,
      payableBalance: 0,
    },
  ],
};

const renderDrawer = (mode: Mode, recordId?: string) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <GarageCashflowDrawer
        state={{ mode, recordId, voucherType: "RECEIPT" }}
        onClose={vi.fn()}
        onModeChange={vi.fn()}
        canUpdate
      />
    </QueryClientProvider>,
  );

const save = () =>
  userEvent.click(screen.getByRole("button", { name: "Lưu phiếu" }));
const party = (partyType: string, balance: number, voucherAmount = 0) => ({
  debtId: `${partyType}-${balance}`,
  direction: "RECEIVABLE",
  partyType,
  partyKey: "",
  partyCode: null,
  partyName: partyType === "INSURER" ? "Bảo hiểm mẫu" : "Khách A",
  originalAmount: 3000,
  settledAmount: 0,
  balance,
  voucherAmount,
});
const addCase = () =>
  userEvent.click(screen.getByRole("button", { name: "Thêm phiếu DV" }));
const row = (index: number) =>
  within(screen.getByTestId(`garage-voucher-case-split-row-${index}`));
const tick = async (index: number, name: string) =>
  userEvent.click(await row(index).findByRole("checkbox", { name }));
const amountOf = (index: number, name: string) =>
  row(index).getByRole("textbox", { name: `Số tiền cho ${name}` });
const total = () => screen.getByPlaceholderText("Nhập số tiền");
const other = () =>
  screen.getByRole("textbox", { name: "Khác, không thuộc phiếu DV nào" });
const typeAmount = (input: HTMLElement, value: string) => {
  fireEvent.focus(input);
  fireEvent.change(input, { target: { value } });
  fireEvent.blur(input);
};
const pickRow = async (index: number, code: string) => {
  const boxes = screen.getAllByRole("combobox", { name: "Phiếu dịch vụ" });
  await userEvent.click(boxes[index]);
  await userEvent.click(await screen.findByText(code));
};

describe("GarageCashflowDrawer: chọn khoản của phiếu DV", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    search.mockResolvedValue(cases);
    api.get.mockResolvedValue(receipt);
    api.allocations.mockResolvedValue([]);
    api.caseDebtLines.mockImplementation(async (id: string) =>
      id === "c1" ? [party("CUSTOMER", 800), party("INSURER", 2000)] : [],
    );
    const none = { items: [], total: 0 };
    api.duplicateCheck.mockResolvedValue({
      nearbyDate: none,
      sameCase: none,
      samePlate: none,
    });
    api.create.mockResolvedValue(flowOf({ ...receipt, voucherCode: "PT-002" }));
    api.update.mockResolvedValue(flowOf(receipt));
  });

  it("tick khoản thì số tiền phiếu tự cộng; gửi đúng khoản đã chọn", async () => {
    renderDrawer(Mode.CREATE);
    await addCase();
    await pickRow(0, "SC-001");
    await tick(0, "Khách hàng");
    expect(total()).toHaveValue("800");
    await tick(0, "Bảo hiểm");
    expect(total()).toHaveValue("2.800");
    typeAmount(amountOf(0, "Bảo hiểm"), "1200");
    expect(total()).toHaveValue("2.000");
    await save();
    await waitFor(() => expect(api.create).toHaveBeenCalled());
    const body = api.create.mock.calls[0][0];
    expect(body).toMatchObject({ amount: 2000, payerType: "KH" });
    expect(body.caseSplits).toEqual([
      {
        caseId: "c1",
        amount: 2000,
        debtLines: [
          { partyType: "CUSTOMER", partyKey: "", amount: 800 },
          { partyType: "INSURER", partyKey: "", amount: 1200 },
        ],
      },
    ]);
    expect(body).not.toHaveProperty("otherNote");
    expect(api.duplicateCheck).toHaveBeenCalledWith(
      expect.objectContaining({ caseId: "c1" }),
    );
  });

  it("chỉ tick bảo hiểm: bên trả, nội dung và đối tượng theo bảo hiểm", async () => {
    renderDrawer(Mode.CREATE);
    await addCase();
    await pickRow(0, "SC-001");
    expect(screen.getByDisplayValue("Khách A")).toBeInTheDocument();
    await tick(0, "Bảo hiểm");
    expect(screen.getByDisplayValue("Bảo hiểm mẫu")).toBeInTheDocument();
    await save();
    await waitFor(() => expect(api.create).toHaveBeenCalled());
    expect(api.create.mock.calls[0][0]).toMatchObject({
      amount: 2000,
      payerType: "BH",
      paymentContent: "3. BH thanh toán",
      partnerName: "Bảo hiểm mẫu",
    });
  });

  it("đã gõ số tiền: phần dư vào ô Khác, phải ghi lý do mới lưu được", async () => {
    renderDrawer(Mode.CREATE);
    typeAmount(total(), "1000");
    await addCase();
    await pickRow(0, "SC-001");
    await tick(0, "Khách hàng");
    expect(total()).toHaveValue("1.000");
    expect(other()).toHaveValue("200");
    await save();
    expect(
      await screen.findByText("Phần tiền Khác phải có lý do"),
    ).toBeInTheDocument();
    expect(api.create).not.toHaveBeenCalled();
    fireEvent.change(screen.getByRole("textbox", { name: "Lý do" }), {
      target: { value: "Phí gửi xe" },
    });
    await save();
    await waitFor(() => expect(api.create).toHaveBeenCalled());
    expect(api.create.mock.calls[0][0]).toMatchObject({
      amount: 1000,
      otherNote: "Phí gửi xe",
    });
  });

  it("chưa tick gì thì không lưu; thu quá số còn nợ thì báo Thu dư và gửi kèm đồng ý", async () => {
    renderDrawer(Mode.CREATE);
    await addCase();
    await pickRow(0, "SC-001");
    await row(0).findByRole("checkbox", { name: "Khách hàng" });
    typeAmount(other(), "100");
    await save();
    expect(await screen.findByText(/chưa chọn khoản nào/)).toBeInTheDocument();
    typeAmount(other(), "");
    await tick(0, "Khách hàng");
    typeAmount(amountOf(0, "Khách hàng"), "900");
    await save();
    await waitFor(() => expect(api.create).toHaveBeenCalled());
    expect(api.create.mock.calls[0][0].caseSplits[0].debtLines).toEqual([
      { partyType: "CUSTOMER", partyKey: "", amount: 900, acceptOver: true },
    ]);
  });

  it("người khác vừa thu khoản đó: lưu lỗi thì tải lại số còn nợ, lưu lần nữa mới ghi dư", async () => {
    api.create.mockRejectedValueOnce(new Error("Số tiền vượt số còn nợ"));
    renderDrawer(Mode.CREATE);
    await addCase();
    await pickRow(0, "SC-001");
    await tick(0, "Khách hàng");
    api.caseDebtLines.mockResolvedValue([party("CUSTOMER", 300)]);
    await save();
    expect(await screen.findByText(/Thu dư 500/)).toBeInTheDocument();
    expect(
      api.create.mock.calls[0][0].caseSplits[0].debtLines[0],
    ).not.toHaveProperty("acceptOver");
    await save();
    await waitFor(() => expect(api.create).toHaveBeenCalledTimes(2));
    expect(
      api.create.mock.calls[1][0].caseSplits[0].debtLines[0],
    ).toMatchObject({ amount: 800, acceptOver: true });
  });

  it("chỉ có Khác của phiếu này: bắt lý do rồi gửi, phiếu DV không trừ nợ", async () => {
    renderDrawer(Mode.CREATE);
    await addCase();
    await pickRow(0, "SC-001");
    await tick(0, "Khác của phiếu này");
    typeAmount(
      screen.getByRole("textbox", { name: "Số tiền khác của phiếu này" }),
      "200",
    );
    expect(total()).toHaveValue("200");
    await save();
    expect(
      await screen.findByText("Phần tiền Khác phải có lý do"),
    ).toBeInTheDocument();
    fireEvent.change(
      screen.getByRole("textbox", { name: "Lý do khác của phiếu này" }),
      { target: { value: "Gửi xe" } },
    );
    await save();
    await waitFor(() => expect(api.create).toHaveBeenCalled());
    const body = api.create.mock.calls[0][0];
    expect(body).toMatchObject({
      amount: 200,
      caseSplits: [
        { caseId: "c1", amount: 0, otherAmount: 200, otherNote: "Gửi xe" },
      ],
    });
    expect(body).not.toHaveProperty("otherNote");
  });

  it("phiếu DV chưa có công nợ: một ô thu trước, đi theo số tiền phiếu, không gửi khoản", async () => {
    renderDrawer(Mode.CREATE);
    typeAmount(total(), "1000");
    await addCase();
    await pickRow(0, "SC-002");
    const manual = await screen.findByRole("textbox", {
      name: "Thu trước cho phiếu này",
    });
    await waitFor(() => expect(manual).toHaveValue("1.000"));
    typeAmount(total(), "1500");
    expect(manual).toHaveValue("1.500");
    await save();
    await waitFor(() => expect(api.create).toHaveBeenCalled());
    expect(api.create.mock.calls[0][0].caseSplits).toEqual([
      { caseId: "c2", amount: 1500 },
    ]);
  });

  it("sửa: hiện cách đang chia; chưa đổi thì không gửi caseSplits", async () => {
    api.caseDebtLines.mockResolvedValue([
      party("CUSTOMER", 800, 250),
      party("INSURER", 2000, 350),
    ]);
    renderDrawer(Mode.EDIT, "v1");
    await waitFor(() => expect(amountOf(0, "Khách hàng")).toHaveValue("250"));
    expect(amountOf(0, "Bảo hiểm")).toHaveValue("350");
    await save();
    await waitFor(() => expect(api.update).toHaveBeenCalled());
    const body = api.update.mock.calls[0][1];
    expect(body).not.toHaveProperty("caseSplits");
    expect(body).not.toHaveProperty("otherNote");
  });

  it("sửa: vượt số tiền phiếu thì chặn; giảm khoản thì gửi khoản mới kèm lý do ô Khác", async () => {
    renderDrawer(Mode.EDIT, "v1");
    await waitFor(() => expect(amountOf(0, "Khách hàng")).toHaveValue("600"));
    typeAmount(amountOf(0, "Khách hàng"), "700");
    await save();
    expect(api.update).not.toHaveBeenCalled();
    expect(screen.getAllByText(/vượt số tiền phiếu/).length).toBeGreaterThan(0);
    typeAmount(amountOf(0, "Khách hàng"), "500");
    expect(other()).toHaveValue("100");
    fireEvent.change(screen.getByRole("textbox", { name: "Lý do" }), {
      target: { value: "Phí khác" },
    });
    await save();
    await waitFor(() => expect(api.update).toHaveBeenCalled());
    expect(api.update.mock.calls[0][1]).toMatchObject({
      otherNote: "Phí khác",
      caseSplits: [
        {
          caseId: "c1",
          amount: 500,
          debtLines: [{ partyType: "CUSTOMER", partyKey: "", amount: 500 }],
        },
        { caseId: "c2", amount: 400 },
      ],
    });
  });

  it("xem: liệt kê phiếu DV kèm số tiền", async () => {
    renderDrawer(Mode.VIEW, "v1");
    const list = await screen.findByTestId("garage-cashflow-case-splits");
    expect(list.textContent).toContain("SC-001 · 51A-1");
    expect(list.textContent).toContain("SC-002 · 51A-2");
  });

  it("xem: phần Khác của phiếu DV hiện dòng riêng kèm lý do", async () => {
    const [first] = receipt.caseSplits;
    api.get.mockResolvedValue({
      ...receipt,
      caseSplits: [
        { ...first, amount: 0, otherAmount: 1000, otherNote: "Gửi xe" },
      ],
    });
    renderDrawer(Mode.VIEW, "v1");
    const list = await screen.findByTestId("garage-cashflow-case-splits");
    expect(list).toHaveTextContent(/^SC-001 · 51A-1 · Khác: Gửi xe1\.000/);
  });

  it("ẩn field Biển số và dropdown phiếu 2 không bị lọc theo biển số phiếu 1", async () => {
    search.mockClear();
    renderDrawer(Mode.CREATE);
    expect(
      screen.queryByPlaceholderText("Biển số xe (không bắt buộc)"),
    ).toBeNull();
    fireEvent.change(screen.getByPlaceholderText("Nhập số tiền"), {
      target: { value: "1000" },
    });
    await userEvent.click(
      screen.getByRole("button", { name: "Thêm phiếu DV" }),
    );
    await pickRow(0, "SC-001");
    await userEvent.click(
      screen.getByRole("button", { name: "Thêm phiếu DV" }),
    );
    const triggers = screen.getAllByRole("combobox", { name: "Phiếu dịch vụ" });
    await userEvent.click(triggers[1]);
    expect(await screen.findByText("SC-002")).toBeInTheDocument();
    expect(search).not.toHaveBeenCalledWith("51A-1");
  });
});
