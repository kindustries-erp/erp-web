import * as React from "react";
import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  V2DrawerLayerProvider,
  useV2OverlayZIndex,
} from "./V2DrawerLayerContext";

const overlayIn = (layer: number | null, base: number) =>
  renderHook(() => useV2OverlayZIndex(base), {
    wrapper: ({ children }) =>
      layer === null ? (
        <>{children}</>
      ) : (
        <V2DrawerLayerProvider zIndex={layer}>{children}</V2DrawerLayerProvider>
      ),
  }).result.current;

describe("useV2OverlayZIndex", () => {
  it("ngoài drawer hoặc drawer thấp hơn thì giữ lớp mặc định", () => {
    expect(overlayIn(null, 450)).toBeUndefined();
    expect(overlayIn(50, 450)).toBeUndefined();
  });

  it("drawer cao hơn lớp mặc định (toàn màn hình, trên drawer v1) thì nổi trên drawer", () => {
    expect(overlayIn(660, 450)).toBe(661);
    expect(overlayIn(60, 50)).toBe(61);
  });
});
