import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type {
  EmployeeImportOverrides,
  EmployeeImportPreviewDto,
} from "../api/dtos/employeeImport.dto";
import {
  IMPORT_AUTO_CHECK_DELAY_MS,
  useEmployeeImportAutoCheck,
} from "./useEmployeeImportAutoCheck";

const file = new File(["x"], "nv.xlsx");
const res = { validCount: 1 } as EmployeeImportPreviewDto;
const edits = (row: number): EmployeeImportOverrides => ({
  cells: { [row]: { phone: "0901" } },
  skipRows: [],
});

type Props = Parameters<typeof useEmployeeImportAutoCheck>[0];

const setup = (initial: Partial<Props> = {}) => {
  const check = vi.fn();
  const onChecked = vi.fn();
  const base: Props = {
    file,
    hasPreview: true,
    edits: edits(2),
    dirty: true,
    check,
    onChecked,
    ...initial,
  };
  const hook = renderHook((p: Props) => useEmployeeImportAutoCheck(p), {
    initialProps: base,
  });
  return { check, onChecked, base, ...hook };
};

describe("useEmployeeImportAutoCheck", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("gửi dry-run kèm bản sửa sau thời gian chờ", () => {
    const { check, onChecked, base } = setup();
    expect(check).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(IMPORT_AUTO_CHECK_DELAY_MS));
    expect(check).toHaveBeenCalledWith(
      { file, overrides: base.edits },
      expect.any(Object),
    );
    check.mock.calls[0][1].onSuccess(res);
    expect(onChecked).toHaveBeenCalledWith(res, base.edits);
  });

  it("không gửi khi chưa sửa, chưa có preview hoặc chưa có file", () => {
    for (const patch of [
      { dirty: false },
      { hasPreview: false },
      { file: null },
    ]) {
      const { check } = setup(patch);
      act(() => vi.advanceTimersByTime(IMPORT_AUTO_CHECK_DELAY_MS * 2));
      expect(check).not.toHaveBeenCalled();
    }
  });

  it("gõ liên tục chỉ gửi một lần", () => {
    const { check, base, rerender } = setup();
    act(() => vi.advanceTimersByTime(IMPORT_AUTO_CHECK_DELAY_MS - 100));
    rerender({ ...base, edits: edits(3) });
    act(() => vi.advanceTimersByTime(IMPORT_AUTO_CHECK_DELAY_MS));
    expect(check).toHaveBeenCalledTimes(1);
    expect(check.mock.calls[0][0].overrides).toEqual(edits(3));
  });

  it("bỏ kết quả cũ về muộn, chỉ nhận lần gửi mới nhất", () => {
    const { check, onChecked, base, rerender } = setup();
    act(() => vi.advanceTimersByTime(IMPORT_AUTO_CHECK_DELAY_MS));
    const next = edits(5);
    rerender({ ...base, edits: next });
    act(() => vi.advanceTimersByTime(IMPORT_AUTO_CHECK_DELAY_MS));
    expect(check).toHaveBeenCalledTimes(2);
    check.mock.calls[0][1].onSuccess(res);
    expect(onChecked).not.toHaveBeenCalled();
    check.mock.calls[1][1].onSuccess(res);
    expect(onChecked).toHaveBeenCalledWith(res, next);
  });
});
