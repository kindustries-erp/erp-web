import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { OpexNoticeTone, OpexSourceNotice } from "./OpexSourceNotice";

describe("OpexSourceNotice", () => {
  it("render nội dung theo tone", () => {
    render(
      <OpexSourceNotice tone={OpexNoticeTone.LOCKED}>Khóa</OpexSourceNotice>,
    );
    expect(screen.getByTestId("opex-notice-locked")).toHaveTextContent("Khóa");
  });
});
