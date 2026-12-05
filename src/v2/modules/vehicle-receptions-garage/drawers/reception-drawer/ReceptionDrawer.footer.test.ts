import { describe, expect, it, vi } from "vitest";
import type { ReceptionActionsController } from "./ReceptionActions.hook";
import { buildReceptionFooter } from "./ReceptionDrawer.footer";
import type { ReceptionDrawerController } from "./ReceptionDrawer.hook";

const ctl = (over: Partial<ReceptionDrawerController> = {}) =>
  ({
    t: (k: string) => k.split(".").pop(),
    entryMode: false,
    formMode: false,
    isNew: false,
    saving: false,
    close: vi.fn(),
    ...over,
  }) as unknown as ReceptionDrawerController;

const actions = (canCreateCase: boolean) =>
  ({
    can: () => false,
    canUpdate: true,
    canCreateCase,
    open: vi.fn(),
    createCase: vi.fn(),
  }) as unknown as ReceptionActionsController;

const build = (c: ReceptionDrawerController, a: ReceptionActionsController) =>
  buildReceptionFooter({
    ctl: c,
    checks: null,
    actions: a,
    print: vi.fn(),
    saveEntry: vi.fn(),
    saveAndReceive: vi.fn(),
  });

describe("buildReceptionFooter: tạo phiếu dịch vụ", () => {
  it("chế độ xem: nút riêng ở chân drawer, không lặp trong menu", () => {
    const a = actions(true);
    const { buttons, menu } = build(ctl(), a);
    const btn = buttons.find((b) => b.label === "createCase");
    expect(btn).toBeDefined();
    expect(menu.some((m) => "key" in m && m.key === "createCase")).toBe(false);
    btn?.onClick?.();
    expect(a.createCase).toHaveBeenCalled();
    expect(a.open).not.toHaveBeenCalled();
  });

  it("màn nhập một trang: nằm trong menu Thao tác", () => {
    const { buttons, menu } = build(ctl({ entryMode: true }), actions(true));
    expect(buttons.some((b) => b.label === "createCase")).toBe(false);
    expect(menu.some((m) => "key" in m && m.key === "createCase")).toBe(true);
  });

  it("không đủ điều kiện thì không hiện", () => {
    const { buttons, menu } = build(ctl(), actions(false));
    expect(buttons.some((b) => b.label === "createCase")).toBe(false);
    expect(menu.some((m) => "key" in m && m.key === "createCase")).toBe(false);
  });
});
