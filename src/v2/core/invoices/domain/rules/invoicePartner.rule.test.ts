import { describe, expect, it } from "vitest";
import { resolveInvoicePartnerName } from "./invoicePartner.rule";

const names = {
  sellerName: "Công ty A",
  buyerName: "Công ty B",
  buyerPersonalName: "Nguyễn Văn B",
};

describe("resolveInvoicePartnerName", () => {
  it("mua vào lấy người bán, bán ra lấy tên đơn vị mua", () => {
    expect(resolveInvoicePartnerName({ ...names, direction: "IN" })).toBe(
      "Công ty A",
    );
    expect(resolveInvoicePartnerName({ ...names, direction: "OUT" })).toBe(
      "Công ty B",
    );
  });

  it.each([null, undefined, "", "  "])(
    "khách cá nhân (tên đơn vị %j) lấy tên người mua",
    (buyerName) => {
      expect(
        resolveInvoicePartnerName({ ...names, buyerName, direction: "OUT" }),
      ).toBe("Nguyễn Văn B");
    },
  );

  it("mua vào thiếu tên người bán thì không lấy nhầm bên mua", () => {
    expect(
      resolveInvoicePartnerName({ ...names, sellerName: "", direction: "IN" }),
    ).toBeUndefined();
  });
});
