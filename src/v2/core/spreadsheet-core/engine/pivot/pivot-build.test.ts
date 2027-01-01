import { describe, expect, it } from "vitest";
import {
  SpreadsheetPivotAggregate as Aggregate,
  SpreadsheetPivotDateGroup as DateGroup,
  SpreadsheetPivotShowAs as ShowAs,
  SpreadsheetPivotSort as Sort,
} from "../../domain/enums/pivot.enum";
import type { SpreadsheetPivot } from "../../domain/types/pivot.types";
import type { SpreadsheetSheet } from "../../domain/types/spreadsheet.types";
import { evaluateWorkbook } from "../workbook-evaluator";
import { buildPivot, PivotIssueCode } from "./pivot-build";
import { lastOf, LABELS, pivotOf, ROWS, sheetOf } from "./pivot.fixtures";
import { pivotPathKey } from "./pivot-key.helper";

const build = (pivot: SpreadsheetPivot, sheet = sheetOf("Data", ROWS)) =>
  buildPivot(pivot, sheet, evaluateWorkbook([sheet])[sheet.id], LABELS);
const table = (pivot: SpreadsheetPivot, sheet?: SpreadsheetSheet) =>
  build(pivot, sheet).layout?.cells.map((line) => line.map((c) => c.raw));
const options = pivotOf().options;
const [party, category] = [
  { col: 1, title: "Đối tượng" },
  { col: 3, title: "Hạng mục" },
];

