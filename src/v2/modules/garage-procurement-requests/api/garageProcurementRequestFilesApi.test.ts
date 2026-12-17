import { describe, expect, it } from "vitest";
import {
  GARAGE_PR_MAX_FILES,
  garageProcurementRequestAttachments,
  garageProcurementRequestFilesPath,
} from "./garageProcurementRequestFilesApi";

describe("garageProcurementRequestFilesApi", () => {
  it("đường dẫn đính kèm theo id đề nghị, tối đa 5 tệp", () => {
    expect(garageProcurementRequestFilesPath("pr1")).toBe(
      "/api/v2/procurement-requests-garage/pr1/attachments",
    );
    expect(GARAGE_PR_MAX_FILES).toBe(5);
    expect(garageProcurementRequestAttachments.maxFiles).toBe(5);
    expect(typeof garageProcurementRequestAttachments.api("pr1").upload).toBe(
      "function",
    );
  });
});
