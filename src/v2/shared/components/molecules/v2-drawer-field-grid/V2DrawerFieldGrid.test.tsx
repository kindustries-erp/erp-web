import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { V2DrawerFieldGrid } from "./V2DrawerFieldGrid";

const fields = [
  {
    key: "no",
    label: "Số phiếu",
    required: true,
    render: () => <input aria-label="Số phiếu" />,
  },
  {
    key: "fee",
    label: "CP chế tài",
    error: "Số không âm",
    render: () => <input aria-label="CP chế tài" />,
  },
];

describe("V2DrawerFieldGrid", () => {
  it("mặc định nhãn nằm trên ô (DrawerField)", () => {
    render(<V2DrawerFieldGrid fields={fields} />);
    expect(screen.getByText("Số phiếu")).toBeInTheDocument();
    expect(screen.getByText("Số không âm")).toBeInTheDocument();
  });

  it("labelPosition=left: mỗi trường một dòng, nhãn trước ô, lỗi dưới ô", () => {
    const { container } = render(
      <V2DrawerFieldGrid fields={fields} labelPosition="left" />,
    );
    const rows = container.firstElementChild?.children;
    expect(rows).toHaveLength(2);
    const [label, input] = Array.from(rows![1].children);
    expect(label).toHaveTextContent("CP chế tài");
    expect(input.querySelector("input")).toHaveAttribute(
      "aria-label",
      "CP chế tài",
    );
    expect(rows![1]).toHaveTextContent("Số không âm");
    expect(screen.getByText("*")).toBeInTheDocument();
  });
});
