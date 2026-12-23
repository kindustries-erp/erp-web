import { describe, expect, it } from "vitest";
import { caseLine } from "../garage-case-quote/mocks/garageQuote.fixture";
import {
  buildGarageCaseLinesPlan,
  createGarageCaseLineDraft,
  createNewGarageCaseLineDraft,
} from "./garageCaseEntryLines.helper";

const line = caseLine({ id: "s", productTypeCode: "DV", partsCost: null });

describe("gia công ngoài (GCN) của dòng hạng mục", () => {
  it("tick GCN là một thay đổi cần lưu dù chưa có giá vốn", () => {
    const draft = createGarageCaseLineDraft(line);
    expect(buildGarageCaseLinesPlan([line], [draft]).changedLines).toEqual([]);
    const { changedLines } = buildGarageCaseLinesPlan(
      [line],
      [{ ...draft, isOutsourced: true }],
    );
    expect(changedLines).toHaveLength(1);
    expect(changedLines[0].payload).toMatchObject({ isOutsourced: true });
    expect(changedLines[0].payload.partsCost).toBeUndefined();
  });

  it("dòng phụ tùng không gửi cờ GCN", () => {
    const part = {
      ...createNewGarageCaseLineDraft(1, "PT"),
      productName: "Lọc gió",
      isOutsourced: true,
    };
    const { addedLines } = buildGarageCaseLinesPlan([], [part]);
    expect(addedLines[0].isOutsourced).toBe(false);
  });
});
