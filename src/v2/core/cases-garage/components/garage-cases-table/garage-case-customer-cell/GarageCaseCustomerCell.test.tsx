import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { caseItem } from "../mocks/garageCaseColumns.fixture";
import { GarageCaseCustomerCell } from "./GarageCaseCustomerCell";

describe("GarageCaseCustomerCell", () => {
  it.each(["MAIN", "OJ"])("luôn hiện tài khoản KGara (%s)", (accountKey) => {
    render(<GarageCaseCustomerCell item={caseItem({ accountKey })} />);
    expect(screen.getByTestId("garage-case-account-badge")).toHaveTextContent(
      accountKey,
    );
    expect(screen.getByText("KH001")).toBeInTheDocument();
  });

  it("hiện tên trên phiếu khi khác; không có gì thì gạch ngang", () => {
    const { rerender, container } = render(
      <GarageCaseCustomerCell
        item={caseItem({ voucherCustomerName: "Anh B" })}
      />,
    );
    expect(screen.getByTestId("garage-voucher-name")).toHaveTextContent(
      "Anh B",
    );
    rerender(
      <GarageCaseCustomerCell
        item={caseItem({ customerName: null, customerCode: " " })}
      />,
    );
    expect(container).toHaveTextContent(/^—$/);
  });
});
