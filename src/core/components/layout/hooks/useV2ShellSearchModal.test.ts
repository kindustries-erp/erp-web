// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { act, fireEvent, renderHook } from "@testing-library/react";
import type { PageKey } from "@/shared/types";
import { useV2ShellSearchModal } from "./useV2ShellSearchModal";

function setup() {
  const handleTabSelect = vi.fn<(instanceId: string) => void>();
  const navigate = vi.fn<(page: PageKey) => void>();
  const hook = renderHook(() =>
    useV2ShellSearchModal({ handleTabSelect, navigate }),
  );
  return { hook, handleTabSelect, navigate };
}

describe("useV2ShellSearchModal", () => {
  it("Ctrl+K và Cmd+K bật/tắt modal", () => {
    const { hook } = setup();
    expect(hook.result.current.open).toBe(false);

    act(() => {
      fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    });
    expect(hook.result.current.open).toBe(true);

    act(() => {
      fireEvent.keyDown(window, { key: "K", metaKey: true });
    });
    expect(hook.result.current.open).toBe(false);
  });

  it("chọn tab đang mở thì chuyển đúng instance và đóng modal", () => {
    const { hook, handleTabSelect, navigate } = setup();
    act(() => hook.result.current.setOpen(true));

    act(() => {
      hook.result.current.handleSelect({
        id: "sales-orders__2",
        title: "Đơn bán hàng #2",
        section: "open-tab",
        instanceId: "sales-orders__2",
      });
    });

    expect(handleTabSelect).toHaveBeenCalledWith("sales-orders__2");
    expect(navigate).not.toHaveBeenCalled();
    expect(hook.result.current.open).toBe(false);
  });

  it("chọn mục menu thì điều hướng theo pageKey", () => {
    const { hook, handleTabSelect, navigate } = setup();
    act(() => hook.result.current.setOpen(true));

    act(() => {
      hook.result.current.handleSelect({
        id: "customers",
        title: "Khách hàng",
      });
    });

    expect(navigate).toHaveBeenCalledWith("customers");
    expect(handleTabSelect).not.toHaveBeenCalled();
    expect(hook.result.current.open).toBe(false);
  });
});
