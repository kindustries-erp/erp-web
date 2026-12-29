import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { debtGroupRow } from "../../test/debtsGarage.fixtures";

const api = vi.hoisted(() => ({ cases: vi.fn() }));
vi.mock("../../api/debtsGarageApi", async (orig) => {
  const actual = await orig<typeof import("../../api/debtsGarageApi")>();
  return { ...actual, debtsGarageApi: { ...actual.debtsGarageApi, ...api } };
});
const perms = vi.hoisted(() => ({
  list: [{ collection: "garage_cashflow", actions: ["read", "create"] }],
}));
// Factory không import module khác (tránh vòng import với authStore làm treo vitest)
vi.mock("@/modules/auth/domain/authStore", () => ({
  useAuthStore: (selector?: (s: object) => unknown) => {
    const state = { effectivePermissions: perms.list, accessToken: "token" };
    return selector ? selector(state) : state;
  },
}));
vi.mock("@/v2/shared/hooks/useViewport", () => ({
  useViewport: () => ({ isMobile: false, isDesktop: true, isTablet: false }),
}));

import { DebtGroupDrawer } from "./DebtGroupDrawer";

const caseRow = {
  ...debtGroupRow(),
  caseCount: 1,
  caseId: "c1",
  caseCode: "PSC-0001",
  statusName: "Hoàn thành",
  licensePlate: "30A12345",
  customerName: "Khách mẫu A",
};
const party = {
  ...debtGroupRow(),
  groupBy: "party" as const,
  groupKey: "CUSTOMER|KH1",
  groupLabel: "Khách mẫu A",
  partyType: "CUSTOMER",
};

const onOpenVoucher = vi.fn();
const onAskWhyOwed = vi.fn();
const renderDrawer = (
  direction: "RECEIVABLE" | "PAYABLE" = "RECEIVABLE",
  groupBy: "vehicle" | "customer" | "month" = "vehicle",
) =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <DebtGroupDrawer
        onOpenVoucher={onOpenVoucher}
        onAskWhyOwed={onAskWhyOwed}
        group={{
          direction,
          groupBy,
          groupKey: "30A12345",
          label: "30A12345",
        }}
        onClose={vi.fn()}
      />
    </QueryClientProvider>,
  );

