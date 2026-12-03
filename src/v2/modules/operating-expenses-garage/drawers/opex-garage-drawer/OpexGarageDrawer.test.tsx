import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { OpexRecurrenceType, OpexSource } from "@/v2/core/operating-expenses";
import { opexRow } from "../../test/opexGarage.fixtures";

const api = vi.hoisted(() => ({
  create: vi.fn(),
  update: vi.fn(),
  applyRecurring: vi.fn(),
  listBranches: vi.fn(),
  get: vi.fn(),
}));
vi.mock("@/v2/shared/hooks/useViewport", () => ({
  useViewport: () => ({ isMobile: false }),
}));
vi.mock("../../api/operatingExpensesGarageApi", async (orig) => {
  const actual =
    await orig<typeof import("../../api/operatingExpensesGarageApi")>();
  return {
    ...actual,
    operatingExpensesGarageApi: {
      ...actual.operatingExpensesGarageApi,
      ...api,
    },
  };
});

import { OpexGarageDrawer } from "./OpexGarageDrawer";
import { OpexDrawerMode, type OpexDrawerState } from "./OpexGarageDrawer.type";

const renderDrawer = (state: OpexDrawerState, onModeChange = vi.fn()) => {
  const onClose = vi.fn();
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <OpexGarageDrawer
        state={state}
        onClose={onClose}
        onModeChange={onModeChange}
        canUpdate
      />
    </QueryClientProvider>,
  );
  return { onClose, onModeChange };
};

describe("OpexGarageDrawer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.listBranches.mockResolvedValue([]);
  });

  it("xem dòng từ V1: có cảnh báo ghi đè, bấm Chỉnh sửa chuyển chế độ", async () => {
    const row = opexRow({ source: OpexSource.KGARA_V1 });
    const { onModeChange } = renderDrawer({
      mode: OpexDrawerMode.VIEW,
      record: row,
    });
    expect(await screen.findByTestId("opex-notice-info")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /chỉnh sửa/i }));
    expect(onModeChange).toHaveBeenCalledWith({
      mode: OpexDrawerMode.EDIT,
      record: row,
    });
  });

  it("dòng từ phiếu chi: khóa, không có nút Chỉnh sửa", async () => {
    renderDrawer({
      mode: OpexDrawerMode.VIEW,
      record: opexRow({ isReadOnly: true, sourceCashflowVoucherId: "v-1" }),
    });
    expect(await screen.findByTestId("opex-notice-locked")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /chỉnh sửa/i })).toBeNull();
  });

  it("tạo mới thiếu trường thì không gọi API", async () => {
    renderDrawer({ mode: OpexDrawerMode.CREATE });
    fireEvent.click(await screen.findByRole("button", { name: "Lưu" }));
    expect(api.create).not.toHaveBeenCalled();
  });

  it("nhân đôi gọi create với nội dung dòng gốc", async () => {
    api.create.mockResolvedValue(opexRow({ id: "new" }));
    const { onClose } = renderDrawer({
      mode: OpexDrawerMode.DUPLICATE,
      record: opexRow(),
    });
    fireEvent.click(await screen.findByRole("button", { name: "Lưu" }));
    await waitFor(() =>
      expect(api.create).toHaveBeenCalledWith(
        expect.objectContaining({ categoryKey: "NHAN_SU", amount: "15000000" }),
      ),
    );
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("sửa dòng lặp: hỏi phạm vi rồi gọi apply-recurring", async () => {
    api.applyRecurring.mockResolvedValue({ updated: 1, created: 2, total: 3 });
    const row = opexRow({ recurrenceType: OpexRecurrenceType.MONTHLY });
    renderDrawer({ mode: OpexDrawerMode.EDIT, record: row });
    fireEvent.click(await screen.findByRole("button", { name: "Lưu" }));
    fireEvent.click(await screen.findByText("Kỳ này và các kỳ sau"));
    fireEvent.click(screen.getByTestId("opex-recurring-confirm"));
    await waitFor(() =>
      expect(api.applyRecurring).toHaveBeenCalledWith(
        "opex-1",
        "this_and_future",
        expect.objectContaining({ recurring: true }),
      ),
    );
    expect(api.update).not.toHaveBeenCalled();
  });
});
