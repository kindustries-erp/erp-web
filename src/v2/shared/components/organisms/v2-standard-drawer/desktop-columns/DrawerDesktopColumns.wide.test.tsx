import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { V2StandardDrawer } from "../V2StandardDrawer";

const renderDrawer = (wideRightPanel?: boolean) =>
  render(
    <V2StandardDrawer
      open
      onClose={() => undefined}
      title="T"
      layout="2-columns"
      wideRightPanel={wideRightPanel}
      rightPanel={<span>phải</span>}
    >
      <span>trái</span>
    </V2StandardDrawer>,
  );

describe("V2StandardDrawer wideRightPanel", () => {
  it("cột phải co giãn khi bật, giữ bề rộng cố định khi không bật", () => {
    const { unmount } = renderDrawer(true);
    const panel = () => screen.getByTestId("drawer-desktop-right-panel");
    expect(panel()).toHaveClass("lg:flex-1");
    expect(panel()).not.toHaveClass("lg:w-72");
    unmount();
    renderDrawer();
    expect(panel()).toHaveClass("shrink-0", "lg:w-72");
  });
});
