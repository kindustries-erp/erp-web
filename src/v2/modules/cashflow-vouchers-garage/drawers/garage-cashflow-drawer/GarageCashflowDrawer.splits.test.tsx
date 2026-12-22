import { describe, expect, it, vi, beforeEach } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const api = vi.hoisted(() => ({
  get: vi.fn(),
  allocations: vi.fn(),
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
const amountInputs = () =>
  screen.getAllByRole("textbox", { name: "Số tiền cấn" });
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

describe("GarageCashflowDrawer: cấn trừ nhiều phiếu DV", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    search.mockResolvedValue(cases);
    api.get.mockResolvedValue(receipt);
    api.allocations.mockResolvedValue([]);
    const none = { items: [], total: 0 };
    api.duplicateCheck.mockResolvedValue({
      nearbyDate: none,
      sameCase: none,
      samePlate: none,
    });
    api.create.mockResolvedValue(flowOf({ ...receipt, voucherCode: "PT-002" }));
    api.update.mockResolvedValue(flowOf(receipt));
  });

  it("tạo: chọn 2 phiếu DV, chia đều rồi theo doanh thu, lưu gửi caseSplits", async () => {
    renderDrawer(Mode.CREATE);
    fireEvent.change(screen.getByPlaceholderText("Nhập số tiền"), {
      target: { value: "1000" },
    });
    await userEvent.click(
      screen.getByRole("button", { name: "Thêm phiếu DV" }),
    );
    await pickRow(0, "SC-001");
    // Dòng đầu nhận phần chưa chia = 1000; dòng sau gợi ý = 0 → để trống.
    await userEvent.click(
      screen.getByRole("button", { name: "Thêm phiếu DV" }),
    );
    await pickRow(1, "SC-002");
    await userEvent.click(screen.getByRole("button", { name: "Chia đều" }));
    await userEvent.click(
      screen.getByRole("button", { name: "Theo tỷ trọng doanh thu" }),
    );
    await save();
    await waitFor(() => expect(api.create).toHaveBeenCalled());
    const body = api.create.mock.calls[0][0];
    expect(body.caseSplits).toEqual([
      { caseId: "c1", amount: 750 },
      { caseId: "c2", amount: 250 },
    ]);
    expect(body.caseId).toBeUndefined();
    expect(body.licensePlate).toBe("51A-1");
    expect(api.duplicateCheck).toHaveBeenCalledWith(
      expect.objectContaining({ caseId: "c1" }),
    );
  });

  it("một dòng đi theo số tiền phiếu", async () => {
    renderDrawer(Mode.CREATE);
    const total = screen.getByPlaceholderText("Nhập số tiền");
    fireEvent.change(total, { target: { value: "1000" } });
    await userEvent.click(
      screen.getByRole("button", { name: "Thêm phiếu DV" }),
    );
    await pickRow(0, "SC-001");
    fireEvent.change(total, { target: { value: "1500" } });
    await save();
    await waitFor(() => expect(api.create).toHaveBeenCalled());
    expect(api.create.mock.calls[0][0].caseSplits).toEqual([
      { caseId: "c1", amount: 1500 },
    ]);
  });

  it("sửa: hiện dòng chia; chưa đổi thì không gửi caseSplits", async () => {
    renderDrawer(Mode.EDIT, "v1");
    await waitFor(() => expect(amountInputs()).toHaveLength(2));
    await save();
    await waitFor(() => expect(api.update).toHaveBeenCalled());
    expect(api.update.mock.calls[0][1]).not.toHaveProperty("caseSplits");
  });

  it("sửa: tổng vượt số tiền phiếu thì chặn lưu và báo đỏ; sửa tay đúng thì gửi số đã sửa", async () => {
    renderDrawer(Mode.EDIT, "v1");
    await waitFor(() => expect(amountInputs()).toHaveLength(2));
    typeAmount(amountInputs()[1], "900");
    await save();
    expect(api.update).not.toHaveBeenCalled();
    expect(
      screen.getAllByText(/Tổng cấn trừ vượt số tiền phiếu/).length,
    ).toBeGreaterThan(0);
    typeAmount(amountInputs()[1], "350");
    await save();
    expect(
      await screen.findByText("Xác nhận phần tiền chưa cấn trừ hết"),
    ).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: "Quay lại chỉnh sửa" }),
    );
    expect(api.update).not.toHaveBeenCalled();

    await save();
    await userEvent.click(
      await screen.findByRole("button", { name: "Vẫn lưu phiếu" }),
    );
    await waitFor(() => expect(api.update).toHaveBeenCalled());
    expect(api.update.mock.calls[0][1].caseSplits).toEqual([
      { caseId: "c1", amount: 600 },
      { caseId: "c2", amount: 350 },
    ]);
  });

  it("xem: liệt kê phiếu DV kèm số tiền", async () => {
    renderDrawer(Mode.VIEW, "v1");
    const list = await screen.findByTestId("garage-cashflow-case-splits");
    expect(list.textContent).toContain("SC-001 · 51A-1");
    expect(list.textContent).toContain("SC-002 · 51A-2");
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
