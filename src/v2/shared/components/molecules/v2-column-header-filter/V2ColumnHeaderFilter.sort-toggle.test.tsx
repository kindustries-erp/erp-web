import { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useV2LocaleStore } from "@/v2/shared/stores/useV2LocaleStore";
import { ColumnValueType, TableSortState } from "@/v2/shared/types/v2-table";
import { V2ColumnSortToggle } from "./V2ColumnHeaderFilter.sort-toggle";

const Demo = ({ valueType }: { valueType: ColumnValueType }) => {
  const [sort, setSort] = useState(TableSortState.NONE);
  return (
    <V2ColumnSortToggle
      label="Cột"
      valueType={valueType}
      sort={sort}
      onSortChange={setSort}
    />
  );
};

describe("V2ColumnSortToggle", () => {
  beforeEach(() => useV2LocaleStore.setState({ locale: "vi" }));

  it.each([
    [ColumnValueType.TEXT, "A → Z", "Z → A"],
    [ColumnValueType.NUMBER, "Nhỏ → lớn", "Lớn → nhỏ"],
    [ColumnValueType.DATE, "Cũ → mới", "Mới → cũ"],
  ])("%s: bấm lần lượt tăng, giảm, bỏ", (valueType, asc, desc) => {
    render(<Demo valueType={valueType} />);
    const button = screen.getByRole("button");
    expect(button).toHaveAccessibleName("Sắp xếp: Cột");
    fireEvent.click(button);
    expect(button).toHaveAccessibleName(`Sắp xếp: Cột (${asc})`);
    fireEvent.click(button);
    expect(button).toHaveAccessibleName(`Sắp xếp: Cột (${desc})`);
    fireEvent.click(button);
    expect(button).toHaveAccessibleName("Sắp xếp: Cột");
  });
});
