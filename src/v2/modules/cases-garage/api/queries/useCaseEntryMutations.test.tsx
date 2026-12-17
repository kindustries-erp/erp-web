import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { GarageCaseEntrySaveStep } from "@/v2/core/cases-garage";
import { casesApi } from "../casesApi";
import { casesKeys } from "./casesKeys";
import {
  CaseEntrySaveError,
  saveCaseEntry,
  useCaseEntryMutations,
} from "./useCaseEntryMutations";

vi.mock("../casesApi", () => ({
  casesApi: {
    update: vi.fn(),
    addLine: vi.fn(),
    replaceLine: vi.fn(),
    removeLine: vi.fn(),
    updateConfig: vi.fn(),
    revert: vi.fn(),
    revertLine: vi.fn(),
  },
}));

const api = vi.mocked(casesApi);
const calls: string[] = [];

const FULL_PLAN = {
  header: { diagnosis: "Kèn hỏng" },
  removedLineIds: ["l3"],
  changedLines: [{ lineId: "l1", payload: { quantity: 2 } }],
  addedLines: [{ productCode: "DV-1", quantity: 1 }],
  config: { internalNotes: "x" },
};

beforeEach(() => {
  calls.length = 0;
  for (const [name, fn] of Object.entries(api)) {
    vi.mocked(fn)
      .mockReset()
      .mockImplementation(async () => {
        calls.push(name);
        return {} as never;
      });
  }
});

describe("saveCaseEntry", () => {
  it("gửi đủ nhóm theo thứ tự header → xóa → sửa → thêm → cấu hình", async () => {
    await saveCaseEntry("c1", FULL_PLAN);
    expect(calls).toEqual([
      "update",
      "removeLine",
      "replaceLine",
      "addLine",
      "updateConfig",
    ]);
    expect(api.update).toHaveBeenCalledWith("c1", { diagnosis: "Kèn hỏng" });
    expect(api.replaceLine).toHaveBeenCalledWith("c1", "l1", { quantity: 2 });
    expect(api.updateConfig).toHaveBeenCalledWith("c1", { internalNotes: "x" });
  });

  it("bỏ qua header và cấu hình khi không đổi", async () => {
    await saveCaseEntry("c1", {
      removedLineIds: [],
      changedLines: [],
      addedLines: [{ productName: "Rửa xe" }],
    });
    expect(calls).toEqual(["addLine"]);
  });

  it("báo giá gửi sau dòng, trước cấu hình; lỗi thì báo bước báo giá", async () => {
    const plan = {
      ...FULL_PLAN,
      header: undefined,
      quote: { discountRate: 10 },
    };
    await saveCaseEntry("c1", plan);
    expect(calls).toEqual([
      "removeLine",
      "replaceLine",
      "addLine",
      "update",
      "updateConfig",
    ]);
    expect(api.update).toHaveBeenCalledWith("c1", {
      quote: { discountRate: 10 },
    });

    api.update.mockRejectedValueOnce(new Error("400"));
    const error = await saveCaseEntry("c1", plan).catch((e) => e);
    expect(error.step).toBe(GarageCaseEntrySaveStep.QUOTE);
  });

  it("lỗi ở nhóm dòng thì dừng, báo đúng bước, không gửi cấu hình", async () => {
    const cause = new Error("400");
    api.replaceLine.mockRejectedValueOnce(cause);
    const error = await saveCaseEntry("c1", FULL_PLAN).catch((e) => e);
    expect(error).toBeInstanceOf(CaseEntrySaveError);
    expect(error.step).toBe(GarageCaseEntrySaveStep.LINES);
    expect(error.cause).toBe(cause);
    expect(api.addLine).not.toHaveBeenCalled();
    expect(api.updateConfig).not.toHaveBeenCalled();
  });
});

describe("useCaseEntryMutations", () => {
  const setup = () => {
    const client = new QueryClient();
    const invalidate = vi.spyOn(client, "invalidateQueries");
    const hook = renderHook(() => useCaseEntryMutations("c1"), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      ),
    });
    return { ...hook, invalidate };
  };

  it("lưu xong tải lại dữ liệu phiếu một lần", async () => {
    const { result, invalidate } = setup();
    await act(() => result.current.saveEntry(FULL_PLAN));
    expect(
      invalidate.mock.calls.filter(
        ([filters]) => filters?.queryKey === casesKeys.all,
      ),
    ).toHaveLength(1);
  });

  it("lưu lỗi vẫn tải lại để thấy phần đã ghi", async () => {
    api.update.mockRejectedValueOnce(new Error("x"));
    const { result, invalidate } = setup();
    await act(() => result.current.saveEntry(FULL_PLAN).catch(() => undefined));
    expect(invalidate).toHaveBeenCalledWith({ queryKey: casesKeys.all });
  });

  it("revert theo dòng gọi revertLine, theo header gọi revert với fields", async () => {
    const { result } = setup();
    await act(() => result.current.revert({ lineId: "l1" }));
    expect(api.revertLine).toHaveBeenCalledWith("c1", "l1");
    await act(() => result.current.revert({ fields: ["diagnosis"] }));
    expect(api.revert).toHaveBeenCalledWith("c1", ["diagnosis"]);
  });
});
