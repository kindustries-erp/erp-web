import { describe, expect, it } from "vitest";
import { V2_SHELL_SECTIONS } from "@/v2/app/layouts/v2-app-layout/navigation/v2ShellNavigation.config";
import { WORKFLOW_NODE_WIDTH } from "@/v2/core/workflow";
import type { HomeViewer } from "../../home.type";
import { homeLocale } from "../../home.locale";
import { HOME_EDGES } from "../homeFlows.data";
import {
  buildCompanyFlow,
  COMPANY_ACCOUNTING_ID,
  COMPANY_REPORTS_ID,
  companyCardId,
  unitLedgerId,
} from "./companyFlow";
import { ORG_DEPARTMENTS, ORG_UNITS } from "./orgStructure.data";

const viewer = (over: Partial<HomeViewer> = {}): HomeViewer => ({
  isAdmin: false,
  isImpersonating: false,
  can: () => true,
  ...over,
});
const build = (over: Partial<HomeViewer> = {}) =>
  buildCompanyFlow(V2_SHELL_SECTIONS, viewer(over));
const columnOf = (view: ReturnType<typeof build>, nodeId: string) => {
  const node = view.canvas.nodes.find((n) => n.id === nodeId);
  return view.canvas.columns.find(
    (c) => node && node.x >= c.x && node.x < c.x + c.width,
  )?.id;
};
const laneOf = (view: ReturnType<typeof build>, nodeId: string) => {
  const node = view.canvas.nodes.find((n) => n.id === nodeId);
  return view.canvas.lanes.find(
    (l) => node && node.y >= l.y && node.y < l.y + l.height,
  )?.id;
};
const garageOnly = () =>
  build({
    can: (req) =>
      !req ||
      [req].flat().some((r) => String(r.collection).startsWith("garage")),
  });

