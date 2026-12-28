import { describe, expect, it, vi } from "vitest";
import { uploadV2PendingFiles } from "./uploadV2PendingFiles";
import type { V2OwnerFilesApi } from "./v2FilesApi";

const file = new File(["x"], "a.pdf");
const apiWith = (upload: () => Promise<unknown>) =>
  ({ upload: vi.fn(upload) }) as unknown as V2OwnerFilesApi;

describe("uploadV2PendingFiles", () => {
  it("không có tệp thì không gọi API", async () => {
    const api = apiWith(async () => []);
    expect(await uploadV2PendingFiles(api, [])).toBe(true);
    expect(api.upload).not.toHaveBeenCalled();
  });

  it("tải các tệp chờ", async () => {
    const api = apiWith(async () => []);
    expect(await uploadV2PendingFiles(api, [file])).toBe(true);
    expect(api.upload).toHaveBeenCalledWith([file]);
  });

  it("tải lỗi thì trả false, không ném lỗi", async () => {
    const api = apiWith(async () => {
      throw new Error("500");
    });
    expect(await uploadV2PendingFiles(api, [file])).toBe(false);
  });
});
