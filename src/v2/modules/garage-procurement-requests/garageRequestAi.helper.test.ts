import { describe, expect, it } from "vitest";
import type { AiReadLine } from "@/v2/core/ai-hub";
import { emptyProcurementLine } from "@/v2/core/procurement";
import {
  applyAiLinesToForm,
  garagePrAttachmentsPath,
  isAiReadableFile,
  isFilledLine,
} from "./garageRequestAi.helper";

const aiLine: AiReadLine = {
  key: "ai-1",
  itemName: "Lọc dầu",
  itemCode: "PT-0001",
  unit: "Cái",
  qty: 2,
  estUnitPrice: 150000,
  itemType: "PT",
  lineType: "GOODS",
  isNew: false,
};
const unitNote = (unit: string) => `ĐVT: ${unit}`;

describe("garageRequestAi.helper", () => {
  it("map dòng AI sang dòng form, đơn vị vào Ghi chú", () => {
    const [line] = applyAiLinesToForm([], [aiLine], "append", unitNote);
    expect(line).toMatchObject({
      lineType: "GOODS",
      itemCode: "PT-0001",
      itemName: "Lọc dầu",
      description: "ĐVT: Cái",
      qty: "2",
      price: "150000",
    });
  });

  it("thêm vào cuối bỏ dòng trống mặc định; thay toàn bộ bỏ dòng cũ", () => {
    const filled = { ...emptyProcurementLine(), itemName: "Dầu" };
    const current = [emptyProcurementLine(), filled];
    const appended = applyAiLinesToForm(current, [aiLine], "append", unitNote);
    expect(appended.map((l) => l.itemName)).toEqual(["Dầu", "Lọc dầu"]);
    const replaced = applyAiLinesToForm(current, [aiLine], "replace", unitNote);
    expect(replaced.map((l) => l.itemName)).toEqual(["Lọc dầu"]);
    expect(isFilledLine(emptyProcurementLine())).toBe(false);
  });

  it("nhận diện tệp AI đọc được và đường dẫn đính kèm", () => {
    const file = (fileName: string, mimeType: string | null) =>
      ({ fileName, mimeType }) as never;
    expect(isAiReadableFile(file("a.pdf", "application/pdf"))).toBe(true);
    expect(isAiReadableFile(file("a.JPG", null))).toBe(true);
    expect(isAiReadableFile(file("a.xlsx", "application/vnd.ms-excel"))).toBe(
      false,
    );
    expect(garagePrAttachmentsPath("r1")).toBe(
      "/api/v2/procurement-requests-garage/r1/attachments",
    );
  });
});