describe("buildCompanyFlow", () => {
  it("mỗi phòng ban công ty và mỗi đơn vị con là một hàng, công ty ở trên", () => {
    const view = build();
    expect(view.canvas.lanes.map((l) => l.id)).toEqual([
      ...ORG_DEPARTMENTS.map((d) => `dept/${d.id}`),
      ...ORG_UNITS.map((u) => `unit-lane/${u.id}`),
    ]);
    const ys = view.canvas.lanes.map((l) => l.y);
    expect([...ys].sort((a, b) => a - b)).toEqual(ys);
    expect(view.lanes.map((l) => l.region)).toEqual([
      ...ORG_DEPARTMENTS.map(() => "company"),
      ...ORG_UNITS.map(() => "units"),
      "accounting",
    ]);
  });

  it("thẻ phân hệ nằm đúng hàng của phòng ban; thẻ đơn vị ghi tên phòng ban", () => {
    const view = build();
    const purchasing = companyCardId("dept/purchasing", "purchasing");
    expect(laneOf(view, purchasing)).toBe("dept/purchasing");
    expect(columnOf(view, purchasing)).toBe("org");
    const garageBuy = companyCardId("unit-lane/garage", "purchasing");
    expect(laneOf(view, garageBuy)).toBe("unit-lane/garage");
    const node = view.canvas.nodes.find((n) => n.id === garageBuy);
    expect(node?.group?.key).toBe("v2.home.company.org.departments.purchasing");
    const lvlSales = view.canvas.nodes.find(
      (n) => n.id === companyCardId("unit-lane/lvl", "sales"),
    );
    expect(lvlSales?.badges?.[0].key).toBe(
      "v2.home.company.org.notes.noInvoice",
    );
  });

  it("cột Kế toán có sổ công ty và sổ từng đơn vị con, tất cả hợp nhất về báo cáo", () => {
    const view = build();
    expect(view.canvas.columns.map((c) => c.id)).toEqual([
      "org",
      "accounting",
      "reports",
    ]);
    const ledgers = [
      COMPANY_ACCOUNTING_ID,
      ...ORG_UNITS.map((u) => unitLedgerId(u.id)),
    ];
    for (const id of ledgers) {
      expect(columnOf(view, id), id).toBe("accounting");
      expect(
        view.canvas.edges.some(
          (e) => e.source === id && e.target === COMPANY_REPORTS_ID,
        ),
        id,
      ).toBe(true);
    }
    for (const unit of ORG_UNITS)
      expect(laneOf(view, unitLedgerId(unit.id))).toBe(`unit-lane/${unit.id}`);
    expect(columnOf(view, COMPANY_REPORTS_ID)).toBe("reports");
    const accounting = view.canvas.nodes.find(
      (n) => n.id === COMPANY_ACCOUNTING_ID,
    );
    expect(accounting?.group?.key).toBe("v2.home.company.org.ownBooks");
  });

  it("mũi tên nối thẻ có thật, không trùng; mũi tên nét liền đều có căn cứ trong HOME_EDGES", () => {
    const view = build();
    const { canvas } = view;
    const ids = new Set(canvas.nodes.map((n) => n.id));
    const flowIds = new Set((canvas.flows ?? []).map((f) => f.id));
    const edgeIds = canvas.edges.map((e) => e.id);
    expect(new Set(edgeIds).size).toBe(edgeIds.length);
    const defOf = new Map(
      view.lanes.flatMap((lane) =>
        lane.cards.map((card) => [card.nodeId, card.defId] as const),
      ),
    );
    for (const edge of canvas.edges) {
      expect(ids.has(edge.source), edge.id).toBe(true);
      expect(ids.has(edge.target), edge.id).toBe(true);
      for (const flow of edge.flows ?? []) expect(flowIds.has(flow)).toBe(true);
      if (edge.dashed || edge.target === COMPANY_REPORTS_ID) continue;
      const source = defOf.get(edge.source);
      const target = defOf.get(edge.target);
      const backed = HOME_EDGES.some(
        (e) => e.source === source && (target ? e.target === target : true),
      );
      expect(backed, edge.id).toBe(true);
    }
    const has = (source: string, target: string) =>
      canvas.edges.some((e) => e.source === source && e.target === target);
    expect(
      has(
        companyCardId("dept/purchasing", "purchasing"),
        companyCardId("dept/inventory", "erp-inventory-vouchers"),
      ),
    ).toBe(true);
    expect(
      has(
        companyCardId("dept/sales", "erp-sales-orders"),
        COMPANY_ACCOUNTING_ID,
      ),
    ).toBe(true);
    expect(
      has(companyCardId("unit-lane/garage", "service"), unitLedgerId("garage")),
    ).toBe(true);
    // Phòng ban công ty không nối thẳng sang sổ của đơn vị con và ngược lại.
    expect(
      canvas.edges.some(
        (e) => e.source.startsWith("dept/") && e.target.startsWith("unit"),
      ),
    ).toBe(false);
    expect(
      canvas.edges.some(
        (e) =>
          e.source.startsWith("unit-lane/") &&
          e.target === COMPANY_ACCOUNTING_ID,
      ),
    ).toBe(false);
  });

  it("đơn vị chưa có liên kết thật vẫn chuyển số liệu về sổ của mình bằng nét đứt", () => {
    const { canvas } = build();
    for (const unit of ["vinfast", "lvl"]) {
      const posting = canvas.edges.filter(
        (e) => e.target === unitLedgerId(unit),
      );
      expect(posting, unit).toHaveLength(1);
      expect(posting[0].dashed, unit).toBe(true);
    }
  });

  it("thẻ không chồng nhau và nằm trong cột", () => {
    const { canvas } = build();
    canvas.nodes.forEach((a, i) => {
      expect(
        canvas.columns.some(
          (c) => a.x >= c.x && a.x + WORKFLOW_NODE_WIDTH <= c.x + c.width,
        ),
        a.id,
      ).toBe(true);
      expect(a.y + (canvas.cardMinHeight ?? 0)).toBeLessThanOrEqual(
        canvas.columns[0].height,
      );
      for (const b of canvas.nodes.slice(i + 1))
        expect(a.x !== b.x || a.y !== b.y, `${a.id} chồng ${b.id}`).toBe(true);
    });
  });

  it("hàng không mở được trang nào thì không vẽ; kế toán công ty vẫn có mặt nhưng khóa", () => {
    const view = garageOnly();
    expect(view.canvas.lanes.map((l) => l.id)).toEqual(["unit-lane/garage"]);
    const accounting = view.lanes
      .flatMap((l) => l.cards)
      .find((c) => c.nodeId === COMPANY_ACCOUNTING_ID);
    expect(accounting?.lock).toBe("permission");
    expect(view.hasAccess).toBe(true);
    const nodeIds = new Set(view.canvas.nodes.map((n) => n.id));
    expect(nodeIds.has(unitLedgerId("garage"))).toBe(true);
    expect(nodeIds.has(unitLedgerId("lvl"))).toBe(false);
    for (const edge of view.canvas.edges) {
      expect(nodeIds.has(edge.source)).toBe(true);
      expect(nodeIds.has(edge.target)).toBe(true);
    }
  });

  it("không có quyền nào thì báo không có lối vào", () => {
    expect(build({ can: (req) => !req }).hasAccess).toBe(false);
  });

  it("kế toán công ty mở trang quy trình riêng; báo cáo là báo cáo tài chính", () => {
    const cards = build().lanes.flatMap((l) => l.cards);
    expect(
      cards.find((c) => c.nodeId === COMPANY_ACCOUNTING_ID)?.processGroup,
    ).toBe("accounting");
    expect(cards.find((c) => c.nodeId === COMPANY_REPORTS_ID)?.target?.id).toBe(
      "financial-statements-finance",
    );
  });

  it("tên cột có đủ tiếng Việt và tiếng Anh", () => {
    for (const column of build().canvas.columns) {
      const id = column.id as keyof typeof homeLocale.vi.company.columns;
      expect(homeLocale.vi.company.columns[id]).toBeTruthy();
      expect(homeLocale.en.company.columns[id]).toBeTruthy();
    }
  });
});
