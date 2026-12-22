import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type {
  InvoiceSyncMutations,
  InvoiceSyncStream,
} from "./invoiceSyncDrawerV2.type";
import { mergeImportFiles, useInvoiceXmlImport } from "./useInvoiceXmlImport";

const file = (name: string, size = 3) =>
  new File(["x".repeat(size)], name, { type: "text/xml" });

describe("mergeImportFiles", () => {
  it("giữ thứ tự và bỏ tệp trùng tên + kích thước", () => {
    const a = file("a.xml");
    const merged = mergeImportFiles([a], [file("a.xml"), file("b.zip")]);
    expect(merged.map((f) => f.name)).toEqual(["a.xml", "b.zip"]);
  });

  it("cùng tên khác kích thước vẫn là tệp khác", () => {
    expect(
      mergeImportFiles([file("a.xml", 3)], [file("a.xml", 5)]),
    ).toHaveLength(2);
  });
});

describe("useInvoiceXmlImport", () => {
  it("nhập xong thì đóng lượt theo runId và hiện kết quả", () => {
    const stream = {
      start: vi.fn(() => "run-x"),
      fail: vi.fn(),
      complete: vi.fn(),
    } as unknown as InvoiceSyncStream;
    const result = { created: 1 };
    const mutate = vi.fn((_vars, opts) => opts.onSuccess(result));
    const mutations = {
      importXml: { mutate, isPending: false },
    } as unknown as InvoiceSyncMutations;
    const hook = renderHook(() =>
      useInvoiceXmlImport({ stream, mutations, direction: "IN" }),
    );
    act(() => hook.result.current.addFiles([file("a.xml")]));
    act(() => hook.result.current.handleImport());
    expect(mutate.mock.calls[0][0]).toMatchObject({ runId: "run-x" });
    expect(stream.start).toHaveBeenCalledWith("xml-import");
    expect(stream.complete).toHaveBeenCalledWith("run-x");
    expect(hook.result.current.step).toBe("result");
  });
});
