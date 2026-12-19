import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import "../erpHome.locale";
import { useErpHomeCardMenu } from "./useErpHomeCardMenu";

const setup = (cardId: string) => {
  const onActivate = vi.fn();
  const openGuide = vi.fn();
  const { result } = renderHook(() =>
    useErpHomeCardMenu(
      {
        opex: { href: "/opex", onActivate },
        loans: { locked: true, lockedReason: "Chưa có quyền" },
      },
      openGuide,
    ),
  );
  act(() => result.current.openMenu({ cardId, x: 1, y: 2, container: null }));
  const items = result.current.groups.flatMap((group) => group.items);
  const item = (id: string) => items.find((it) => it.id === id)!;
  return { item, onActivate, openGuide, result };
};

describe("useErpHomeCardMenu", () => {
  afterEach(() => vi.restoreAllMocks());

  it("thẻ mở được: xem hướng dẫn, mở trang, mở tab mới", () => {
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    const { item, onActivate, openGuide } = setup("opex");
    item("view-guide").onClick();
    expect(openGuide).toHaveBeenCalledWith("opex");
    item("open-page").onClick();
    expect(onActivate).toHaveBeenCalled();
    item("open-new-tab").onClick();
    expect(open).toHaveBeenCalledWith("/opex", "_blank", "noopener,noreferrer");
  });

  it("thẻ khóa: chỉ xem được hướng dẫn, hai mục kia nêu lý do", () => {
    const { item } = setup("loans");
    expect(item("view-guide").disabled).toBeFalsy();
    expect(item("open-page")).toMatchObject({
      disabled: true,
      disabledReason: "Chưa có quyền",
    });
    expect(item("open-new-tab").disabled).toBe(true);
  });

  it("đóng menu", () => {
    const { result } = setup("opex");
    act(() => result.current.closeMenu());
    expect(result.current.menu).toBeNull();
  });
});
