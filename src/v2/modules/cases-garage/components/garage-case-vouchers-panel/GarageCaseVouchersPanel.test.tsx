import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import "@/v2/core/cases-garage";
import { useV2HasPermission } from "@/v2/shared/hooks/useV2HasPermission";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";
import {
  useCaseVouchersQuery,
  useCreateCaseVoucherMutation,
} from "../../api/queries/useCaseVouchers";
import { GarageCaseVouchersPanel } from "./GarageCaseVouchersPanel";

vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: vi.fn(),
}));
vi.mock("../../api/queries/useCaseVouchers", () => ({
  useCaseVouchersQuery: vi.fn(),
  useCreateCaseVoucherMutation: vi.fn(),
}));

vi.mock(
  "@/v2/modules/cashflow-vouchers-garage/api/queries/useGarageCashflowPartnerSuggestions",
  () => ({
    useGarageCashflowPartnerSuggestions: () => ({
      partners: [],
      loading: false,
    }),
  }),
);

const can = vi.mocked(useV2HasPermission);
const list = vi.mocked(useCaseVouchersQuery);
const mutation = vi.mocked(useCreateCaseVoucherMutation);
const create = vi.fn();
type Callbacks = NonNullable<
  Parameters<typeof useCreateCaseVoucherMutation>[1]
>;
let callbacks: Callbacks = {};

const context = {
  caseCode: "SC-1",
  licensePlate: "30A-1",
  customerName: "Anh Minh",
  outstanding: 2_000_000,
};
const voucher = {
  id: "v1",
  voucherCode: "PT-01",
  voucherType: "RECEIPT",
  status: "PAID",
  transDate: "2026-12-01",
  amount: 500,
  payerType: "KH",
  partnerName: "Anh Minh",
};

const setList = (state: Record<string, unknown>) =>
  list.mockReturnValue(state as never);

beforeEach(() => {
  can.mockReturnValue(true);
  setList({ data: { items: [voucher] }, isPending: false, error: null });
  create.mockReset();
  mutation.mockImplementation((_caseId, cb) => {
    callbacks = cb ?? {};
    return { create, isSaving: false };
  });
  useV2ToastStore.setState({ toasts: [] });
});

