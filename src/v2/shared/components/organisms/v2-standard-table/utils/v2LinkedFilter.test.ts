import { describe, expect, it, vi } from "vitest";
import { ColumnValueType } from "@/v2/shared/types/v2-table";
import { buildActiveFilterChips } from "./v2ActiveFilterChips";
import {
  linkedFilterKeys,
  linkedFilterLabel,
  linkedFilterProps,
} from "./v2LinkedFilter";
import { createInitialQuery } from "./v2TableQuery";

const column = {
  key: "totalAmountWithTax",
  label: "Tổng phải thu",
  filter: {
    valueType: ColumnValueType.NUMBER,
    linkedSelect: {
      filterKey: "receivableStatus",
      placeholder: "Tình trạng thu",
      options: [{ value: "PARTIAL", label: "Thu 1 phần" }],
    },
  },
};
const query = createInitialQuery({
  columnFilters: { receivableStatus: ["PARTIAL"] },
});

describe("v2LinkedFilter", () => {
  it("khóa phụ, nhãn nhóm và props cho popover", () => {
    expect(linkedFilterKeys(column)).toEqual(["receivableStatus"]);
    expect(linkedFilterKeys({ filter: column.filter && undefined })).toEqual(
      [],
    );
    expect(linkedFilterLabel(column, query)).toBe("Thu 1 phần");
    const set = vi.fn();
    const props = linkedFilterProps(column.filter, query, set);
    expect(props.linkedSelected).toEqual(["PARTIAL"]);
    props.onLinkedChange?.([]);
    expect(set).toHaveBeenCalledWith("receivableStatus", []);
    expect(linkedFilterProps(undefined, query, set)).toEqual({});
  });

  it("chip của cột hiện nhãn nhóm đang lọc ở khóa phụ", () => {
    const [chip] = buildActiveFilterChips(query, [column], (k) => k);
    expect(chip).toMatchObject({
      columnKey: "totalAmountWithTax",
      summary: "Thu 1 phần",
    });
  });

  it("chọn nhiều nhóm: nhãn ghép theo thứ tự giá trị, giá trị lạ giữ nguyên", () => {
    const multi = {
      ...column,
      filter: {
        ...column.filter,
        linkedSelect: {
          ...column.filter.linkedSelect,
          multiple: true,
          options: [
            { value: "UNPAID", label: "Chưa thu" },
            { value: "PARTIAL", label: "Thu 1 phần" },
          ],
        },
      },
    };
    const q = createInitialQuery({
      columnFilters: { receivableStatus: ["UNPAID", "PARTIAL", "X"] },
    });
    expect(linkedFilterLabel(multi, q)).toBe("Chưa thu, Thu 1 phần, X");
  });
});
