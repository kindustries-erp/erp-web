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
});