describe("DebtGroupDrawer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.cases.mockImplementation((direction: string) =>
      Promise.resolve(
        direction === "RECEIVABLE"
          ? {
              items: [caseRow],
              total: 1,
              summaries: {
                balanceAmount: {
                  total: 10_000_000,
                  pageSubtotal: 10_000_000,
                  cumulative: 10_000_000,
                },
              },
              extra: { group: debtGroupRow(), breakdown: [party] },
            }
          : { items: [], total: 0, extra: null },
      ),
    );
  });

  it("nút Vì sao còn nợ gửi biển số sang chat", async () => {
    renderDrawer();
    fireEvent.click(await screen.findByTestId("debt-group-ask-why"));
    expect(onAskWhyOwed).toHaveBeenCalledWith("30A12345");
  });

  it("xem theo khách thì không có nút Vì sao còn nợ (chat chỉ nhận biển số)", async () => {
    renderDrawer("RECEIVABLE", "customer");
    await waitFor(() => expect(api.cases).toHaveBeenCalled());
    await screen.findAllByText(/10.000.000/);
    expect(screen.queryByTestId("debt-group-ask-why")).toBeNull();
  });

  it("tải cả hai chiều cùng groupKey theo xe; thẻ thu/trả/chênh lệch", async () => {
    renderDrawer();
    await waitFor(() => expect(api.cases).toHaveBeenCalledTimes(2));
    for (const d of ["RECEIVABLE", "PAYABLE"]) {
      expect(api.cases).toHaveBeenCalledWith(
        d,
        "30A12345",
        expect.objectContaining({
          page: 1,
          summaryKeys: expect.arrayContaining(["balanceAmount"]),
        }),
        { groupBy: "vehicle" },
      );
    }
    expect(await screen.findByText("PSC-0001")).toBeInTheDocument();
    const cards = screen.getByTestId("debt-group-drawer");
    expect(cards).toHaveTextContent("Còn phải thu");
    expect(cards).toHaveTextContent("10.000.000 đ");
    expect(cards).toHaveTextContent("0 đ");
  });

  it("theo tháng: chỉ tải phải thu, mặc định phiếu chưa thanh toán, đổi được sang Tất cả", async () => {
    renderDrawer("RECEIVABLE", "month");
    await screen.findByText("PSC-0001");
    expect(api.cases).toHaveBeenCalledTimes(1);
    expect(api.cases).toHaveBeenLastCalledWith(
      "RECEIVABLE",
      "30A12345",
      expect.objectContaining({ page: 1 }),
      { groupBy: "month", scope: "outstanding" },
    );
    expect(screen.queryByTestId("debt-group-tab-PAYABLE")).toBeNull();
    expect(screen.queryByRole("tab", { name: /Phải trả/ })).toBeNull();
    const cards = screen.getByTestId("debt-group-drawer");
    expect(cards).toHaveTextContent("Tổng phải thu");
    expect(cards).toHaveTextContent("Đã thu");
    expect(cards).not.toHaveTextContent("Còn phải trả");

    fireEvent.click(screen.getByText("Chưa thanh toán"));
    fireEvent.click(await screen.findByText("Tất cả"));
    await waitFor(() =>
      expect(api.cases).toHaveBeenLastCalledWith(
        "RECEIVABLE",
        "30A12345",
        expect.objectContaining({ page: 1 }),
        { groupBy: "month", scope: "all" },
      ),
    );
  });

  it("mở từ phải trả thì vào tab Phải trả; chiều không có nợ hiện bảng rỗng", async () => {
    renderDrawer("PAYABLE");
    expect(
      await screen.findByTestId("debt-group-tab-PAYABLE"),
    ).toBeInTheDocument();
    expect(
      await screen.findByText("Không có công nợ ở chiều này"),
    ).toBeInTheDocument();
  });

  it("tab Liên quan hiện bên công nợ của từng chiều", async () => {
    renderDrawer();
    await screen.findByText("PSC-0001");
    fireEvent.click(screen.getByRole("tab", { name: /Liên quan/ }));
    const related = await screen.findByTestId("debt-group-tab-related");
    expect(related).toHaveTextContent("Khách mẫu A");
    expect(related).toHaveTextContent("Nhà cung cấp, hoa hồng (phải trả)");
  });

  it("có quyền: phiếu còn nợ ở tab Phải thu có Tạo phiếu thu, mở drawer phiếu thu chi với phiếu chọn sẵn", async () => {
    onOpenVoucher.mockClear();
    renderDrawer();
    await screen.findByText("PSC-0001");
    fireEvent.click(
      screen.getAllByRole("button", { name: "Thao tác khác" })[0],
    );
    fireEvent.click(await screen.findByText("Tạo phiếu thu"));
    expect(onOpenVoucher).toHaveBeenCalledWith(
      expect.objectContaining({
        mode: "create",
        voucherType: "RECEIPT",
        preset: expect.objectContaining({
          licensePlate: "30A12345",
          case: expect.objectContaining({ id: "c1", caseCode: "PSC-0001" }),
        }),
      }),
    );
  });

  it("tab Phải trả: phiếu còn phải trả có Tạo phiếu chi, mở drawer phiếu chi với phiếu chọn sẵn và số tiền còn phải trả", async () => {
    onOpenVoucher.mockClear();
    // Chiều Phải trả có một phiếu còn 4.000.000 đ phải trả (mock mặc định chỉ có phải thu).
    const base = api.cases.getMockImplementation()!;
    api.cases.mockImplementation((direction: string, ...rest: unknown[]) =>
      direction === "PAYABLE"
        ? base("RECEIVABLE", ...rest).then((res: object) => ({
            ...res,
            items: [{ ...caseRow, balanceAmount: 4_000_000 }],
          }))
        : base(direction, ...rest),
    );
    renderDrawer("PAYABLE");
    await screen.findByText("PSC-0001");
    fireEvent.click(
      screen.getAllByRole("button", { name: "Thao tác khác" })[0],
    );
    fireEvent.click(await screen.findByText("Tạo phiếu chi"));
    expect(onOpenVoucher).toHaveBeenCalledTimes(1);
    expect(onOpenVoucher).toHaveBeenCalledWith({
      mode: "create",
      voucherType: "PAYMENT",
      preset: {
        licensePlate: "30A12345",
        case: {
          id: "c1",
          caseCode: "PSC-0001",
          licensePlate: "30A12345",
          customerName: "Khách mẫu A",
          receivableBalance: null,
          payableAmount: 12_000_000,
          remainingPayable: 4_000_000,
        },
        amount: 4_000_000,
      },
    });
  });

  it("không có quyền tạo phiếu thu chi thì không có nút", async () => {
    perms.list = [{ collection: "garage_cashflow", actions: ["read"] }];
    renderDrawer();
    await screen.findByText("PSC-0001");
    expect(screen.queryByRole("button", { name: "Thao tác khác" })).toBeNull();
    perms.list = [
      { collection: "garage_cashflow", actions: ["read", "create"] },
    ];
  });
});
