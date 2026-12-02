import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { V2TopProgressBar } from "./V2TopProgressBar";
import { V2TopProgressBarTone } from "./V2TopProgressBar.type";

describe("V2TopProgressBar Atom", () => {
  it("returns null when visible is false", () => {
    const { container } = render(<V2TopProgressBar visible={false} />);
    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByTestId("v2-top-progress-bar")).not.toBeInTheDocument();
  });

  it("renders portal progressbar with primary tone by default", () => {
    render(<V2TopProgressBar visible />);
    const bar = screen.getByTestId("v2-top-progress-bar");
    expect(bar).toBeInTheDocument();
    expect(bar).toHaveAttribute("data-tone", V2TopProgressBarTone.PRIMARY);
    expect(bar).toHaveClass("bg-primary/20");
  });

  it("supports contrast tone", () => {
    render(<V2TopProgressBar visible tone={V2TopProgressBarTone.CONTRAST} />);
    const bar = screen.getByTestId("v2-top-progress-bar");
    expect(bar).toHaveAttribute("data-tone", V2TopProgressBarTone.CONTRAST);
    expect(bar).toHaveClass("bg-foreground/20");
  });
});
