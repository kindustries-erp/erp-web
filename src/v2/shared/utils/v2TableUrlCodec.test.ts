import { describe, expect, it } from "vitest";
import { decodeV2ListRecord, encodeV2ListRecord } from "./v2TableUrlCodec";
import { parseV2TableQuery } from "./v2TableUrl";
import { updateV2SearchParams } from "./v2Url";

describe("v2TableUrlCodec", () => {
  it("giữ nguyên giá trị có dấu phân tách và tiếng Việt", () => {
    const record = {
      statusName: ["Kết thúc", "a,b;c:d*e", ""],
      "col:x": ["{y}"],
    };
    expect(decodeV2ListRecord(encodeV2ListRecord(record))).toEqual(record);
  });

  it("vẫn đọc link JSON cũ", () => {
    const params = new URLSearchParams({
      "cases.cf": JSON.stringify({ statusName: ["Kết thúc"] }),
    });
    expect(parseV2TableQuery(params, "cases").columnFilters).toEqual({
      statusName: ["Kết thúc"],
    });
  });

  it("URL giữ dấu : , ; để dễ đọc", () => {
    window.history.replaceState(null, "", "/x");
    updateV2SearchParams((params) => params.set("cf", "a:1,2;b:3"));
    expect(window.location.search).toBe("?cf=a:1,2;b:3");
  });
});
