import { describe, expect, it } from "vitest";
import { TableSortState, type V2TableQuery } from "@/v2/shared/types/v2-table";
import {
  DEBT_EXPORT_KIND_BY_TAB,
  buildDebtExportPayload,
  debtExportColumnKeys,
  debtExportFilterCount,
} from "./DebtExportDrawer.helper";

const query = (over: Partial<V2TableQuery> = {}): V2TableQuery =>
  ({
    page: 3,
    pageSize: 50,
    search: " 30A ",
    sorts: [{ columnKey: "balanceAmount", direction: TableSortState.DESC }],
    columnFilters: { customerNames: ["An"] },
    columnSearch: {},
    columnOperators: {},
    dateRanges: {},
    ...over,
  }) as V2TableQuery;

describe("DebtExportDrawer.helper", () => {
  it("tab đang mở chọn sẵn file xuất", () => {
    expect(DEBT_EXPORT_KIND_BY_TAB.receivable).toBe("customers");
    expect(DEBT_EXPORT_KIND_BY_TAB.payable).toBe("suppliers");
    expect(DEBT_EXPORT_KIND_BY_TAB["debts-overview"]).toBe("all");
  });

  it("một chiều: giữ bộ lọc bảng của chiều đó, bỏ phân trang", () => {
    const body = buildDebtExportPayload(
      "customers",
      { groupBy: "vehicle", scope: "outstanding" },
      { RECEIVABLE: query(), PAYABLE: query({ search: "khác" }) },
    );
    expect(body).toEqual({
      search: "30A",
      sort: "-balanceAmount",
      column_filters: JSON.stringify({ customerNames: ["An"] }),
      groupBy: "vehicle",
      scope: "outstanding",
    });
    expect(body).not.toHaveProperty("page");
  });

  it("chưa mở bảng hoặc xuất cả hai: chỉ cách gộp và phạm vi", () => {
    const filter = { groupBy: "customer" as const, scope: "all" as const };
    expect(buildDebtExportPayload("suppliers", filter, {})).toEqual(filter);
    expect(
      buildDebtExportPayload("all", filter, { RECEIVABLE: query() }),
    ).toEqual(filter);
  });

  it("đếm điều kiện lọc cột", () => {
    expect(debtExportFilterCount(null)).toBe(0);
    expect(
      debtExportFilterCount(query({ dateRanges: { x: {} } as never })),
    ).toBe(2);
  });

  it("cột theo chiều và cách gộp, khớp API", () => {
    const vehicle = debtExportColumnKeys("RECEIVABLE", "vehicle");
    expect(vehicle[0]).toBe("fields.licensePlates");
    expect(vehicle).toContain("parties.INSURER");
    expect(vehicle.filter((k) => k === "fields.licensePlates")).toHaveLength(1);
    const customer = debtExportColumnKeys("PAYABLE", "customer");
    expect(customer[0]).toBe("groupBy.customer");
    expect(customer).not.toContain("fields.customerNames");
    expect(customer).toContain("parties.COMMISSION_BROKER");
  });

  it("theo tháng: phải thu gộp theo tháng, phải trả về theo xe", () => {
    const filter = { groupBy: "month" as const, scope: "all" as const };
    expect(buildDebtExportPayload("customers", filter, {})).toEqual(filter);
    expect(
      buildDebtExportPayload("suppliers", filter, { PAYABLE: query() }),
    ).toMatchObject({ groupBy: "vehicle", scope: "all" });
    const month = debtExportColumnKeys("RECEIVABLE", "month");
    expect(month.slice(0, 2)).toEqual(["groupBy.month", "fields.caseCount"]);
    expect(debtExportColumnKeys("PAYABLE", "month")[0]).toBe(
      "fields.licensePlates",
    );
  });
});
