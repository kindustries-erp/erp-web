import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useV2ShellSearchModal } from "../useV2ShellSearchModal";

const openSectionProcess = vi.hoisted(() => vi.fn());
vi.mock("../../adapters/useV2ShellNavigate", () => ({
  openSectionProcess,
  openShellNavItem: (id: string, navigate: (page: string) => void) =>
    navigate(id),
}));

describe("useV2ShellSearchModal", () => {
  const handleTabSelect = vi.fn();
  const navigate = vi.fn();
  const setup = () => {
    const hook = renderHook(() =>
      useV2ShellSearchModal({ handleTabSelect, navigate }),
    );
    act(() => hook.result.current.setOpen(true));
    return hook;
  };

  beforeEach(() => vi.clearAllMocks());

  it("chọn câu Tôi muốn: mở trang quy trình kèm câu, rồi đóng modal", () => {
    const { result } = setup();
    act(() =>
      result.current.handleSelect({
        id: "intent:accounting:accrual",
        title: "Trích trước doanh thu, chi phí",
        section: "intent",
        processGroup: "accounting",
        intentId: "accrual",
      }),
    );
    expect(openSectionProcess).toHaveBeenCalledWith("accounting", "accrual");
    expect(navigate).not.toHaveBeenCalled();
    expect(result.current.open).toBe(false);
  });

  it("chọn mục menu và tab đang mở vẫn như cũ", () => {
    const { result } = setup();
    act(() =>
      result.current.handleSelect({
        id: "opex",
        title: "Chi phí",
        section: "menu",
      }),
    );
    expect(navigate).toHaveBeenCalledWith("opex");
    act(() =>
      result.current.handleSelect({
        id: "opex",
        title: "Chi phí",
        section: "open-tab",
        instanceId: "opex__2",
      }),
    );
    expect(handleTabSelect).toHaveBeenCalledWith("opex__2");
    expect(openSectionProcess).not.toHaveBeenCalled();
  });
});
