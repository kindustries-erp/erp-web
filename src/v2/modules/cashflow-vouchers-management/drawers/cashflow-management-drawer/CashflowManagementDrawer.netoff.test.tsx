import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const netoff = vi.hoisted(() => ({
  detail: vi.fn(),
  suggestions: vi.fn(),
  allocate: vi.fn(),
  reverse: vi.fn(),
  partner: vi.fn(),
}));
vi.mock("../../api/cashflowNetoffApi", () => ({ cashflowNetoffApi: netoff }));

import "../../cashflowManagement.locale";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import type { CashflowManagementDetail } from "../../api/dtos/cashflowManagement.dto";
import { buildCashflowDrawerActions } from "./CashflowManagementDrawer.actions";
import type { CashflowDrawerLabels } from "./CashflowManagementDrawer.labels.hook";
import { CashflowDrawerNetoff } from "./CashflowManagementDrawer.netoff";
import { useCashflowDrawerNetoff } from "./CashflowManagementDrawer.netoff.hook";
import { cashflowDetailFixture } from "./cashflowManagementDrawer.fixtures";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";

const record = (partnerId: string | null): CashflowManagementDetail => ({
  ...cashflowDetailFixture,
  voucherType: "RECEIPT",
  partnerId,
});

/** Khung như drawer: state ở hook, nút lấy từ danh sách nút footer. */
const Harness = (props: {
  canUpdate: boolean;
  partnerId: string | null;
  onGoToPartnerEdit?: () => void;
}) => {
  const { t } = useV2Translation();
  const netoffState = useCashflowDrawerNetoff({
    record: record(props.partnerId),
    canUpdate: props.canUpdate,
    canReadInvoices: true,
    active: true,
  });
  const actions = buildCashflowDrawerActions({
    t,
    tab: "netoff",
    labels: {} as CashflowDrawerLabels,
    netoff: netoffState,
    partnerId: props.partnerId,
    canUpdate: props.canUpdate,
    onCancel: vi.fn(),
  });
  return (
    <>
      <CashflowDrawerNetoff netoff={netoffState} {...props} />
      <footer>
        {actions.map((action) => (
          <button
            key={action.label}
            type="button"
            disabled={action.disabled}
            onClick={action.onClick}
          >
            {action.label}
          </button>
        ))}
      </footer>
    </>
  );
};

const renderNetoff = (canUpdate: boolean, partnerId: string | null = "p1") =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <Harness canUpdate={canUpdate} partnerId={partnerId} />
    </QueryClientProvider>,
  );

const submit = async () => {
  await userEvent.click(
    await screen.findByRole("button", { name: /(Chọn|Select) HD-1/ }),
  );
  await userEvent.click(
    screen.getByRole("button", { name: /^(Cấn trừ|Net off)$/ }),
  );
  const buttons = screen.getAllByRole("button", {
    name: /^(Cấn trừ|Net off)$/,
  });
  await userEvent.click(buttons[buttons.length - 1]);
};

describe("CashflowDrawerNetoff", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    netoff.detail.mockResolvedValue({
      source: {
        id: "v1",
        code: "BNK-1",
        direction: "IN",
        amount: 100,
        used: 0,
        remaining: 100,
        blockedReason: null,
        journalPosted: false,
      },
      items: [],
    });
    netoff.partner.mockResolvedValue({ overview: null, proposal: [] });
    netoff.suggestions.mockResolvedValue([
      {
        targetId: "i1",
        code: "HD-1",
        issueDate: null,
        partnerName: null,
        remaining: 70,
        reasons: [],
      },
    ]);
  });

  it("gửi số cấn kèm Idempotency-Key; gửi lại sau lỗi giữ nguyên khóa", async () => {
    netoff.allocate.mockRejectedValueOnce(new Error("Vượt số còn lại"));
    netoff.allocate.mockResolvedValueOnce(undefined);
    const toast = vi.spyOn(useV2ToastStore.getState(), "showToast");
    renderNetoff(true);

    await submit();
    await waitFor(() =>
      expect(toast).toHaveBeenCalledWith(
        expect.objectContaining({ variant: "destructive" }),
      ),
    );
    await userEvent.click(
      screen.getByRole("button", { name: /^(Cấn trừ|Net off)$/ }),
    );
    const buttons = screen.getAllByRole("button", {
      name: /^(Cấn trừ|Net off)$/,
    });
    await userEvent.click(buttons[buttons.length - 1]);

    await waitFor(() => expect(netoff.allocate).toHaveBeenCalledTimes(2));
    const [first, second] = netoff.allocate.mock.calls;
    expect(first[0]).toEqual({
      sourceId: "v1",
      lines: [{ targetId: "i1", amount: 70 }],
    });
    expect(second[1]).toBe(first[1]);
  });

  it("không có quyền sửa thì không tải gợi ý", async () => {
    renderNetoff(false);
    await waitFor(() => expect(netoff.detail).toHaveBeenCalled());
    expect(netoff.suggestions).not.toHaveBeenCalled();
  });

  it("phân bổ tự động đổ đề xuất của đối tượng vào phiếu nháp", async () => {
    netoff.partner.mockResolvedValue({
      overview: {
        name: "Cty A",
        taxCode: "01",
        openTotal: 70,
        openCount: 1,
        unallocated: 0,
        otherPartnerCodes: ["HD-9"],
      },
      proposal: [
        {
          targetId: "i1",
          code: "HD-1",
          partnerName: "Cty A",
          remaining: 70,
          amount: 60,
        },
      ],
    });
    netoff.allocate.mockResolvedValue(undefined);
    renderNetoff(true);

    await userEvent.click(
      await screen.findByRole("button", {
        name: /Phân bổ tự động|Auto distribute/,
      }),
    );
    expect(screen.getByRole("alert")).toHaveTextContent("HD-9");
    await userEvent.click(
      screen.getByRole("button", { name: /^(Cấn trừ|Net off)$/ }),
    );
    const buttons = screen.getAllByRole("button", {
      name: /^(Cấn trừ|Net off)$/,
    });
    await userEvent.click(buttons[buttons.length - 1]);
    await waitFor(() => expect(netoff.allocate).toHaveBeenCalled());
    expect(netoff.allocate.mock.calls[0][0]).toEqual({
      sourceId: "v1",
      lines: [{ targetId: "i1", amount: 60 }],
    });
  });

  it("dòng chưa có đối tượng thì mời chọn ở Chi tiết; có quyền sửa thì hiện nút chuyển tab", async () => {
    const onGoToPartnerEdit = vi.fn();
    render(
      <QueryClientProvider client={new QueryClient()}>
        <Harness
          canUpdate={true}
          partnerId={null}
          onGoToPartnerEdit={onGoToPartnerEdit}
        />
      </QueryClientProvider>,
    );
    expect(
      await screen.findByText(/Chưa gắn đối tượng|No partner yet/),
    ).toBeInTheDocument();
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", {
        name: /Chọn đối tác ở Chi tiết|Select partner in Details/,
      }),
    );
    expect(onGoToPartnerEdit).toHaveBeenCalledTimes(1);
  });
});
