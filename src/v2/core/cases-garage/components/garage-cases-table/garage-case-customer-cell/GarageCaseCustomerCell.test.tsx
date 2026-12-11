import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { caseItem } from "../mocks/garageCaseColumns.fixture";
import { GarageCaseCustomerCell } from "./GarageCaseCustomerCell";

describe("GarageCaseCustomerCell", () => {
  it("ẩn badge MAIN, vẫn hiện tài khoản khác như OJ", () => {
    const { rerender } = render(
      <GarageCaseCustomerCell item={caseItem({ accountKey: "MAIN" })} />,
    );
    expect(screen.queryByTestId("garage-case-account-badge")).toBeNull();
    expect(screen.getByText("KH001")).toBeInTheDocument();

    rerender(<GarageCaseCustomerCell item={caseItem({ accountKey: "OJ" })} />);
    expect(screen.getByTestId("garage-case-account-badge")).toHaveTextContent(
      "OJ",
    );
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
