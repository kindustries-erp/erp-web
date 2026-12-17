import { useState } from "react";
import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import { V2MoneyInput } from "./V2MoneyInput";

function Harness({ hideWords }: { hideWords?: boolean }) {
  const [value, setValue] = useState<number | null>(null);
  return (
    <V2MoneyInput
      aria-label="amount"
      value={value}
      onValueChange={setValue}
      hideWords={hideWords}
    />
  );
}

describe("V2MoneyInput", () => {
  it("chưa nhập thì không hiện dòng bằng chữ", () => {
    render(<Harness />);
    expect(screen.queryByTestId("v2-amount-in-words")).toBeNull();
  });

  it("nhập số tiền thì hiện số tiền bằng chữ bên dưới", () => {
    render(<Harness />);
    fireEvent.change(screen.getByLabelText("amount"), {
      target: { value: "100000" },
    });
    expect(screen.getByTestId("v2-amount-in-words").textContent).toBe(
      "Bằng chữ: Một trăm nghìn đồng",
    );
  });

  it("hideWords thì không hiện dòng bằng chữ", () => {
    render(<Harness hideWords />);
    fireEvent.change(screen.getByLabelText("amount"), {
      target: { value: "100000" },
    });
    expect(screen.queryByTestId("v2-amount-in-words")).toBeNull();
  });
});
