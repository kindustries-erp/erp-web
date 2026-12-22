import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { caseItem } from "../mocks/garageCaseColumns.fixture";
import { GarageCaseCustomerCell } from "./GarageCaseCustomerCell";

describe("GarageCaseCustomerCell", () => {
  it("chỉ hiện tên khách: không mã, không tên trên phiếu, không badge tài khoản", () => {
    const item = caseItem({ accountKey: "OJ", voucherCustomerName: "Anh B" });
    const { container } = render(<GarageCaseCustomerCell item={item} />);
    expect(screen.getByText(item.customerName!)).toBeInTheDocument();
    expect(container).not.toHaveTextContent(item.customerCode!);
    expect(container).not.toHaveTextContent("Anh B");
    expect(screen.queryByTestId("garage-case-account-badge")).toBeNull();
  });

  it("không có tên thì gạch ngang", () => {
    const { container } = render(
      <GarageCaseCustomerCell item={caseItem({ customerName: " " })} />,
    );
    expect(container).toHaveTextContent(/^—$/);
  });
});
