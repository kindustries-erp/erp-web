import { describe, expect, it } from "vitest";
import { emptyBusinessPartnerForm } from "../domain/entities/businessPartner";
import {
  toBusinessPartnerListParams,
  toBusinessPartnerPayload,
} from "./businessPartnersApi";

const query = (columnFilters: Record<string, string[]>) =>
  ({
    page: 1,
    pageSize: 20,
    sorts: [],
    columnFilters,
    columnSearch: {},
    columnOperators: {},
    dateRanges: {},
  }) as unknown as Parameters<typeof toBusinessPartnerListParams>[1];

describe("business partner scopes in API params", () => {
  it("sends the module filter as groupKey, apart from column_filters", () => {
    const params = toBusinessPartnerListParams(
      "CUSTOMER",
      query({ scopes: ["GARAGE", "VINFAST"], status: ["ACTIVE"] }),
    );
    expect(params.groupKey).toBe("GARAGE,VINFAST");
    expect(params.column_filters).toBe(JSON.stringify({ status: ["ACTIVE"] }));
  });

  it("omits groupKey and column_filters when only nothing is filtered", () => {
    const params = toBusinessPartnerListParams("VENDOR", query({}));
    expect(params.groupKey).toBeUndefined();
    expect(params.column_filters).toBeUndefined();
  });

  it("saves the chosen modules without local codes so the API keeps them", () => {
    const payload = toBusinessPartnerPayload("CUSTOMER", {
      ...emptyBusinessPartnerForm(),
      code: "KH-1",
      name: "A",
      scopeGroups: ["GARAGE"],
    });
    expect(payload.scopes).toEqual([{ groupKey: "GARAGE" }]);
  });
});
