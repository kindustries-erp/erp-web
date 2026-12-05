import { beforeEach, describe, expect, it, vi } from "vitest";
import { createInitialQuery } from "@/v2/shared/components";
import { TableSortState } from "@/v2/shared/types/v2-table";
import {
  garageCustomerDocumentsApi,
  toGarageCustomerCaseParams,
  toGarageCustomerReceptionParams,
} from "./garageCustomerDocumentsApi";

const http = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("@/v2/shared/api/v2HttpClient", () => ({ v2HttpClient: http }));

describe("toGarageCustomerCaseParams", () => {
  it("serializes the V2 query with summary keys and drops empty values", () => {
    const query = {
      ...createInitialQuery({
        page: 2,
        pageSize: 50,
        sorts: [{ columnKey: "caseDate", direction: TableSortState.DESC }],
        columnSearch: { licensePlate: "51A" },
      }),
      summaryKeys: ["totalAmountWithTax", "paidAmount"],
    };

    expect(toGarageCustomerCaseParams(query)).toEqual({
      page: 2,
      pageSize: 50,
      sort: "-caseDate",
      column_search: '{"licensePlate":"51A"}',
      summary_keys: "totalAmountWithTax,paidAmount",
    });
  });
});

describe("toGarageCustomerReceptionParams", () => {
  it("scopes the reception list to the customer", () => {
    expect(
      toGarageCustomerReceptionParams("g1", createInitialQuery({ page: 3 })),
    ).toMatchObject({ customerId: "g1", page: 3 });
  });
});

describe("garageCustomerDocumentsApi", () => {
  beforeEach(() => http.get.mockReset());

  it("loads the customer's service tickets from by-garage-customer", async () => {
    const body = { items: [], pagination: { total: 0 }, extraData: {} };
    http.get.mockResolvedValue({ data: body });

    const out = await garageCustomerDocumentsApi.cases(
      "g1",
      createInitialQuery(),
    );

    expect(out).toBe(body);
    expect(http.get).toHaveBeenCalledWith(
      "/api/v2/cases-garage/by-garage-customer/g1",
      expect.objectContaining({ params: expect.any(Object) }),
    );
  });

  it("maps receptions to items and total", async () => {
    http.get.mockResolvedValue({
      data: { items: [{ id: "r1" }], pagination: { total: 7 } },
    });

    const out = await garageCustomerDocumentsApi.receptions(
      "g1",
      createInitialQuery(),
    );

    expect(out).toEqual({ items: [{ id: "r1" }], total: 7 });
    expect(http.get).toHaveBeenCalledWith("/api/v2/vehicle-receptions-garage", {
      params: expect.objectContaining({ customerId: "g1" }),
    });
  });
});
