import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { V2SectionNav } from "./V2SectionNav";

const items = [
  { key: "info", label: "Thông tin" },
  { key: "netoff", label: "Cấn trừ" },
];

describe("V2SectionNav (điều khiển từ ngoài)", () => {
  it("mục đang chọn theo activeKey, bấm thì gọi onSelect", async () => {
    const onSelect = vi.fn();
    render(
      <V2SectionNav
        items={items}
        ariaLabel="Mục lục"
        activeKey="netoff"
        onSelect={onSelect}
      />,
    );
    const info = screen.getByRole("button", { name: /Thông tin/ });
    expect(screen.getByRole("button", { name: /Cấn trừ/ })).toHaveAttribute(
      "aria-current",
      "location",
    );
    await userEvent.click(info);
    expect(onSelect).toHaveBeenCalledWith("info");
  });
});
