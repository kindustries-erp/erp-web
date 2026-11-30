import { describe, expect, it } from "vitest";
import { scopeCustomerOptionFilters } from "./customerCaseColumnOptions";

const customer = {
  accountKey: "OJ",
  code: "KH001",
  name: "A",
  caseCount: 2,
};

describe("scopeCustomerOptionFilters", () => {
  it("giữ bộ lọc cột khác và thêm cả tài khoản lẫn mã khách", () => {
    expect(
      JSON.parse(
        scopeCustomerOptionFilters(
          '{"statusName":["Kết thúc"]}',
          customer,
          "PDV-1",
        ),
      ),
    ).toEqual({
      statusName: ["Kết thúc"],
      accountKey: ["OJ"],
      customerCode: ["KH001"],
    });
  });

  it("phiếu không có mã khách thì chỉ lấy gợi ý từ chính nó", () => {
    expect(
      JSON.parse(
        scopeCustomerOptionFilters(
          undefined,
          { ...customer, code: null },
          "PDV-1",
        ),
      ),
    ).toEqual({ caseCode: ["PDV-1"] });
  });
});
