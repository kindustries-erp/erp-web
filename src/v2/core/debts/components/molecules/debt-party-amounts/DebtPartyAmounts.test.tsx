import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import "../../../debts.locale";
import { debtAmountsFixture } from "../../../test/debts.fixtures";
import { DebtPartyAmounts } from "./DebtPartyAmounts";

describe("DebtPartyAmounts", () => {
  it("phải thu: tách khách hàng và bảo hiểm", () => {
    render(
      <DebtPartyAmounts direction="RECEIVABLE" amounts={debtAmountsFixture} />,
    );
    const box = screen.getByTestId("debt-party-amounts");
    expect(box).toHaveTextContent("Khách hàng");
    expect(box).toHaveTextContent("Bảo hiểm");
    expect(box).toHaveTextContent("5.000.000 đ");
  });

  it("phải trả không có số dư thì hiện gạch ngang", () => {
    render(
      <DebtPartyAmounts direction="PAYABLE" amounts={debtAmountsFixture} />,
    );
    expect(screen.queryByTestId("debt-party-amounts")).toBeNull();
    expect(screen.getByText("—")).toBeInTheDocument();
  });

  it("skipZero=false thì hiện cả bên bằng 0", () => {
    render(
      <DebtPartyAmounts
        direction="PAYABLE"
        amounts={debtAmountsFixture}
        skipZero={false}
      />,
    );
    expect(screen.getByTestId("debt-party-amounts")).toHaveTextContent(
      "Nhà cung cấp",
    );
  });
});
