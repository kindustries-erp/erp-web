import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { StockVoucherDetail } from "../domain/stockVoucher";
import { stockWarehouseApiFixture } from "../stockWarehouse.fixture";
import { StockIssueDrawer } from "./StockIssueDrawer";
import type { StockIssueDrawerProps } from "./StockIssueDrawer.hook";

const perms = vi.hoisted(() => ({ update: true, delete: true }));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: ({ action }: { action: "update" | "delete" }) =>
    perms[action],
}));
vi.mock("@/v2/shared/hooks/useV2Translation", () => ({
  useV2Translation: () => ({ t: (k: string, fb?: string) => fb ?? k }),
}));

const voucher = (patch: Partial<StockVoucherDetail> = {}): StockVoucherDetail =>
  ({
    id: "i1",
    voucherNo: "XK-0001",
    voucherDate: "2026-12-20",
    status: "DRAFT",
    partnerName: null,
    branchId: null,
    totalAmount: 0,
    remarks: null,
    createdAt: "2026-12-20T00:00:00Z",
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
  }) as StockVoucherDetail;

const issueApi = {
  create: vi.fn(),
  update: vi.fn(),
  post: vi.fn(),
  cancel: vi.fn(),
  remove: vi.fn(),
};
const getVoucher = vi.fn();
const config = {
  api: { getVoucher },
  keys: {
    all: ["stock"],
    voucher: (type: string, id: string) => ["stock", "voucher", type, id],
  },
  issue: { typeCode: "ISSUE", api: issueApi, permissionCollection: "x" },
} as unknown as StockIssueDrawerProps["config"];

const renderDrawer = (props: Partial<StockIssueDrawerProps> = {}) => {
  const onClose = vi.fn();
  const onCreated = vi.fn();
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  render(
    <QueryClientProvider client={client}>
      <StockIssueDrawer
        config={config}
        id="i1"
        onClose={onClose}
        onCreated={onCreated}
        {...props}
      />
    </QueryClientProvider>,
  );
  return { onClose, onCreated };
};

