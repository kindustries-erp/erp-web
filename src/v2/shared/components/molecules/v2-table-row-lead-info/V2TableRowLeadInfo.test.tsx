import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { V2TableRowLeadInfo } from "./V2TableRowLeadInfo";

const ROW = { code: " PDV-1 ", plate: null as string | null };
const ITEMS = [
  {
    key: "code",
    label: "Mã",
    value: (r: typeof ROW) => r.code,
    className: () => "text-success",
  },
  { key: "plate", label: "Biển số", value: (r: typeof ROW) => r.plate },
];

describe("V2TableRowLeadInfo", () => {
  it("hiện từng thông tin kèm title, rỗng thì gạch ngang", () => {
    render(<V2TableRowLeadInfo row={ROW} items={ITEMS} />);
    expect(screen.getByText("PDV-1")).toHaveAttribute("title", "PDV-1");
    expect(screen.getByText("PDV-1")).toHaveClass("text-success");
    expect(screen.getByText("—")).toBeInTheDocument();
    expect(screen.getByTestId("row-lead-info")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("không có thông tin nào thì không vẽ gì", () => {
    const { container } = render(<V2TableRowLeadInfo row={ROW} items={[]} />);
    expect(container).toBeEmptyDOMElement();
  });
});
