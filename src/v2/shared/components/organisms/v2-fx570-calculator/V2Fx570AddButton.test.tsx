import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useV2MiniViewStore } from "@/v2/shared/stores/useV2MiniViewStore";
import { V2Fx570AddButton } from "./V2Fx570AddButton";

describe("V2Fx570AddButton", () => {
  beforeEach(() => useV2MiniViewStore.getState().resetMiniViews());

  it("opens another calculator per click and is disabled at 3", () => {
    render(<V2Fx570AddButton />);
    const button = screen.getByTestId("fx570-open-new-btn");
    for (let i = 1; i <= 3; i += 1) {
      expect(button).toBeEnabled();
      fireEvent.click(button);
      expect(Object.keys(useV2MiniViewStore.getState().entries)).toHaveLength(
        i,
      );
    }
    expect(button).toBeDisabled();
    expect(button).toHaveAccessibleName(/3/);
  });
});
