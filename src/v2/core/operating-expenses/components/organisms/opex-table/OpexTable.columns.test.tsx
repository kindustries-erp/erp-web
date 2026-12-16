import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  OpexCostGroup,
  OpexSource,
  type OperatingExpenseRecord,
} from "../../../domain/types/operatingExpense.types";
import { buildOpexColumns } from "./OpexTable.columns";

const t = (_key: string, fallback?: string) => fallback ?? "";

const record = {
  id: "opex-1",
  extraData: {},
  periodYear: 2026,
  periodMonth: 12,
  period: "12/2026",
  periodStart: "2026-12-01",
  categoryKey: "RENT",
  categoryName: "Thuê mặt bằng",
  costGroup: OpexCostGroup.OPEX,
  amount: "10000000",
  ojAmount: "0",
  source: OpexSource.NATIVE,
} as OperatingExpenseRecord;

describe("buildOpexColumns", () => {
  it("cột categoryName bấm mở chi tiết bằng chữ, icon Xem chi tiết và có nút Sao chép", () => {
    const openDetail = vi.fn();
    const cols = buildOpexColumns(t, { openDetail, branchOptions: [] });
    const col = cols.find((c) => c.key === "categoryName")!;

    render(<>{col.cell?.(record, 0)}</>);

    fireEvent.click(screen.getByRole("button", { name: "Thuê mặt bằng" }));
    expect(openDetail).toHaveBeenCalledWith("opex-1");

    fireEvent.click(screen.getByRole("button", { name: "Xem chi tiết" }));
    expect(openDetail).toHaveBeenCalledTimes(2);

    expect(
      screen.getByRole("button", { name: "Sao chép" }),
    ).toBeInTheDocument();
  });
});
