import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { emptyEmployeeForm } from "../../../domain/employee";
import "../../../employees.locale";
import { EmployeeBankSection } from "./EmployeeBankSection";
import type { EmployeeFormProps } from "./EmployeeForm.type";

const t = (_key: string, fallback?: string) => fallback ?? _key;

const base = (over: Partial<EmployeeFormProps> = {}): EmployeeFormProps => ({
  form: { ...emptyEmployeeForm(), fullName: "Nguyễn Văn Đức" },
  viewing: false,
  creating: true,
  error: null,
  branchOptions: [],
  branchLoading: false,
  bankOptions: [
    { value: "bk", label: "VCB · Vietcombank", description: "NH Ngoại thương" },
  ],
  t,
  setField: vi.fn(),
  ...over,
});

describe("EmployeeBankSection", () => {
  it("nhập số tài khoản khi chủ tài khoản trống thì gợi ý HOA không dấu từ họ tên", () => {
    const props = base();
    render(<EmployeeBankSection {...props} />);
    const inputs = screen.getAllByRole("textbox");
    fireEvent.change(inputs[0], { target: { value: "0071000123" } });
    expect(props.setField).toHaveBeenCalledWith(
      "bankAccountNumber",
      "0071000123",
    );
    expect(props.setField).toHaveBeenCalledWith(
      "bankAccountName",
      "NGUYEN VAN DUC",
    );
  });

  it("hiện lỗi đúng ô", () => {
    render(<EmployeeBankSection {...base({ error: "bankRequired" })} />);
    expect(
      screen.getByText("Có số tài khoản thì phải chọn ngân hàng"),
    ).toBeTruthy();
  });

  it("chế độ xem: ngân hàng, số, chủ tài khoản, không có ô nhập", () => {
    render(
      <EmployeeBankSection
        {...base({
          viewing: true,
          form: {
            ...emptyEmployeeForm(),
            bankId: "bk",
            bankAccountNumber: "0071000123",
            bankAccountName: "NGUYEN VAN DUC",
          },
        })}
      />,
    );
    expect(
      screen.getByText("VCB · Vietcombank (NH Ngoại thương)"),
    ).toBeTruthy();
    expect(screen.getByText("0071000123")).toBeTruthy();
    expect(screen.getByText("NGUYEN VAN DUC")).toBeTruthy();
    expect(screen.queryAllByRole("textbox")).toHaveLength(0);
  });
});
