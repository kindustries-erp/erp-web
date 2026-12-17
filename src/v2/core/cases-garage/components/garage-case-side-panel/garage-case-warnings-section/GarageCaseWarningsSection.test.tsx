import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import "../../../garageCases.locale";
import "../garageCaseSidePanel.locale";
import { GarageCaseWarningsSection } from "./GarageCaseWarningsSection";

describe("GarageCaseWarningsSection", () => {
  it("liệt kê từng cảnh báo kèm số lượng", () => {
    render(<GarageCaseWarningsSection codes={["NO_DETAIL", "COST_MISSING"]} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText(/\(2\)/)).toBeInTheDocument();
  });

  it("không có cảnh báo thì không hiện gì", () => {
    const { container } = render(<GarageCaseWarningsSection codes={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
