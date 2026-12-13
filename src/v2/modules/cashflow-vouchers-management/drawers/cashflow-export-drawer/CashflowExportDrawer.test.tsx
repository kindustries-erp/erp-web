import { describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";

const drawer = vi.hoisted(() => vi.fn(() => null));
vi.mock("@/v2/modules/bank-statements", () => ({
  BankStatementExportDrawer: drawer,
}));
vi.mock("../../api/queries/useCashflowManagementQueries", () => ({
  useCashflowAccountRowsQuery: () => ({
    data: [{ id: "cb1", name: "Quỹ 1" }],
  }),
}));

import { CashflowExportDrawer } from "./CashflowExportDrawer";

describe("CashflowExportDrawer", () => {
  it("dùng drawer xuất có sẵn với variant cashflow và đúng loại nguồn", () => {
    render(
      <CashflowExportDrawer
        open
        sourceType="CASH"
        accountId="cb1"
        getTableQuery={() => null}
        onClose={vi.fn()}
      />,
    );
    const props = (
      drawer.mock.calls as unknown as [Record<string, unknown>][]
    )[0][0];
    expect(props).toMatchObject({
      open: true,
      type: "cash",
      variant: "cashflow",
      accounts: [{ id: "cb1", name: "Quỹ 1" }],
    });
    expect((props.buildBaseQuery as () => unknown)()).toEqual({
      sourceType: "CASH",
      cashBookId: "cb1",
    });
  });
});
