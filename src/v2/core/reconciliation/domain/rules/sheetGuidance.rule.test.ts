import { expect, it, vi } from "vitest";
import { sheetGuidance } from "./sheetGuidance.rule";

const sheet = (key: string) => ({ key, label: `Sheet ${key}`, columns: [] });

it("sheet điền thì hướng dẫn chính nó, sheet tra cứu thì hướng dẫn sheet điền đầu tiên", () => {
  const sheets = ["a", "b", "c"].map(sheet);
  const of = (i: number) =>
    sheetGuidance(sheets, ["a", "b"], sheets[i], vi.fn());
  expect(of(1).guide.sheetLabel).toBe("Sheet b");
  expect(of(1).legend.fillable).toBe(true);
  expect(of(2).guide.sheetLabel).toBe("Sheet a");
  expect(of(2).legend.fillable).toBe(false);
  expect(of(2).legend.fillSheets.map((s) => s.key)).toEqual(["a", "b"]);
});
