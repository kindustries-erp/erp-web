import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";

import { GarageCaseQuoteFieldKind } from "../garageCaseEntryQuote.helper";
import { GarageCaseEntryQuoteInput } from "./GarageCaseEntryQuoteInput";

const render$ = (kind: GarageCaseQuoteFieldKind, value: number) =>
  render(
    <GarageCaseEntryQuoteInput
      field={{ key: "discountAmount", kind }}
      label="field"
      value={value}
      error={false}
      onChange={vi.fn()}
    />,
  );

describe("GarageCaseEntryQuoteInput", () => {
  it("ô tiền hiện số tiền bằng chữ bên dưới", () => {
    render$(GarageCaseQuoteFieldKind.MONEY, 100000);
    expect(screen.getByTestId("v2-amount-in-words").textContent).toBe(
      "Bằng chữ: Một trăm nghìn đồng",
    );
  });

  it("ô phần trăm không hiện bằng chữ", () => {
    render$(GarageCaseQuoteFieldKind.PERCENT, 10);
    expect(screen.queryByTestId("v2-amount-in-words")).toBeNull();
  });
});
