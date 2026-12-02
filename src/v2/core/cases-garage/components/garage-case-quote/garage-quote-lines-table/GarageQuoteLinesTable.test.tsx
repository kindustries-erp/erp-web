import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import "../../../garageCases.locale";
import { caseLine } from "../mocks/garageQuote.fixture";
import { GarageQuoteLinesTable } from "./GarageQuoteLinesTable";
import {
  GarageQuoteLineKind,
  splitGarageQuoteLines,
} from "./GarageQuoteLinesTable.helper";

const headers = () =>
  screen.getAllByRole("columnheader").map((cell) => cell.textContent);
const footer = () => screen.getAllByRole("rowgroup")[2];

describe("GarageQuoteLinesTable", () => {
  it("chia DV là dịch vụ, bỏ dòng đã xóa, xếp theo số thứ tự", () => {
    const { parts, services } = splitGarageQuoteLines([
      caseLine({ id: "b", lineNumber: 2 }),
      caseLine({ id: "dv", productTypeCode: "DV" }),
      caseLine({ id: "a", lineNumber: 1 }),
      caseLine({ id: "x", externalDeletedAt: "2026-11-01T00:00:00Z" }),
    ]);
    expect(parts.map((line) => line.id)).toEqual(["a", "b"]);
    expect(services.map((line) => line.id)).toEqual(["dv"]);
  });

  it("bảng phụ tùng có giá vốn và tổng, không có dòng lãi", () => {
    const { container } = render(
      <GarageQuoteLinesTable
        kind={GarageQuoteLineKind.PARTS}
        lines={[
          caseLine(),
          caseLine({ id: "2", partsCost: null, totalCost: null }),
        ]}
      />,
    );
    expect(headers()).toHaveLength(10);
    expect(within(footer()).getByText("600.000")).toBeTruthy();
    expect(within(footer()).getByText("200.000")).toBeTruthy();
    expect(container).not.toHaveTextContent(/Lãi|profit|Biên/i);
  });

  it("bảng dịch vụ không có cột vốn; cột BH duyệt chỉ hiện khi có dòng bảo hiểm và không lấy thành tiền thay", () => {
    const { rerender } = render(
      <GarageQuoteLinesTable
        kind={GarageQuoteLineKind.SERVICES}
        lines={[caseLine({ productTypeCode: "DV" })]}
      />,
    );
    expect(headers()).toHaveLength(8);
    rerender(
      <GarageQuoteLinesTable
        kind={GarageQuoteLineKind.SERVICES}
        lines={[
          caseLine({ isInsurance: true, insuranceApprovedAmount: 120_000 }),
          caseLine({ id: "2", isInsurance: true }),
        ]}
      />,
    );
    expect(headers()).toHaveLength(9);
    expect(within(footer()).getByText("120.000")).toBeTruthy();
  });

  it("không có dòng thì báo trống", () => {
    render(
      <GarageQuoteLinesTable kind={GarageQuoteLineKind.PARTS} lines={[]} />,
    );
    expect(screen.getByText(/Không có vật tư|No parts/)).toBeTruthy();
  });
});
