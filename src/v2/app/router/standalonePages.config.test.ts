import { describe, expect, it } from "vitest";
import { pathToPage } from "@/shared/utils/pageUrl";
import {
  STANDALONE_PAGES,
  resolveStandalonePage,
} from "./standalonePages.config";

describe("standalonePages", () => {
  it("nhận đúng đường dẫn, có hoặc không có dấu / cuối", () => {
    expect(resolveStandalonePage("/garage-reconciliation")).not.toBeNull();
    expect(resolveStandalonePage("/garage-reconciliation/")).not.toBeNull();
    expect(resolveStandalonePage("/finance-reconciliation")).not.toBeNull();
    expect(resolveStandalonePage("/cases-garage")).toBeNull();
    expect(resolveStandalonePage("/")).toBeNull();
  });

  it("không trùng trang trong shell", () => {
    for (const path of Object.keys(STANDALONE_PAGES)) {
      expect(pathToPage(path, "")).toBeNull();
    }
  });
});
