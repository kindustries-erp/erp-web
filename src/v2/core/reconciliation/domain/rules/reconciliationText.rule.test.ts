import { describe, expect, it } from "vitest";
import { scopedReconciliationText } from "./reconciliationText.rule";

const dict: Record<string, string> = {
  "v2.reconciliation.export.title": "1. Tải file",
  "v2.reconciliation.preview.selected": "Đã chọn {{n}}",
  "v2.garage.export.title": "1. Tải file PDV",
};
const t = (key: string, options?: Record<string, unknown>) => {
  const found = dict[key];
  if (!found) return (options?.defaultValue as string) ?? key;
  return found.replace("{{n}}", String(options?.n ?? ""));
};

describe("scopedReconciliationText", () => {
  it("có phạm vi: ưu tiên chữ của module, thiếu thì dùng chữ chung", () => {
    const k = scopedReconciliationText(t, "v2.garage");
    expect(k("export.title")).toBe("1. Tải file PDV");
    expect(k("preview.selected", { n: 2 })).toBe("Đã chọn 2");
  });

  it("không có phạm vi: chữ chung", () => {
    expect(scopedReconciliationText(t)("export.title")).toBe("1. Tải file");
  });
});
