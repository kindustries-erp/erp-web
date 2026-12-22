import { describe, expect, it } from "vitest";
import { matchInvoice, matchSuggestions } from "./invoiceMatch.fixture";
import {
  buildMatchRows,
  effectiveAfterMatch,
  EMPTY_CHOICES,
  toMatchPairs,
} from "./invoiceMatch.rule";

describe("invoiceMatch.rule", () => {
  it("chỉ chọn sẵn cặp có số gốc hoặc khớp duy nhất", () => {
    const rows = buildMatchRows(matchSuggestions, EMPTY_CHOICES);
    expect(rows.map((row) => row.selected)).toEqual([
      true,
      false,
      false,
      false,
    ]);
    expect(toMatchPairs(rows)).toEqual([
      {
        adjustingInvoiceId: "1840",
        originalInvoiceId: "1827",
        basis: "REFERENCE",
      },
    ]);
  });

  it("kế toán tự chọn HĐ gốc thì căn cứ là MANUAL; bỏ chọn được", () => {
    const rows = buildMatchRows(matchSuggestions, {
      selected: { "1840": false, "3001": true },
      originals: { "3001": matchInvoice("2999", 50_000) },
    });
    expect(toMatchPairs(rows)).toEqual([
      {
        adjustingInvoiceId: "3001",
        originalInvoiceId: "2999",
        basis: "MANUAL",
      },
    ]);
  });

  it("chưa có HĐ gốc thì không chọn được", () => {
    const rows = buildMatchRows(matchSuggestions, {
      selected: { "3001": true },
      originals: {},
    });
    expect(rows[2].selected).toBe(false);
  });

  it("sau điều chỉnh cộng mọi dòng đang chọn của cùng HĐ gốc", () => {
    const original = matchInvoice("o", 1_000);
    const rows = buildMatchRows(
      [
        { adjusting: matchInvoice("a", -300), original, basis: "UNIQUE" },
        { adjusting: matchInvoice("b", 200), original, basis: "UNIQUE" },
        { adjusting: matchInvoice("c", -50), original, basis: "SAME_AMOUNT" },
      ],
      EMPTY_CHOICES,
    );
    expect(rows.map((row) => effectiveAfterMatch(row, rows))).toEqual([
      900, 900, 850,
    ]);
  });

  it("đưa hóa đơn đang xem lên đầu", () => {
    const rows = buildMatchRows(matchSuggestions, EMPTY_CHOICES, "3001");
    expect(rows[0].id).toBe("3001");
    expect(rows[1].id).toBe("1840");
  });
});
