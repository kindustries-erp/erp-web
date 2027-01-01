import { describe, expect, it } from "vitest";
import type {
  GarageReconComputed,
  GarageReconRecord,
} from "./garageReconWeb.type";
import { listDocumentCandidates } from "./garageReconWebPicker.rule";

const row = (cells: GarageReconRecord["cells"]) =>
  ({ id: String(cells.code ?? "r"), cells, base: cells }) as GarageReconRecord;
const computed = {
  bank: [
    row({ code: "IN-FAR", inflow: 900, left: 900, party: "X" }),
    row({ code: "IN-NEAR", inflow: 510, left: 510, party: "X" }),
    row({ code: "IN-SAME", inflow: 9000, left: 9000, content: "AN PHAT ck" }),
    row({
      code: "IN-USED",
      inflow: 500,
      counted: 500,
      left: 0,
      party: "X",
      usedCodes: "PDV-7",
    }),
    row({ code: "OUT", outflow: 500, left: 500, party: "X" }),
  ],
  out: [row({ code: "HD-RA", left: 500, party: "X" })],
  in: [row({ code: "HD-VAO", left: 500, party: "X" })],
} as unknown as GarageReconComputed;
const codes = (
  cells: GarageReconRecord["cells"],
  key: "statementCode" | "invoiceCode",
  usedUp = false,
) =>
  listDocumentCandidates(computed, row(cells), key)
    .filter((c) => c.usedUp === usedUp)
    .map((c) => c.code);
const income = { category: "Thu khách hàng", party: "An Phát", amount: 500 };

describe("listDocumentCandidates", () => {
  it("chỉ tiền vào còn dư; cùng đối tượng trước, rồi gần số tiền nhất", () => {
    expect(codes(income, "statementCode")).toEqual([
      "IN-SAME",
      "IN-NEAR",
      "IN-FAR",
    ]);
  });

  it("chứng từ đang chọn vẫn có trong danh sách dù đã hết tiền", () => {
    expect(
      codes({ ...income, statementCode: "IN-USED" }, "statementCode"),
    ).toContain("IN-USED");
  });

  it("chứng từ hết tiền được đánh dấu riêng, kèm phiếu đang dùng", () => {
    expect(codes(income, "statementCode", true)).toEqual(["IN-USED"]);
    expect(
      listDocumentCandidates(computed, row(income), "statementCode").find(
        (c) => c.usedUp,
      )?.usedBy,
    ).toBe("PDV-7");
  });

  it("khoản thu lấy hóa đơn đầu ra, khoản chi lấy hóa đơn đầu vào", () => {
    expect(codes(income, "invoiceCode")).toEqual(["HD-RA"]);
    expect(
      codes({ ...income, category: "Chi nhà cung cấp" }, "invoiceCode"),
    ).toEqual(["HD-VAO"]);
  });
});
