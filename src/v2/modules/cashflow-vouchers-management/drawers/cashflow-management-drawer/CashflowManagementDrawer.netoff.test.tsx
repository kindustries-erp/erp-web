import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const netoff = vi.hoisted(() => ({
  detail: vi.fn(),
  suggestions: vi.fn(),
  allocate: vi.fn(),
  reverse: vi.fn(),
}));
vi.mock("../../api/cashflowNetoffApi", () => ({ cashflowNetoffApi: netoff }));

import "../../cashflowManagement.locale";
import { CashflowDrawerNetoff } from "./CashflowManagementDrawer.netoff";
import { useV2ToastStore } from "@/v2/shared/stores/useV2ToastStore";

const renderNetoff = (canUpdate: boolean) =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <CashflowDrawerNetoff recordId="v1" canUpdate={canUpdate} />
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
});
