import { describe, expect, it } from "vitest";
import type { V2Column } from "../V2StandardTable.type";
import { buildSelectedSummary } from "./V2StandardTable.selectedSummary";

interface Row {
  id: string;
  amount: number;
  count: number;
  nested: { paid: number };
}

const rows: Row[] = [
  { id: "a", amount: 100, count: 2, nested: { paid: 10 } },
  { id: "b", amount: 50.5, count: 1, nested: { paid: 0 } },
  { id: "c", amount: 25, count: 3, nested: { paid: 5 } },
];

const columns: V2Column<Row>[] = [
  {
    key: "id",
    label: "Mã",
    cell: (row) => row.id,
  },
  {
    key: "amount",
    label: "Còn nợ",
    cell: (row) => row.amount,
    summary: { variant: "amount", metricTitle: "Còn nợ", unit: "đ" },
  },
  {
    key: "count",
    label: "Số phiếu",
    cell: (row) => row.count,
    summary: { variant: "count" },
  },
  {
    key: "nested.paid",
    label: "Đã thanh toán",
    cell: (row) => row.nested.paid,
    summary: { variant: "amount" },
  },
  {
    key: "id",
    label: "Nhãn",
    cell: (row) => row.id,
    summary: { variant: "label", label: "Tổng cộng:" },
  },
];

describe("buildSelectedSummary", () => {
  it("cộng đúng các cột có summary, bỏ cột label và cột không có summary", () => {
    const result = buildSelectedSummary(columns, rows);

    expect(result).toEqual([
      {
        key: "amount",
        label: "Còn nợ",
        unit: "đ",
        variant: "amount",
        value: 175.5,
      },
      {
        key: "count",
        label: "Số phiếu",
        unit: undefined,
        variant: "count",
        value: 6,
      },
      {
        key: "nested.paid",
        label: "Đã thanh toán",
        unit: undefined,
        variant: "amount",
        value: 15,
      },
    ]);
  });

  it("dùng nhãn cột khi không có metricTitle", () => {
    const result = buildSelectedSummary(columns, rows);
    expect(result.find((m) => m.key === "count")?.label).toBe("Số phiếu");
  });

  it("trả về tổng 0 cho mọi chỉ số khi không có dòng được chọn", () => {
    const result = buildSelectedSummary(columns, []);
    expect(result.map((m) => m.value)).toEqual([0, 0, 0]);
  });

  it("trả về mảng rỗng khi không cột nào có summary", () => {
    const plain: V2Column<Row>[] = [
      { key: "id", label: "Mã", cell: (row) => row.id },
    ];
    expect(buildSelectedSummary(plain, rows)).toEqual([]);
  });
});