describe("GarageCaseVouchersPanel", () => {
  it("hiện phiếu của phiếu dịch vụ; có quyền thì có nút tạo", () => {
    render(<GarageCaseVouchersPanel caseId="c1" context={context} />);
    expect(list).toHaveBeenCalledWith("c1");
    expect(screen.getByText("PT-01")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Tạo phiếu thu\/chi/ }),
    ).toBeInTheDocument();
  });

  it("có danh sách khoản: thu gọn, bỏ phiếu đã hiện, giữ phiếu có phần không trừ nợ", () => {
    const share = { amount: 400, otherAmount: 100, otherNote: "Phí gửi xe" };
    setList({
      data: {
        items: [
          voucher,
          { ...voucher, id: "v2", voucherCode: "PT-02" },
          { ...voucher, id: "v3", voucherCode: "PT-03", caseShare: share },
        ],
      },
      isPending: false,
      error: null,
    });
    render(
      <GarageCaseVouchersPanel
        caseId="c1"
        context={context}
        settledVoucherIds={new Set(["v1", "v3"])}
      />,
    );
    expect(
      screen.getByRole("button", { name: /Tạo phiếu thu\/chi/ }),
    ).toBeInTheDocument();
    if (!screen.queryByText("PT-02"))
      fireEvent.click(screen.getByText("Phiếu thu chi khác"));
    expect(screen.getByText("PT-02")).toBeInTheDocument();
    expect(screen.getByText("PT-03")).toBeInTheDocument();
    expect(screen.queryByText("PT-01")).toBeNull();
  });

  it("không có quyền hoặc chưa có phiếu dịch vụ thì không có nút", () => {
    can.mockReturnValue(false);
    const { rerender } = render(
      <GarageCaseVouchersPanel caseId="c1" context={context} />,
    );
    expect(
      screen.queryByRole("button", { name: /Tạo phiếu thu\/chi/ }),
    ).not.toBeInTheDocument();
    can.mockReturnValue(true);
    rerender(<GarageCaseVouchersPanel caseId="c1" />);
    expect(
      screen.queryByRole("button", { name: /Tạo phiếu thu\/chi/ }),
    ).not.toBeInTheDocument();
  });

  it("có danh sách khoản: nút Khoản khác, chỉ lập phiếu chi không trừ nợ", () => {
    render(
      <GarageCaseVouchersPanel
        caseId="c1"
        context={context}
        scope={{ canReceive: false, hiddenContents: ["13. Khác"] }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Khoản khác" }));
    expect(
      screen.getByText(/chỉ lập phiếu chi không trừ công nợ/),
    ).toBeInTheDocument();
    expect(screen.queryByRole("radio", { name: /^Thu/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Lưu phiếu" }));
    expect(create).not.toHaveBeenCalled();
    expect(screen.getAllByText("Bắt buộc nhập")).toHaveLength(2);
  });

  it("xe chưa hoàn thành: vẫn thu tạm ứng được ở Khoản khác", () => {
    render(
      <GarageCaseVouchersPanel
        caseId="c1"
        context={context}
        scope={{ canReceive: true, hiddenContents: [] }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Khoản khác" }));
    expect(screen.getByRole("radio", { name: /^Thu/ })).toBeChecked();
    expect(screen.queryByText(/chỉ lập phiếu chi/)).toBeNull();
  });

  it("đang tải thì chưa hiện; lỗi tải thì báo lỗi", () => {
    setList({ data: undefined, isPending: true, error: null });
    const { container, rerender } = render(
      <GarageCaseVouchersPanel caseId="c1" context={context} />,
    );
    expect(container).toBeEmptyDOMElement();
    setList({ data: undefined, isPending: false, error: new Error("x") });
    rerender(<GarageCaseVouchersPanel caseId="c1" context={context} />);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Không tải được phiếu thu chi",
    );
  });

  it("tạo: form điền sẵn, lỗi nhập thì không gửi, lưu xong báo và đóng", async () => {
    render(<GarageCaseVouchersPanel caseId="c1" context={context} />);
    fireEvent.click(screen.getByRole("button", { name: /Tạo phiếu thu\/chi/ }));
    expect(screen.getByText("Tạo phiếu thu chi")).toBeInTheDocument();
    expect(mutation).toHaveBeenCalledWith("c1", expect.any(Object));

    fireEvent.click(screen.getByRole("radio", { name: /^Chi/ }));
    fireEvent.click(screen.getByRole("button", { name: "Lưu phiếu" }));
    expect(create).not.toHaveBeenCalled();
    // Phiếu chi chưa có số tiền và chưa chọn nội dung.
    expect(screen.getAllByText("Bắt buộc nhập")).toHaveLength(2);

    fireEvent.click(screen.getByRole("radio", { name: /^Thu/ }));
    fireEvent.click(screen.getByRole("button", { name: "Lưu phiếu" }));
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        voucherType: "RECEIPT",
        amount: 2_000_000,
        payerType: "KH",
        paymentMethod: "Chuyển khoản",
        partnerName: "Anh Minh",
        paymentContent: "1. KH thanh toán",
      }),
    );

    callbacks.onCreated?.({ voucherCode: "PT-02" } as never, [], []);
    await waitFor(() =>
      expect(screen.queryByText("Tạo phiếu thu chi")).not.toBeInTheDocument(),
    );
    expect(useV2ToastStore.getState().toasts[0]?.title).toBe(
      "Đã tạo phiếu PT-02",
    );
  });

  it("phiếu làm đổi công nợ thì hiện số dư, đóng xong mới thoát", async () => {
    render(<GarageCaseVouchersPanel caseId="c1" context={context} />);
    fireEvent.click(screen.getByRole("button", { name: /Tạo phiếu thu\/chi/ }));
    act(() =>
      callbacks.onCreated?.(
        { voucherCode: "PT-03" } as never,
        [
          {
            ref: { type: "DEBT_GARAGE", id: "d1", code: "SC-1 - Anh Minh" },
            total: 100,
            used: 0,
            adding: 40,
            remaining: 60,
          },
        ],
        [],
      ),
    );
    expect(
      await screen.findByTestId("garage-voucher-balances"),
    ).toHaveTextContent("SC-1 - Anh Minh");
    fireEvent.click(screen.getByText("Đóng"));
    await waitFor(() =>
      expect(screen.queryByTestId("garage-voucher-balances")).toBeNull(),
    );
    expect(screen.queryByText("Tạo phiếu thu chi")).not.toBeInTheDocument();
  });

  it("API báo lỗi thì giữ form và hiện lỗi", async () => {
    render(<GarageCaseVouchersPanel caseId="c1" context={context} />);
    fireEvent.click(screen.getByRole("button", { name: /Tạo phiếu thu\/chi/ }));
    callbacks.onError?.(new Error("network"));
    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(
        "Không tạo được phiếu thu chi",
      ),
    );
    expect(screen.getByText("Tạo phiếu thu chi")).toBeInTheDocument();
  });
});
