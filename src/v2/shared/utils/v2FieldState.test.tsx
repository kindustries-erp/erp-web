import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { V2Input } from "@/v2/shared/components/atoms/v2-input";
import { V2Textarea } from "@/v2/shared/components/atoms/v2-textarea";

describe("V2 form field disabled & inactive states", () => {
  it("V2Input disabled chặn pointer-events, select, caret và tabIndex=-1", () => {
    render(<V2Input disabled placeholder="disabled-input" />);
    const input = screen.getByPlaceholderText("disabled-input");
    expect(input).toBeDisabled();
    expect(input).toHaveAttribute("tabIndex", "-1");
    expect(input.className).toContain("disabled:pointer-events-none");
    expect(input.className).toContain("disabled:caret-transparent");
  });

  it("V2Input inactive đặt readOnly, aria-readonly, tabIndex=-1 và không hiện focus ring", () => {
    render(<V2Input inactive value="admin@liouni.com" onChange={() => {}} />);
    const input = screen.getByDisplayValue("admin@liouni.com");
    expect(input).toHaveAttribute("readonly");
    expect(input).toHaveAttribute("aria-readonly", "true");
    expect(input).toHaveAttribute("tabIndex", "-1");
    expect(input.className).toContain("caret-transparent");
    expect(input.className).toContain("bg-muted/40");
  });

  it("V2Textarea hỗ trợ disabled và inactive", () => {
    render(
      <>
        <V2Textarea disabled placeholder="dis-area" />
        <V2Textarea inactive placeholder="inact-area" />
      </>,
    );
    const dis = screen.getByPlaceholderText("dis-area");
    const inact = screen.getByPlaceholderText("inact-area");
    expect(dis).toBeDisabled();
    expect(dis.className).toContain("disabled:caret-transparent");
    expect(inact).toHaveAttribute("readonly");
    expect(inact.className).toContain("caret-transparent");
  });
});
