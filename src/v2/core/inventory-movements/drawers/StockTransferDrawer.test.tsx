import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createInventoryMovementsKeys } from "../api/inventoryMovementsKeys";
import type { StockTransferDetail } from "../domain/stockTransfer";
import { stockWarehouseApiFixture } from "../stockWarehouse.fixture";
import { StockTransferDrawer } from "./StockTransferDrawer";
import type { StockTransferDrawerProps } from "./StockTransferDrawer.hook";

const perms = vi.hoisted(() => ({ update: true, delete: true }));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: ({ action }: { action: "update" | "delete" }) =>
    perms[action],
}));
vi.mock("@/v2/shared/hooks/useV2Translation", () => ({
  useV2Translation: () => ({ t: (k: string, fb?: string) => fb ?? k }),
}));

const detail = (patch: Partial<StockTransferDetail> = {}) =>
  ({
    id: "t1",
    voucherNo: "GST-0001",
    voucherDate: "2026-12-25",
    status: "DRAFT",
    partnerName: null,
    branchId: "b1",
    toBranchId: "b2",
    fromWarehouseId: "w-main",
    toWarehouseId: "w-other",
    crossBranch: true,
    sentAt: null,
    receivedAt: null,
    totalAmount: 0,
    remarks: null,
    lines: [
      {
        id: "l1",
        lineNo: 1,
        itemCode: "PT-001",
        itemName: "Má phanh",
        unit: "Bộ",
        qty: 2,
        unitCost: null,
        amount: 0,
        direction: "OUT",
        notes: null,
      },
    ],
    ...patch,
  }) as unknown as StockTransferDetail;

const api = {
  create: vi.fn(),
  update: vi.fn(),
  send: vi.fn(),
  post: vi.fn(),
  cancel: vi.fn(),
  remove: vi.fn(),
};
const getVoucher = vi.fn();
const config = {
  api: { getVoucher },
  keys: createInventoryMovementsKeys(["test"]),
  transfer: { typeCode: "TRANSFER", api, permissionCollection: "x" },
  warehouses: { api: stockWarehouseApiFixture },
} as unknown as StockTransferDrawerProps["config"];

const renderDrawer = (id: string | null = "t1") => {
  const onClose = vi.fn();
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <StockTransferDrawer config={config} id={id} onClose={onClose} />
    </QueryClientProvider>,
  );
  return onClose;
};
const click = async (name: string) =>
  fireEvent.click(await screen.findByRole("button", { name }));

describe("StockTransferDrawer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    perms.update = true;
    Object.values(api).forEach((fn) => fn.mockResolvedValue(detail()));
  });

  it("phiếu nháp khác chi nhánh: bấm Gửi hàng gọi send", async () => {
    getVoucher.mockResolvedValue(detail());
    renderDrawer();
    await click("Gửi hàng");
    await waitFor(() => expect(api.send).toHaveBeenCalledWith("t1"));
    expect(api.post).not.toHaveBeenCalled();
  });

  it("phiếu cùng chi nhánh ghi sổ một bước", async () => {
    getVoucher.mockResolvedValue(
      detail({
        crossBranch: false,
        toBranchId: "b1",
        toWarehouseId: "w-shop",
      }),
    );
    renderDrawer();
    await click("Ghi sổ");
    await waitFor(() => expect(api.post).toHaveBeenCalledWith("t1"));
  });

  it("nhận hàng phải xác nhận rồi mới ghi sổ", async () => {
    getVoucher.mockResolvedValue(
      detail({ status: "SENT", sentAt: "2026-12-25T01:00:00Z" }),
    );
    renderDrawer();
    await click("Xác nhận đã nhận");
    expect(api.post).not.toHaveBeenCalled();
    expect(await screen.findByText("Xác nhận đã nhận hàng?")).toBeTruthy();
    const buttons = screen.getAllByRole("button", {
      name: "Xác nhận đã nhận",
      hidden: true,
    });
    fireEvent.click(buttons[buttons.length - 1]);
    await waitFor(() => expect(api.post).toHaveBeenCalledWith("t1"));
  });

  it("thiếu quyền sửa thì không có nút gửi", async () => {
    perms.update = false;
    getVoucher.mockResolvedValue(detail());
    renderDrawer();
    expect(await screen.findByText("Má phanh")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Gửi hàng" })).toBeNull();
  });

  it("tạo mới chưa chọn kho thì báo lỗi, không gọi API", async () => {
    renderDrawer(null);
    await click("Lưu nháp");
    expect(await screen.findByText("Chọn kho gửi")).toBeTruthy();
    expect(api.create).not.toHaveBeenCalled();
  });
});
