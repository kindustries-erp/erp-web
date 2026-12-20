import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { emptyChartAccountForm } from "../../../domain/chartAccount";
import { ChartAccountFormSections } from "./ChartAccountFormSections";

const t = (_key: string, fallback?: string) => fallback ?? _key;

describe("ChartAccountFormSections", () => {
  it("báo lỗi tại trường thiếu và trả giá trị khi nhập", () => {
    const setField = vi.fn();
    render(
      <ChartAccountFormSections
        form={emptyChartAccountForm()}
        parentOptions={[]}
        errorField="accountCode"
        errorMessage="Bắt buộc"
        t={t}
        setField={setField}
      />,
    );
    expect(screen.getByText("Bắt buộc")).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Số tài khoản"), {
      target: { value: "642" },
    });
    expect(setField).toHaveBeenCalledWith("accountCode", "642");
  });

  it("bật công tắc tách trả isSplit = true", () => {
    const setField = vi.fn();
    render(
      <ChartAccountFormSections
        form={emptyChartAccountForm()}
        parentOptions={[]}
        errorField={null}
        errorMessage=""
        t={t}
        setField={setField}
      />,
    );
    fireEvent.click(screen.getByLabelText("Tách theo chi nhánh và hóa đơn"));
    expect(setField).toHaveBeenCalledWith("isSplit", true);
  });

  it("tài khoản con: khóa mã và công tắc tách, vẫn sửa được tên", () => {
    const setField = vi.fn();
    render(
      <ChartAccountFormSections
        form={{ ...emptyChartAccountForm(), accountCode: "1561011" }}
        parentOptions={[]}
        errorField={null}
        errorMessage=""
        isChild
        t={t}
        setField={setField}
      />,
    );
    expect(screen.getByLabelText("Số tài khoản")).toBeDisabled();
    expect(
      screen.getByLabelText("Tách theo chi nhánh và hóa đơn"),
    ).toBeDisabled();
    expect(screen.getByLabelText("Tên tài khoản")).not.toBeDisabled();
    expect(
      screen.getByText(/Tài khoản con do hệ thống sinh/),
    ).toBeInTheDocument();
  });
});
