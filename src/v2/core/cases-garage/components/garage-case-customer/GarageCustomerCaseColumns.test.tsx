import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import type { GarageCaseListItem } from "../../cases";
import { ColumnValueType } from "@/v2/shared/types/v2-table";
import { caseItem } from "../garage-cases-table/mocks/garageCaseColumns.fixture";
import { buildGarageCustomerCaseColumns } from "./GarageCustomerCaseColumns";

const columns = buildGarageCustomerCaseColumns({
  t: (_key, fallback) => fallback,
  locale: "vi",
  currentCaseId: "id-1",
  onOpenDetail: vi.fn(),
});
const cell = (key: string, item: GarageCaseListItem) =>
  render(<>{columns.find((c) => c.key === key)?.cell(item, 0)}</>);

describe("buildGarageCustomerCaseColumns", () => {
  it("đủ cột theo bảng phiếu của khách, dùng khóa API; tổng 3 cột tiền", () => {
    expect(columns.map((c) => c.key)).toEqual([
      "caseCode",
      "licensePlate",
      "caseDate",
      "totalAmountWithTax",
      "paidAmount",
      "outstandingAmount",
      "agingDays",
      "statusName",
      "exclusionRules",
    ]);
    expect(
      columns.filter((c) => c.summary?.variant === "amount").map((c) => c.key),
    ).toEqual(["totalAmountWithTax", "paidAmount", "outstandingAmount"]);
    expect(columns.find((c) => c.key === "agingDays")?.filter).toMatchObject({
      valueType: ColumnValueType.NUMBER,
      showBlankOption: true,
    });
  });

  it("đánh dấu phiếu đang mở", () => {
    cell("caseCode", caseItem());
    expect(screen.getByText("Phiếu đang mở")).toBeTruthy();
  });

  it.each([
    [{ agingDays: 40, outstandingAmount: 1 }, "40 ngày"],
    [{ agingDays: null, outstandingAmount: null }, "—"],
    [{ agingDays: null, outstandingAmount: 5 }, "Không rõ"],
    [{ agingDays: null, outstandingAmount: 0 }, "Đã thu đủ"],
  ])("tuổi nợ %o", (item, expected) => {
    cell("agingDays", caseItem(item));
    expect(screen.getByText(expected)).toBeTruthy();
  });

  it("phiếu bị loại có nhãn, không có nút bật tắt", () => {
    cell("exclusionRules", caseItem({ excludeFromDebt: true }));
    expect(screen.getByText("Không theo dõi công nợ")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
    expect(screen.queryByRole("switch")).toBeNull();
  });
});
