import { describe, expect, it } from "vitest";
import { pathToPage } from "@/shared/utils/pageUrl";
import { V2_SHELL_SECTIONS } from "@/v2/app/layouts/v2-app-layout/navigation/v2ShellNavigation.config";
import { WORKFLOW_NODE_WIDTH } from "@/v2/core/workflow";
import { parseV2BranchNavId } from "@/v2/shared/types/v2-nav.type";
import { homeLocale } from "../home.locale";
import type { HomeViewer } from "../home.type";
import { buildHomeCanvas, HOME_CARD_HEIGHT } from "./homeCanvas";
import { HOME_LANES } from "./homeLayout.data";
import { flattenMenu, resolveHomeCards } from "./resolveHomeCards";

const viewer = (over: Partial<HomeViewer> = {}): HomeViewer => ({
  isAdmin: false,
  isImpersonating: false,
  can: () => true,
  ...over,
});
const LEGACY_REPLACED_BY_V2 = new Set([
  "cashflow-legacy",
  "garage-cases-legacy",
  "garage-cashflow-legacy",
  "garage-opex-legacy",
]);
const menuItems = V2_SHELL_SECTIONS.flatMap((sec) => flattenMenu(sec.items));
// Mục theo chi nhánh (nhóm Đào Trí) mở lại trang đã có thẻ, nên không có thẻ riêng.
const activeMenuItems = menuItems.filter(
  (item) => !LEGACY_REPLACED_BY_V2.has(item.id) && !parseV2BranchNavId(item.id),
);
const defs = HOME_LANES.flatMap((lane) => lane.cards);

describe("bố cục trang chủ khớp menu", () => {
  it("mỗi mục menu chính có đúng một thẻ và không có thẻ thừa", () => {
    const cardIds = defs.flatMap((d) => (d.v2Id ? [d.id, d.v2Id] : [d.id]));
    expect([...cardIds].sort()).toEqual(
      activeMenuItems.map((i) => i.id).sort(),
    );
  });

  it("đường dẫn của mọi mục menu mở đúng trang", () => {
    for (const item of menuItems) {
      const url = new URL(item.href, "http://erp.local");
      expect(pathToPage(url.pathname, url.search)?.page).toBe(
        parseV2BranchNavId(item.id)?.page ?? item.id,
      );
    }
  });

  it("bản v2 có quyền hợp lệ khớp với bản đang dùng", () => {
    for (const def of defs.filter((d) => d.v2Id)) {
      const base = menuItems.find((i) => i.id === def.id);
      const v2 = menuItems.find((i) => i.id === def.v2Id);
      expect(v2?.permission, def.id).toEqual(base?.permission);
    }
  });
});

describe("buildHomeCanvas", () => {
  const canvas = buildHomeCanvas(
    V2_SHELL_SECTIONS,
    resolveHomeCards(V2_SHELL_SECTIONS, viewer()),
  );

  it("thẻ nằm trong phân hệ và không chồng nhau", () => {
    expect(canvas.nodes).toHaveLength(defs.length);
    canvas.nodes.forEach((a, i) => {
      const inLane = canvas.lanes.some(
        (l) =>
          a.x >= l.x + (l.headerWidth ?? 0) &&
          a.x + WORKFLOW_NODE_WIDTH <= l.x + l.width &&
          a.y >= l.y &&
          a.y + HOME_CARD_HEIGHT <= l.y + l.height,
      );
      expect(inLane, a.id).toBe(true);
      for (const b of canvas.nodes.slice(i + 1)) {
        const apart =
          Math.abs(a.x - b.x) >= WORKFLOW_NODE_WIDTH ||
          Math.abs(a.y - b.y) >= HOME_CARD_HEIGHT;
        expect(apart, `${a.id} chồng ${b.id}`).toBe(true);
      }
    });
  });

  it("mũi tên nối thẻ có thật, thuộc luồng có thật và không trùng", () => {
    const ids = new Set(canvas.nodes.map((n) => n.id));
    const flows = new Set(canvas.flows?.map((f) => f.id));
    for (const edge of canvas.edges) {
      expect(ids.has(edge.source) && ids.has(edge.target), edge.id).toBe(true);
      expect(edge.flows?.every((f) => flows.has(f))).toBe(true);
    }
    expect(new Set(canvas.edges.map((e) => e.id)).size).toBe(
      canvas.edges.length,
    );
  });

  it("tên phân hệ lấy từ menu", () => {
    expect(canvas.lanes[0].title.key).toBe("v2.nav.sections.sales");
  });
});

describe("resolveHomeCards", () => {
  const pick = (over: Partial<HomeViewer>, id: string) =>
    resolveHomeCards(V2_SHELL_SECTIONS, viewer(over)).find(
      (card) => card.id === id,
    );

  it("bản v2 có adminOnly thì chỉ admin tới, bản không adminOnly thì mọi người tới", () => {
    expect(pick({ isAdmin: true }, "erp-customers")?.target.id).toBe(
      "customers-v2",
    );
    expect(pick({}, "erp-customers")?.target.id).toBe("erp-customers");
    expect(pick({}, "journal-entries-finance")).toMatchObject({
      target: { id: "journal-entries-finance" },
      lock: undefined,
    });
  });

  it("khóa thẻ khi thiếu quyền, và khóa trang riêng của admin với người khác", () => {
    expect(pick({ can: () => false }, "erp-bom")?.lock).toBe("permission");
    expect(pick({}, "opex")?.lock).toBe("permission");
    expect(pick({ isAdmin: true }, "opex")?.lock).toBeUndefined();
    expect(pick({}, "erp-bom")?.lock).toBeUndefined();
  });

  it("khóa mục cá nhân khi đăng nhập hộ", () => {
    expect(pick({ isImpersonating: true }, "loans")?.lock).toBe(
      "impersonating",
    );
    expect(pick({}, "loans")?.lock).toBeUndefined();
  });
});

describe("chữ trang chủ", () => {
  const paths = (node: object, prefix = ""): string[] =>
    Object.entries(node).flatMap(([key, value]) =>
      typeof value === "object"
        ? paths(value as object, `${prefix}${key}.`)
        : [`${prefix}${key}`],
    );

  it("bản VI và EN có cùng các khóa", () => {
    expect(paths(homeLocale.en)).toEqual(paths(homeLocale.vi));
  });
});
