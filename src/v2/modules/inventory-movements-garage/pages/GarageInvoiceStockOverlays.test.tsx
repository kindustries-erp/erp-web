import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GarageInvoiceStockOverlays } from "./GarageInvoiceStockOverlays";
import type { GarageInvoiceStockTabsState } from "./GarageInvoiceStockTabs.hook";

const mutations = vi.hoisted(() => ({
  setLink: { mutate: vi.fn(), isPending: false },
  rescan: { mutate: vi.fn(), isPending: false },
}));

vi.mock("@/v2/core/inventory-movements", () => ({
  useInvoiceItemLinkMutations: () => mutations,
  useInvoiceOffsetCandidatesQuery: () => ({ data: [], isFetching: false }),
  useInvoiceOnlyItemsQuery: () => ({ data: [] }),
  recentDateRange: (days: number) => ({ dateFrom: `-${days}`, dateTo: "0" }),
  StockLedgerDrawer: ({ itemCode }: { itemCode: string }) => (
    <div data-testid="ledger">{itemCode}</div>
  ),
  InvoiceItemLinkMatchModal: ({
    row,
    onSubmit,
  }: {
    row: { id: string } | null;
    onSubmit: (payload: { itemCode: string }) => void;
  }) =>
    row ? (
      <div data-testid="match" onClick={() => onSubmit({ itemCode: "PT-1" })}>
        {row.id}
      </div>
    ) : null,
}));
vi.mock("@/v2/shared/components", () => ({
  V2ConfirmModal: ({
    open,
    title,
    onConfirm,
  }: {
    open: boolean;
    title: string;
    onConfirm: () => void;
  }) =>
    open ? (
      <div data-testid="confirm" onClick={onConfirm}>
        {title}
      </div>
    ) : null,
}));
vi.mock("@/v2/shared/hooks/useV2Translation", () => ({
  useV2Translation: () => ({ t: (key: string) => key }),
}));
vi.mock("@/v2/modules/items-garage", () => ({
  GarageItemCodeField: () => null,
}));
vi.mock("../inventoryMovementsGarage.config", () => ({
  garageInvoiceItemLinks: { api: {} },
  garageInvoiceStockConfig: { keys: {} },
  inventoryMovementsGarageConfig: { keys: { all: ["stock"] } },
}));

const state = (patch: Partial<GarageInvoiceStockTabsState>) =>
  ({
    ledger: null,
    matching: null,
    confirm: null,
    closeLedger: vi.fn(),
    closeMatching: vi.fn(),
    closeConfirm: vi.fn(),
    ...patch,
  }) as GarageInvoiceStockTabsState;
const row = { id: "line-1" } as never;

describe("GarageInvoiceStockOverlays", () => {
  beforeEach(() => {
    mutations.setLink.mutate.mockClear();
    mutations.rescan.mutate.mockClear();
  });

  it("không có gì đang mở: không hiện lớp phủ nào", () => {
    render(<GarageInvoiceStockOverlays state={state({})} />);
    expect(screen.queryByTestId("ledger")).toBeNull();
    expect(screen.queryByTestId("match")).toBeNull();
    expect(screen.queryByTestId("confirm")).toBeNull();
  });

  it("mở thẻ kho hóa đơn theo mã hàng đang chọn", () => {
    render(
      <GarageInvoiceStockOverlays
        state={state({ ledger: { itemCode: "PT-1" } as never })}
      />,
    );
    expect(screen.getByTestId("ledger").textContent).toBe("PT-1");
  });

  it("ghép mã: gửi mã hàng cho đúng dòng", () => {
    render(<GarageInvoiceStockOverlays state={state({ matching: row })} />);
    fireEvent.click(screen.getByTestId("match"));
    expect(mutations.setLink.mutate).toHaveBeenCalledWith({
      id: "line-1",
      payload: { itemCode: "PT-1" },
    });
  });

  it.each([
    ["ignore", true],
    ["reset", false],
  ] as const)("xác nhận %s: gửi ignored=%s", (kind, ignored) => {
    render(
      <GarageInvoiceStockOverlays
        state={state({ confirm: { kind, row } as never })}
      />,
    );
    fireEvent.click(screen.getByTestId("confirm"));
    expect(mutations.setLink.mutate).toHaveBeenCalledWith({
      id: "line-1",
      payload: { ignored },
    });
  });

  it("xác nhận quét lại: quét 31 ngày gần nhất", () => {
    render(
      <GarageInvoiceStockOverlays
        state={state({ confirm: { kind: "rescan" } as never })}
      />,
    );
    fireEvent.click(screen.getByTestId("confirm"));
    expect(mutations.rescan.mutate).toHaveBeenCalledWith({
      dateFrom: "-31",
      dateTo: "0",
    });
    expect(mutations.setLink.mutate).not.toHaveBeenCalled();
  });
});
