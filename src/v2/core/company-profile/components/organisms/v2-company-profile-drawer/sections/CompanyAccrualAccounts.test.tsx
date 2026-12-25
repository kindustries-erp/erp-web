import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import "../../../../companyProfile.locale";
import { CompanyAccrualAccounts } from "./CompanyAccrualAccounts";

const OPTIONS = [
  { value: "a335", label: "335 — Chi phí phải trả" },
  { value: "a3387", label: "3387 — Doanh thu chưa thực hiện" },
];
const form = { purchaseAccrualAccountId: "a335", saleAccrualAccountId: "" };

describe("CompanyAccrualAccounts", () => {
  it("chế độ xem: hiện tên tài khoản đã chọn, chưa chọn thì hiện mặc định", () => {
    render(
      <CompanyAccrualAccounts
        form={form}
        errors={{}}
        editing={false}
        options={OPTIONS}
        onChange={vi.fn()}
      />,
    );
    expect(screen.getByText("335 — Chi phí phải trả")).toBeInTheDocument();
    expect(screen.getByText("Mặc định: 3387")).toBeInTheDocument();
  });

  it("chế độ sửa: chọn tài khoản doanh thu, hiện lỗi khi có", () => {
    const onChange = vi.fn();
    render(
      <CompanyAccrualAccounts
        form={form}
        errors={{
          saleAccrualAccountId:
            "v2.companyProfile.validation.accrualAccountsSame",
        }}
        editing
        options={OPTIONS}
        onChange={onChange}
      />,
    );
    expect(
      screen.getByText("Hai tài khoản chờ hóa đơn phải khác nhau"),
    ).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("combobox", { name: "Doanh thu chờ xuất hóa đơn" }),
    );
    fireEvent.click(screen.getByText("3387 — Doanh thu chưa thực hiện"));
    expect(onChange).toHaveBeenCalledWith("saleAccrualAccountId", "a3387");
  });
});
