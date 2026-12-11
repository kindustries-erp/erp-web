import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useEmployeeImportEdits } from "./useEmployeeImportEdits";

describe("useEmployeeImportEdits", () => {
  it("sửa ô (chuỗi trống = null), bỏ qua dòng, đếm thay đổi, dirty theo lần kiểm tra cuối", () => {
    const { result } = renderHook(() => useEmployeeImportEdits());
    expect(result.current.dirty).toBe(false);
    act(() => result.current.editCell(4, "nationalId", "001090000008"));
    act(() => result.current.editCell(5, "branchCode", "  "));
    act(() => result.current.toggleSkip(9));
    expect(result.current.edits).toEqual({
      cells: { 4: { nationalId: "001090000008" }, 5: { branchCode: null } },
      skipRows: [9],
    });
    expect(result.current.editCount).toBe(3);
    expect(result.current.cellValue(4, "nationalId")).toBe("001090000008");
    expect(result.current.cellValue(4, "fullName")).toBeUndefined();
    expect(result.current.dirty).toBe(true);

    act(() => result.current.markChecked(result.current.edits));
    expect(result.current.dirty).toBe(false);
    act(() => result.current.toggleSkip(9));
    expect(result.current.isSkipped(9)).toBe(false);
    expect(result.current.dirty).toBe(true);

    act(() => result.current.reset());
    expect(result.current.editCount).toBe(0);
    expect(result.current.dirty).toBe(false);
  });

  it("setSkipped bỏ qua / hoàn tác nhiều dòng một lúc", () => {
    const { result } = renderHook(() => useEmployeeImportEdits());
    act(() => result.current.setSkipped([9, 3, 9], true));
    expect(result.current.edits.skipRows).toEqual([3, 9]);
    act(() => result.current.setSkipped([3], false));
    expect(result.current.edits.skipRows).toEqual([9]);
  });
});
