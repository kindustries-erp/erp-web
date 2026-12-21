import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { emptyGarageItemGroupForm } from "../../../domain/garageItemGroup";
import { GarageItemGroupFormSections } from "./GarageItemGroupFormSections";

const t = (_key: string, fallback?: string) => fallback ?? "";

const setup = (errorField: string | null = null) => {
  const setField = vi.fn();
  render(
    <GarageItemGroupFormSections
      form={emptyGarageItemGroupForm()}
      accounts={[{ value: "a1561", label: "1561 — Hàng hóa" }]}
      errorField={errorField}
      errorMessage="Trường này là bắt buộc"
      t={t}
      setField={setField}
    />,
  );
  return setField;
};

describe("GarageItemGroupFormSections", () => {
  it("có ô mã, tên, công tắc trạng thái và ba ô tài khoản", () => {
    setup();
    expect(screen.getByLabelText("Mã nhóm")).toBeInTheDocument();
    expect(screen.getByLabelText("Tên nhóm")).toBeInTheDocument();
    expect(screen.getByRole("switch")).toBeInTheDocument();
    for (const name of ["TK hàng tồn kho", "TK doanh thu", "TK giá vốn"])
      expect(screen.getByLabelText(name)).toBeInTheDocument();
  });

  it("gõ mã nhóm thì báo lên setField", () => {
    const setField = setup();
    fireEvent.change(screen.getByLabelText("Mã nhóm"), {
      target: { value: "PT" },
    });
    expect(setField).toHaveBeenCalledWith("groupCode", "PT");
  });

  it("hiện lỗi ở đúng trường chưa hợp lệ", () => {
    setup("groupName");
    expect(screen.getByText("Trường này là bắt buộc")).toBeInTheDocument();
  });
});
