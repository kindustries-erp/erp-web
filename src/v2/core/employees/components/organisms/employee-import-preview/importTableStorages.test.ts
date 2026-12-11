import { describe, expect, it } from "vitest";
import {
  IMPORT_NO_PREFERENCES,
  IMPORT_NO_VIEW_PRESETS,
} from "./importTableStorages";

describe("importTableStorages", () => {
  it("không đọc lại gì sau khi lưu (bảng tạm không nhớ cột/chế độ xem)", () => {
    for (const storage of [IMPORT_NO_PREFERENCES, IMPORT_NO_VIEW_PRESETS]) {
      storage.save("employee-import-rows", {} as never);
      expect(storage.load("employee-import-rows")).toBeNull();
      expect(() => storage.clear("employee-import-rows")).not.toThrow();
    }
  });
});
