import { describe, expect, it } from "vitest";
import { placeSheetCard } from "./sheetCard.rule";

const box = (left: number, top: number, width: number, height: number) => ({
  left,
  top,
  right: left + width,
  bottom: top + height,
});
const base = {
  grid: box(0, 100, 1440, 760),
  viewport: { width: 1440, height: 900 },
  height: 150,
  panel: null,
};

describe("placeSheetCard", () => {
  it("nằm trên ô; hàng đầu thì nằm dưới", () => {
    expect(placeSheetCard({ ...base, cell: box(500, 500, 100, 28) })).toEqual({
      left: 380,
      top: 344,
      width: 620,
    });
    const first = placeSheetCard({ ...base, cell: box(500, 190, 100, 28) });
    expect(first?.top).toBe(224);
  });

  it("danh sách mở thì đứng bên rộng hơn, không chồng lên", () => {
    const panel = box(900, 530, 320, 300);
    const cell = box(900, 500, 100, 28);
    const left = placeSheetCard({ ...base, cell, panel })!;
    expect(left.left + left.width).toBeLessThanOrEqual(panel.left);
    expect(left.top).toBe(534);
    const near = { ...base, cell: box(60, 500, 100, 28) };
    const right = placeSheetCard({ ...near, panel: box(60, 530, 320, 300) })!;
    expect(right.left).toBe(388);
  });

  it("hết chỗ cạnh danh sách, hoặc ô cuộn khuất thì không hiện", () => {
    const cell = box(100, 500, 100, 28);
    const viewport = { width: 600, height: 900 };
    const panel = box(100, 530, 400, 300);
    expect(placeSheetCard({ ...base, viewport, cell, panel })).toBeNull();
    expect(
      placeSheetCard({ ...base, cell: box(500, 120, 100, 28) }),
    ).toBeNull();
  });
});
