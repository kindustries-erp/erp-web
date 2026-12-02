import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  EmployeeImportEditCell,
  splitBranchCodes,
} from "./EmployeeImportEditCell";

const base = {
  edited: false,
  branchOptions: [{ value: "ĐT", label: "ĐT · Đào Trí" }],
  emptyLabel: "Để trống",
};

describe("EmployeeImportEditCell", () => {
  it("splitBranchCodes tách nhiều mã, bỏ trùng, viết hoa", () => {
    expect(splitBranchCodes(" lvl / ĐT ; lvl ")).toEqual(["LVL", "ĐT"]);
    expect(splitBranchCodes("")).toEqual([]);
  });

  it("ô text chỉ ghi khi rời ô và khi giá trị đổi", () => {
    const onCommit = vi.fn();
    render(
      <EmployeeImportEditCell
        {...base}
        fieldKey="nationalId"
        value="001"
        onCommit={onCommit}
      />,
    );
    const input = screen.getByDisplayValue("001");
    fireEvent.blur(input);
    expect(onCommit).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: "002" } });
    fireEvent.blur(input);
    expect(onCommit).toHaveBeenCalledWith("002");
  });

  it("chi nhánh là ô chọn nhiều", () => {
    render(
      <EmployeeImportEditCell
        {...base}
        fieldKey="branchCode"
        value="LVL/ĐT"
        onCommit={vi.fn()}
      />,
    );
    expect(screen.getByLabelText("branchCode")).toBeTruthy();
  });
});
