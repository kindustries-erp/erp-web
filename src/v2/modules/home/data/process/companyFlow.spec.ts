import { describe, expect, it } from "vitest";
import { V2_SHELL_SECTIONS } from "@/v2/app/layouts/v2-app-layout/navigation/v2ShellNavigation.config";
import { WORKFLOW_NODE_WIDTH } from "@/v2/core/workflow";
import type { HomeViewer } from "../../home.type";
import { homeLocale } from "../../home.locale";
import { HOME_EDGES } from "../homeFlows.data";
import { HOME_LANES } from "../homeLayout.data";
import {
  buildCompanyFlow,
  COMPANY_NODE_ID,
  COMPANY_REPORTS_ID,
  deriveGroupLinks,
} from "./companyFlow";

const viewer = (over: Partial<HomeViewer> = {}): HomeViewer => ({
  isAdmin: false,
  isImpersonating: false,
  can: () => true,
  ...over,
});
const build = (over: Partial<HomeViewer> = {}) =>
  buildCompanyFlow(V2_SHELL_SECTIONS, viewer(over));
const laneOf = (cardId: string) =>
  HOME_LANES.find((lane) =>
    lane.cards.some((c) => c.id === cardId || c.v2Id === cardId),
  )?.id;
const columnOf = (view: ReturnType<typeof build>, nodeId: string) => {
  const node = view.canvas.nodes.find((n) => n.id === nodeId);
  return view.canvas.columns.find(
    (c) => node && node.x >= c.x && node.x < c.x + c.width,
  )?.id;
};

describe("deriveGroupLinks", () => {
  it("mỗi liên kết giữa hai phân hệ đều có căn cứ trong HOME_EDGES", () => {
    const links = deriveGroupLinks();
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) {
      const backed = HOME_EDGES.some(
        (e) =>
          laneOf(e.source) === link.source && laneOf(e.target) === link.target,
      );
      expect(backed, link.id).toBe(true);
      expect(link.source).not.toBe(link.target);
    }
  });

  it("gồm các liên kết đã biết: mua hàng → kho, bán hàng và garage → kế toán", () => {
    const ids = deriveGroupLinks().map((l) => l.id);
    expect(ids).toContain("sec-purchasing__sec-inventory");
    expect(ids).toContain("sec-sales__sec-accounting");
    expect(ids).toContain("sec-garage__sec-accounting");
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("buildCompanyFlow", () => {
  it("Doanh nghiệp ở cột đầu, Kế toán và Báo cáo ở cột riêng bên phải", () => {
    const view = build();
    expect(columnOf(view, COMPANY_NODE_ID)).toBe("start");
    expect(columnOf(view, "sec-accounting")).toBe("accounting");
    expect(columnOf(view, COMPANY_REPORTS_ID)).toBe("reports");
    expect(columnOf(view, "sec-sales")).toBe("operate");
    expect(columnOf(view, "sec-inventory")).toBe("downstream");
    const order = view.canvas.columns.map((c) => c.id);
    expect(order).toEqual([
      "start",
      "operate",
      "downstream",
      "accounting",
      "reports",
    ]);
    const others = view.canvas.nodes.filter(
      (n) => columnOf(view, n.id) === "accounting",
    );
    expect(others.map((n) => n.id)).toEqual(["sec-accounting"]);
  });

  it("không vẽ nhóm ngoài dòng chảy (Trang chủ, Cá nhân, Quản trị)", () => {
    const ids = build().canvas.nodes.map((n) => n.id);
    for (const id of ["sec-dashboard", "sec-personal", "sec-admin"])
      expect(ids).not.toContain(id);
  });

  it("mũi tên nối thẻ có thật, không trùng; mũi tên dẫn nhập là nét đứt", () => {
    const { canvas } = build();
    const ids = new Set(canvas.nodes.map((n) => n.id));
    const flowIds = new Set((canvas.flows ?? []).map((f) => f.id));
    const edgeIds = canvas.edges.map((e) => e.id);
    expect(new Set(edgeIds).size).toBe(edgeIds.length);
    for (const edge of canvas.edges) {
      expect(ids.has(edge.source), edge.id).toBe(true);
      expect(ids.has(edge.target), edge.id).toBe(true);
      for (const flow of edge.flows ?? []) expect(flowIds.has(flow)).toBe(true);
      expect(Boolean(edge.dashed), edge.id).toBe(
        edge.source === COMPANY_NODE_ID,
      );
    }
    const real = canvas.edges.filter(
      (e) => !e.dashed && e.target !== COMPANY_REPORTS_ID,
    );
    const derived = new Set(deriveGroupLinks().map((l) => l.id));
    for (const edge of real) expect(derived.has(edge.id), edge.id).toBe(true);
  });

  it("thẻ không chồng nhau và nằm trong cột", () => {
    const { canvas } = build();
    canvas.nodes.forEach((a, i) => {
      expect(
        canvas.columns.some(
          (c) => a.x >= c.x && a.x + WORKFLOW_NODE_WIDTH <= c.x + c.width,
        ),
      ).toBe(true);
      expect(a.y + (canvas.cardMinHeight ?? 0)).toBeLessThanOrEqual(
        canvas.columns[0].height,
      );
      for (const b of canvas.nodes.slice(i + 1))
        expect(a.x !== b.x || a.y !== b.y, `${a.id} chồng ${b.id}`).toBe(true);
    });
  });

  it("nhóm không mở được trang nào thì không vẽ; Kế toán vẫn có mặt nhưng khóa", () => {
    const garageOnly = build({
      can: (req) =>
        !req ||
        [req].flat().some((r) => String(r.collection).startsWith("garage")),
    });
    const ids = garageOnly.groups.map((g) => g.id);
    expect(ids).toContain("sec-garage");
    expect(ids).toContain("sec-accounting");
    expect(ids).not.toContain("sec-sales");
    expect(
      garageOnly.groups.find((g) => g.id === "sec-accounting")?.firstPage,
    ).toBeUndefined();
    expect(garageOnly.reportPage).toBeUndefined();
    const nodeIds = new Set(garageOnly.canvas.nodes.map((n) => n.id));
    for (const edge of garageOnly.canvas.edges) {
      expect(nodeIds.has(edge.source)).toBe(true);
      expect(nodeIds.has(edge.target)).toBe(true);
    }
  });

  it("Kế toán có trang quy trình riêng; mỗi nhóm mở được có trang đầu tiên", () => {
    const view = build();
    expect(
      view.groups.find((g) => g.id === "sec-accounting")?.processGroup,
    ).toBe("accounting");
    for (const group of view.groups)
      expect(group.firstPage, group.id).toBeTruthy();
    expect(view.reportPage?.id).toBe("financial-statements-finance");
  });

  it("tên cột có đủ tiếng Việt và tiếng Anh", () => {
    for (const column of build().canvas.columns) {
      const id = column.id as keyof typeof homeLocale.vi.company.columns;
      expect(homeLocale.vi.company.columns[id]).toBeTruthy();
      expect(homeLocale.en.company.columns[id]).toBeTruthy();
    }
  });
});
