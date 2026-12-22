import * as React from "react";
import { describe, expect, it } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useDefaultBranchSeed } from "./useDefaultBranchSeed";

const PQ = { id: "pq", name: "Phổ Quang" };
const blank = { branchId: "", branchName: "", note: "" };

const setup = (active: boolean, start = blank) =>
  renderHook(
    ({ branch }: { branch?: typeof PQ }) => {
      const [form, setForm] = React.useState(start);
      const [initial, setInitial] = React.useState(start);
      useDefaultBranchSeed(active, branch, setForm, setInitial);
      return { form, initial, setForm };
    },
    { initialProps: {} as { branch?: typeof PQ } },
  );

describe("useDefaultBranchSeed", () => {
  it("điền khi chi nhánh mặc định về, form vẫn coi như chưa sửa", () => {
    const { result, rerender } = setup(true);
    rerender({ branch: PQ });
    expect(result.current.form).toMatchObject({
      branchId: "pq",
      branchName: "Phổ Quang",
    });
    expect(result.current.initial).toEqual(result.current.form);
  });

  it("không đè chi nhánh đã chọn, không điền cho chứng từ cũ", () => {
    const picked = setup(true, { ...blank, branchId: "lvl" });
    picked.rerender({ branch: PQ });
    expect(picked.result.current.form.branchId).toBe("lvl");
    const existing = setup(false);
    existing.rerender({ branch: PQ });
    expect(existing.result.current.form.branchId).toBe("");
  });

  it("người dùng bỏ chọn thì không tự điền lại", () => {
    const { result, rerender } = setup(true);
    rerender({ branch: PQ });
    act(() => result.current.setForm(blank));
    rerender({ branch: { ...PQ } });
    expect(result.current.form.branchId).toBe("");
  });
});