describe("buildPivot", () => {
  it("Hàng x Cột theo tháng, có tổng ngang và tổng dọc", () => {
    expect(table(pivotOf())).toEqual([
      ["Đối tượng", "09/2026", "10/2026", "01/2027", "(trống)", "Tổng cộng"],
      ["Khách C", "2000000", "", "", "100000", "2100000"],
      ["Phụ tùng B", "500000", "350000", "", "", "850000"],
      ["Thợ sơn A", "1200000", "800000", "", "", "2000000"],
      ["(trống)", "", "", "70000", "", "70000"],
      ["Tổng cộng", "3700000", "1150000", "70000", "100000", "5020000"],
    ]);
  });

  it("khớp SUMIFS và COUNTIFS trên cùng dữ liệu", () => {
    const data = sheetOf("Data", ROWS);
    const result = build(
      pivotOf({
        cols: [{ col: 2, title: "Loại" }],
        values: [
          { col: 4, title: "Số tiền", aggregate: Aggregate.SUM },
          { col: 4, title: "Số tiền", aggregate: Aggregate.COUNT },
        ],
      }),
      data,
    );
    const { layout } = result;
    expect(layout).not.toBeNull();
    let compared = 0;
    layout?.rows.forEach((meta, r) => {
      if (!meta?.path[0]) return;
      layout.columns.forEach((column, c) => {
        const who = `Data!B2:B8,"${meta.path[0]}"`;
        const kind = column.path ? `,Data!C2:C8,"${column.path[0]}"` : "";
        const formula =
          c % 2
            ? `=COUNTIFS(${who}${kind})`
            : `=SUMIFS(Data!E2:E8,${who}${kind})`;
        const check = sheetOf("Check", [[formula]]);
        const { value } = evaluateWorkbook([data, check]).Check.A1;
        expect(Number(layout.cells[r][c + 1].raw || 0)).toBe(value);
        compared += 1;
      });
    });
    expect(compared).toBe(18);
  });

  it("bộ lọc bỏ đúng giá trị đã bỏ chọn, kể cả ô trống", () => {
    const filters = [
      { col: 2, title: "Loại", excluded: ["thu"] },
      { col: 1, title: "Đối tượng", excluded: [""] },
    ];
    expect(table(pivotOf({ cols: [], filters }))).toEqual([
      ["Đối tượng", "Tổng Số tiền"],
      ["Phụ tùng B", "850000"],
      ["Thợ sơn A", "2000000"],
      ["Tổng cộng", "2850000"],
    ]);
  });

  it("nhiều cấp: nhãn nhóm ngoài ghi một lần, có tổng phụ, thu gọn được", () => {
    const base = pivotOf({ rows: [party, category], cols: [] });
    expect(table(base)?.slice(2, 5)).toEqual([
      ["Tổng Khách C", "", "2100000"],
      ["Phụ tùng B", "Dầu nhớt", "350000"],
      ["", "Phụ tùng", "500000"],
    ]);
    const folded = build({
      ...base,
      collapsed: [pivotPathKey(["phụ tùng b"])],
    }).layout;
    const row = folded?.cells.findIndex((l) => l[0].raw === "Phụ tùng B") ?? -1;
    expect(folded?.cells[row].map((c) => c.raw)).toEqual([
      "Phụ tùng B",
      "",
      "850000",
    ]);
    expect(folded?.rows[row]?.toggles).toEqual([
      { col: 0, id: '["phụ tùng b"]', collapsed: true },
    ]);
    const plain = table({
      ...base,
      options: { ...options, subtotal: false, grandTotal: false },
    });
    expect(
      plain
        ?.flat()
        .some((raw) => raw.startsWith("Tổng ") && raw !== "Tổng Số tiền"),
    ).toBe(false);
  });

  it("đủ sáu phép tính", () => {
    const values = Object.values(Aggregate).map((aggregate) => ({
      col: aggregate === Aggregate.COUNT_DISTINCT ? 3 : 4,
      title: "x",
      aggregate,
    }));
    const five = table(pivotOf({ cols: [], values: values.slice(0, 5) }));
    expect(lastOf(five)).toEqual([
      "Tổng cộng",
      "5020000",
      "7",
      "4",
      String(Number((5020000 / 7).toPrecision(15))),
      "2000000",
    ]);
    const min = table(pivotOf({ cols: [], values: [values[5]] }));
    expect(lastOf(min)?.[1]).toBe("70000");
  });

  it("% tổng, % hàng, % cột", () => {
    const cell = (showAs: ShowAs) =>
      Number(table(pivotOf({ options: { ...options, showAs } }))?.[3][1]);
    expect(cell(ShowAs.PERCENT_TOTAL)).toBeCloseTo(1200000 / 5020000, 12);
    expect(cell(ShowAs.PERCENT_ROW)).toBeCloseTo(0.6, 12);
    expect(cell(ShowAs.PERCENT_COLUMN)).toBeCloseTo(1200000 / 3700000, 12);
  });

  it("sắp theo giá trị và theo nhãn ngược", () => {
    const names = (sort: Sort) =>
      table(pivotOf({ cols: [], options: { ...options, sort } }))
        ?.slice(1, -1)
        .map((l) => l[0]);
    const byValue = ["Khách C", "Thợ sơn A", "Phụ tùng B", "(trống)"];
    expect(names(Sort.VALUE_DESC)).toEqual(byValue);
    expect(names(Sort.VALUE_ASC)).toEqual([...byValue].reverse());
    expect(lastOf(names(Sort.LABEL_DESC))).toBe("Khách C");
  });

  it("nhóm ngày theo quý, năm; xếp theo thời gian qua năm mới", () => {
    const heads = (dateGroup: DateGroup) =>
      table(pivotOf({ cols: [{ col: 0, title: "Ngày", dateGroup }] }))?.[0];
    expect(heads(DateGroup.QUARTER)?.slice(1, 4)).toEqual([
      "Q3/2026",
      "Q4/2026",
      "Q1/2027",
    ]);
    expect(heads(DateGroup.YEAR)?.slice(1, 3)).toEqual(["2026", "2027"]);
  });

  it("ô lỗi và ô chữ trong cột giá trị: không cộng, báo số lượng", () => {
    const rows = ROWS.map((r) => [...r]);
    rows[1][4] = "=1/0";
    rows[2][4] = "chưa rõ";
    const result = build(pivotOf({ cols: [] }), sheetOf("Data", rows));
    expect(result.skipped).toEqual({ errors: 1, texts: 1 });
    expect(lastOf(result.layout?.cells)?.[1].raw).toBe("3020000");
  });

  it("dòng gõ thêm ngay dưới vùng nguồn được tính; cách một dòng trống thì không", () => {
    const more = [...ROWS, ["", "Thợ sơn A", "Chi", "", "1"]];
    const far = [...more, [], ["", "Thợ sơn A", "Chi", "", "1000"]];
    const data = sheetOf("Data", far);
    expect(lastOf(lastOf(build(pivotOf(), data).layout?.cells))?.raw).toBe(
      "5020001",
    );
  });

  it("cột bị dời chỗ thì theo tên; đổi tên cột thì giữ vị trí", () => {
    const swapped = ROWS.map(([a, b, c, d, e]) => [a, c, b, d, e]);
    expect(table(pivotOf(), sheetOf("Data", swapped))).toEqual(
      table(pivotOf()),
    );
    const renamed = [
      ["Ngày", "Bên nhận", ...ROWS[0].slice(2)],
      ...ROWS.slice(1),
    ];
    expect(table(pivotOf(), sheetOf("Data", renamed))?.[0][0]).toBe("Bên nhận");
  });

  it("nhãn giống công thức được giữ là chữ", () => {
    const rows = [
      ["Tên", "Số"],
      ["'=A1", "5"],
    ];
    const pivot = pivotOf({
      range: { minRow: 0, maxRow: 1, minCol: 0, maxCol: 1 },
      rows: [{ col: 0, title: "Tên" }],
      cols: [],
      values: [{ col: 1, title: "Số", aggregate: Aggregate.SUM }],
    });
    expect(table(pivot, sheetOf("Data", rows))?.[1][0]).toBe("'=A1");
  });

  it("vượt 52 cột: báo kích thước, không vẽ một phần", () => {
    const rows = [
      ["Tên", "Mã", "Số"],
      ...Array.from({ length: 60 }, (_, i) => ["A", `M${i}`, "1"]),
    ];
    const pivot = pivotOf({
      range: { minRow: 0, maxRow: 60, minCol: 0, maxCol: 2 },
      rows: [{ col: 0, title: "Tên" }],
      cols: [{ col: 1, title: "Mã" }],
      values: [{ col: 2, title: "Số", aggregate: Aggregate.SUM }],
    });
    const result = build(pivot, sheetOf("Data", rows, { rowCount: 100 }));
    expect(result.layout).toBeNull();
    expect(result.issue).toEqual({
      code: PivotIssueCode.TOO_LARGE,
      rows: 3,
      cols: 62,
    });
  });

  it("chưa chọn cột hoặc chỉ còn tiêu đề: báo lý do", () => {
    const none = pivotOf({ rows: [], cols: [], values: [] });
    expect(build(none).issue?.code).toBe(PivotIssueCode.NO_FIELDS);
    const head = sheetOf("Data", ROWS.slice(0, 1));
    const range = { minRow: 0, maxRow: 0, minCol: 0, maxCol: 4 };
    expect(build(pivotOf({ range }), head).issue?.code).toBe(
      PivotIssueCode.EMPTY,
    );
  });

  it("10.000 dòng: tổng đúng", () => {
    const rows = [
      ROWS[0],
      ...Array.from({ length: 4999 }, (_, i) => [
        `0${(i % 9) + 1}/1${i % 3}/2026`,
        `Bên ${i % 40}`,
        i % 2 ? "Thu" : "Chi",
        `Mục ${i % 12}`,
        String(i),
      ]),
    ];
    const range = { minRow: 0, maxRow: 4999, minCol: 0, maxCol: 4 };
    const data = sheetOf("Data", rows, { rowCount: 10_000 });
    const result = build(pivotOf({ range, rows: [party, category] }), data);
    expect(lastOf(lastOf(result.layout?.cells))?.raw).toBe(
      String((4998 * 4999) / 2),
    );
  });
});
