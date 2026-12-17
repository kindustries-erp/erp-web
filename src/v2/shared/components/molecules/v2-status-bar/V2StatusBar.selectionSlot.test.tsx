import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { V2StatusBar } from "./V2StatusBar";

describe("V2StatusBar selectionSlot", () => {
  it("render slot chọn dòng trước cụm tiện ích", () => {
    render(
      <V2StatusBar
        breadcrumbs={[{ label: "Bán hàng" }]}
        selectionSlot={<span>SLOT CHỌN DÒNG</span>}
      />,
    );
    expect(screen.getByText("SLOT CHỌN DÒNG")).toBeInTheDocument();
  });
});
