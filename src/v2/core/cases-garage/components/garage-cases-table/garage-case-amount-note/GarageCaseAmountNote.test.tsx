import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { GarageCaseAmountNote } from "./GarageCaseAmountNote";

const props = {
  noteKey: "supplierExcessNote" as const,
  noteFallback: "Chi vượt NCC {{amount}}",
};

describe("GarageCaseAmountNote", () => {
  it("hiện ghi chú kèm số tiền", () => {
    render(
      <GarageCaseAmountNote {...props} noteAmount={377400}>
        ô số
      </GarageCaseAmountNote>,
    );
    const note = screen.getByTestId("garage-case-note-supplierExcessNote");
    expect(note.textContent).toContain("377.400");
    expect(note.textContent).not.toContain("{{amount}}");
  });

  it("số bằng 0 thì không hiện ghi chú", () => {
    render(
      <GarageCaseAmountNote {...props} noteAmount={0}>
        ô số
      </GarageCaseAmountNote>,
    );
    expect(screen.queryByTestId("garage-case-note-supplierExcessNote")).toBe(
      null,
    );
    expect(screen.getByText("ô số")).toBeInTheDocument();
  });
});