describe("StockIssueDrawer", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    perms.update = true;
    perms.delete = true;
  });

  it("tạo mới: chặn lưu khi dòng thiếu mã, lưu được thì báo trang chuyển sang phiếu vừa tạo", async () => {
    issueApi.create.mockResolvedValue(voucher({ id: "new-1" }));
    const { onCreated } = renderDrawer({ id: null });

    fireEvent.click(screen.getByRole("button", { name: "Lưu nháp" }));
    expect(screen.getByText("Có dòng chưa nhập mã hàng")).toBeDefined();
    expect(issueApi.create).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Mã hàng"), {
      target: { value: "PT-001" },
    });
    fireEvent.change(screen.getByLabelText("Tên hàng"), {
      target: { value: "Má phanh" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Lưu nháp" }));

    await waitFor(() => expect(onCreated).toHaveBeenCalledWith("new-1"));
    expect(issueApi.create.mock.calls[0][0].lines[0]).toMatchObject({
      itemCode: "PT-001",
      itemName: "Má phanh",
      qty: 1,
    });
  });

  it("phiếu nháp tạo tay: ghi sổ và xóa nháp có xác nhận", async () => {
    getVoucher.mockResolvedValue(voucher());
    issueApi.post.mockResolvedValue(voucher({ status: "POSTED" }));
    issueApi.remove.mockResolvedValue(undefined);
    const { onClose } = renderDrawer();

    fireEvent.click(await screen.findByRole("button", { name: "Ghi sổ" }));
    await waitFor(() => expect(issueApi.post).toHaveBeenCalledWith("i1"));

    fireEvent.click(screen.getByRole("button", { name: "Xóa nháp" }));
    expect(issueApi.remove).not.toHaveBeenCalled();
    expect(screen.getByText("Xóa phiếu nháp?")).toBeDefined();
    const confirm = screen.getAllByRole("button", { name: "Xóa nháp" });
    fireEvent.click(confirm[confirm.length - 1]);
    await waitFor(() => expect(issueApi.remove).toHaveBeenCalledWith("i1"));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("phiếu đã ghi sổ: hủy phiếu phải xác nhận và gửi lý do", async () => {
    getVoucher.mockResolvedValue(voucher({ status: "POSTED" }));
    issueApi.cancel.mockResolvedValue(voucher({ status: "CANCELLED" }));
    renderDrawer();

    fireEvent.click(await screen.findByRole("button", { name: "Hủy phiếu" }));
    expect(issueApi.cancel).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("Lý do hủy"), {
      target: { value: "nhập nhầm" },
    });
    const confirm = screen.getAllByRole("button", { name: "Hủy phiếu" });
    fireEvent.click(confirm[confirm.length - 1]);
    await waitFor(() =>
      expect(issueApi.cancel).toHaveBeenCalledWith("i1", "nhập nhầm"),
    );
    expect(screen.queryByRole("button", { name: "Ghi sổ" })).toBeNull();
  });

  it("phiếu sinh từ phiếu dịch vụ: hiện mã nguồn và lý do chờ, không cho sửa", async () => {
    getVoucher.mockResolvedValue(
      voucher({
        sourceType: "GARAGE_CASE",
        sourceId: "c1",
        sourceCode: "GR-PDV-1",
        pendingReason: "INSUFFICIENT_STOCK",
        pendingItemCodes: ["PT-001"],
      }),
    );
    renderDrawer();

    expect(await screen.findByText("GR-PDV-1")).toBeDefined();
    expect(
      screen.getByText("Chưa ghi sổ được vì thiếu tồn kho: PT-001"),
    ).toBeDefined();
    expect(screen.getByRole("button", { name: "Ghi sổ" })).toBeDefined();
    expect(screen.queryByLabelText("Mã hàng")).toBeNull();
    expect(screen.queryByRole("button", { name: /Sửa|Chỉnh sửa/ })).toBeNull();
    expect(screen.queryByRole("button", { name: "Xóa nháp" })).toBeNull();
  });

  it("phiếu sinh từ phiếu dịch vụ đã ghi sổ: không có nút hủy tay", async () => {
    getVoucher.mockResolvedValue(
      voucher({ status: "POSTED", sourceId: "c1", sourceCode: "GR-PDV-1" }),
    );
    renderDrawer();

    expect(await screen.findByText("GR-PDV-1")).toBeDefined();
    expect(screen.queryByRole("button", { name: "Hủy phiếu" })).toBeNull();
  });

  it("không có quyền sửa thì không có nút ghi sổ, hủy", async () => {
    perms.update = false;
    perms.delete = false;
    getVoucher.mockResolvedValue(voucher());
    renderDrawer();

    await screen.findAllByText("XK-0001");
    expect(screen.queryByRole("button", { name: "Ghi sổ" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Xóa nháp" })).toBeNull();
  });

  it("phiếu dịch vụ: kho hiện dạng chữ, bấm Đổi kho rồi xác nhận mới lưu", async () => {
    const setWarehouse = vi.fn().mockResolvedValue(voucher());
    getVoucher.mockResolvedValue(
      voucher({ sourceId: "c1", sourceCode: "PDV-1", branchId: "b1" }),
    );
    renderDrawer({
      config: {
        ...config,
        keys: { ...config.keys, warehouses: () => ["stock", "warehouses"] },
        warehouses: { api: stockWarehouseApiFixture },
        issue: { ...config.issue, api: { ...issueApi, setWarehouse } },
      } as unknown as StockIssueDrawerProps["config"],
    });
    const change = await screen.findByRole("button", { name: "Đổi kho" });
    expect(screen.queryByRole("combobox", { name: "Kho xuất" })).toBeNull();
    fireEvent.click(change);
    fireEvent.click(screen.getByRole("combobox", { name: "Kho xuất" }));
    fireEvent.click((await screen.findAllByText("Kho xưởng"))[0]);
    expect(await screen.findByText("Đổi kho xuất?")).toBeDefined();
    expect(setWarehouse).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "Đổi kho" }));
    await waitFor(() => expect(setWarehouse).toHaveBeenCalledTimes(1));
    expect(setWarehouse.mock.calls[0][1]).toBe("w-shop");
  });
});
