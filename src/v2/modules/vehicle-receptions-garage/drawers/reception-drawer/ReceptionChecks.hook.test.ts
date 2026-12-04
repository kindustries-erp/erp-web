import { describe, expect, it, vi } from "vitest";
import type { ReceptionChecksController } from "./ReceptionChecks.hook";

vi.mock("../../api", () => ({ useVehicleReceptionMutations: () => ({}) }));
vi.mock("../../hooks/useReceptionToast", () => ({
  useReceptionToast: () => ({}),
}));

const { mergeChecks } = await import("./ReceptionChecks.hook");

const ctl = (p: Partial<ReceptionChecksController>) =>
  ({
    editable: true,
    dirty: false,
    saving: false,
    save: vi.fn(async () => true),
    ...p,
  }) as unknown as ReceptionChecksController;

describe("mergeChecks", () => {
  it("không lần kiểm nào sửa được thì không có nút lưu", () => {
    expect(mergeChecks([ctl({ editable: false })])).toBeNull();
  });

  it("chỉ tính lần kiểm sửa được; dirty khi một lần có thay đổi", () => {
    const locked = ctl({ editable: false, dirty: true });
    const open = ctl({ dirty: false });
    expect(mergeChecks([locked, open])?.dirty).toBe(false);
    expect(mergeChecks([locked, ctl({ dirty: true })])?.dirty).toBe(true);
  });

  it("lưu lần lượt và dừng khi một lần lỗi", async () => {
    const fail = ctl({ save: vi.fn(async () => false) });
    const next = ctl({});
    const merged = mergeChecks([fail, next])!;
    expect(await merged.save()).toBe(false);
    expect(next.save).not.toHaveBeenCalled();
  });
});
