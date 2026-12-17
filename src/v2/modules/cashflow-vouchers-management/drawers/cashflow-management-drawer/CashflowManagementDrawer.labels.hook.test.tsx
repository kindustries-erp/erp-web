import type * as React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";

const api = vi.hoisted(() => ({ update: vi.fn() }));
vi.mock("../../api/cashflowManagementApi", () => ({
  cashflowManagementApi: api,
}));

import { useCashflowDrawerLabels } from "./CashflowManagementDrawer.labels.hook";
import {
  cashflowDetailFixture,
  seededCashflowClient,
} from "./cashflowManagementDrawer.fixtures";

const setup = () => {
  const client = seededCashflowClient();
  return renderHook(({ id }) => useCashflowDrawerLabels(id), {
    initialProps: { id: "v1" as string | null },
    wrapper: ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    ),
  });
};

describe("useCashflowDrawerLabels", () => {
  // Thân có ngoặc: trả mock ra thì vitest coi là hàm dọn và gọi thêm một lần.
  beforeEach(() => {
    api.update.mockReset().mockResolvedValue({});
  });

  it("chỉ gửi trường đã đổi rồi thoát chế độ sửa", async () => {
    const { result } = setup();
    act(() => result.current.start(cashflowDetailFixture));
    expect(result.current).toMatchObject({ editing: true, dirty: false });
    act(() => result.current.change({ note: "mới" }));
    expect(result.current.dirty).toBe(true);

    await act(() => result.current.save());
    expect(api.update).toHaveBeenCalledWith("v1", { note: "mới" });
    expect(result.current.editing).toBe(false);
  });

  it("lưu xong muộn không đóng phiên sửa của dòng khác", async () => {
    let finish: () => void = () => {};
    api.update.mockImplementation(
      () => new Promise<void>((resolve) => (finish = resolve)),
    );
    const { result, rerender } = setup();
    act(() => result.current.start(cashflowDetailFixture));
    act(() => result.current.change({ note: "mới" }));
    let saving: Promise<void> = Promise.resolve();
    act(() => {
      saving = result.current.save();
    });
    await vi.waitFor(() => expect(api.update).toHaveBeenCalled());

    rerender({ id: "v2" });
    act(() => result.current.start({ ...cashflowDetailFixture, id: "v2" }));
    await act(async () => {
      finish();
      await saving;
    });
    expect(result.current.editing).toBe(true);
  });

  it("lưu lỗi thì giữ bản nháp; sang dòng khác thì về chế độ xem", async () => {
    api.update.mockRejectedValue(new Error("x"));
    const { result, rerender } = setup();
    act(() => result.current.start(cashflowDetailFixture));
    act(() => result.current.change({ note: "mới" }));
    await act(() => result.current.save());
    expect(result.current.draft?.note).toBe("mới");

    rerender({ id: "v2" });
    expect(result.current).toMatchObject({ editing: false, dirty: false });
  });
});
