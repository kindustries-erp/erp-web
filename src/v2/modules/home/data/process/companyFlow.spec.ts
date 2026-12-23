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
  unitBookId,
  unitLedgerId,
} from "./companyFlow";
import {
  COMPANY_HUB_ID,
  COMPANY_ROW_ID,
  COMPANY_UNITS_FRAME_ID,
} from "./companyFlow.layout";
import { ORG_DEPARTMENTS, ORG_UNITS } from "./orgStructure.data";

const viewer = (over: Partial<HomeViewer> = {}): HomeViewer => ({
  isAdmin: false,
  isImpersonating: false,
  can: () => true,
  ...over,
});
const build = (over: Partial<HomeViewer> = {}) =>
  buildCompanyFlow(V2_SHELL_SECTIONS, viewer(over));
const nodeOf = (view: ReturnType<typeof build>, nodeId: string) =>
  view.canvas.nodes.find((n) => n.id === nodeId);
const columnOf = (view: ReturnType<typeof build>, nodeId: string) => {
  const node = nodeOf(view, nodeId);
  return view.canvas.columns.find(
    (c) => node && node.x >= c.x && node.x < c.x + c.width,
  )?.id;
};
/** Hàng trong cùng chứa thẻ (khung đơn vị con bao ngoài các hàng đơn vị nên lấy hàng thấp nhất). */
const laneOf = (view: ReturnType<typeof build>, nodeId: string) => {
  const node = nodeOf(view, nodeId);
  return view.canvas.lanes
    .filter((l) => node && node.y >= l.y && node.y < l.y + l.height)
    .sort((x, y) => x.height - y.height)[0]?.id;
};
const garageOnly = () =>
  build({
    can: (req) =>
      !req ||
      [req].flat().some((r) => String(r.collection).startsWith("garage")),
  });

describe("buildCompanyFlow", () => {
  it("ma trận: cột là phòng ban, hàng là công ty tổng rồi khung đơn vị con; Kế toán là cột cuối bao hết", () => {
    const view = build();
    expect(view.canvas.columns.map((c) => c.id)).toEqual(
      ORG_DEPARTMENTS.map((d) => d.id),
    );
    expect(view.canvas.lanes.map((l) => l.id)).toEqual([
      COMPANY_HUB_ID,
      COMPANY_ROW_ID,
      COMPANY_UNITS_FRAME_ID,
      ...ORG_UNITS.map((u) => `unit-lane/${u.id}`),
    ]);
    const lane = (id: string) => view.canvas.lanes.find((l) => l.id === id)!;
    const frame = lane(COMPANY_UNITS_FRAME_ID);
    expect(frame.headerPassThrough).toBe(true);
    expect(frame.y).toBeGreaterThan(lane(COMPANY_ROW_ID).y);
    // Cột Kế toán đứng sau mọi cột phòng ban, cao từ đầu tới hết khung đơn vị con,
    // và các hàng kéo dài qua nó để có ô giao.
    const hub = lane(COMPANY_HUB_ID);
    const lastColumn = view.canvas.columns[view.canvas.columns.length - 1];
    expect(hub.x).toBeGreaterThanOrEqual(lastColumn.x + lastColumn.width);
    expect(hub.y).toBe(0);
    expect(hub.y + hub.height).toBeGreaterThanOrEqual(frame.y + frame.height);
    expect(lane(COMPANY_ROW_ID).x + lane(COMPANY_ROW_ID).width).toBe(
      hub.x + hub.width,
    );
    expect(frame.x + frame.width).toBe(hub.x + hub.width);
    // Đơn vị con nằm lọt trong khung chung và thụt vào so với hàng công ty.
    for (const unit of ORG_UNITS) {
      const row = lane(`unit-lane/${unit.id}`);
      expect(row.x).toBeGreaterThan(frame.x);
      expect(row.y).toBeGreaterThan(frame.y);
      expect(row.y + row.height).toBeLessThan(frame.y + frame.height);
      expect(row.x + row.width).toBeLessThanOrEqual(frame.x + frame.width);
    }
    expect(view.lanes.map((l) => l.region)).toEqual([
      ...ORG_DEPARTMENTS.map(() => "company"),
      ...ORG_UNITS.map(() => "units"),
      "accounting",
    ]);
  });

  it("thẻ của đơn vị nằm thẳng cột với phân hệ tổng cùng phòng ban và nối bằng nét chấm", () => {
    const view = build();
    const purchasing = companyCardId("dept/purchasing", "purchasing");
    expect(laneOf(view, purchasing)).toBe(COMPANY_ROW_ID);
    expect(columnOf(view, purchasing)).toBe("purchasing");
    const garageBuy = companyCardId("unit-lane/garage", "purchasing");
    expect(laneOf(view, garageBuy)).toBe("unit-lane/garage");
    expect(columnOf(view, garageBuy)).toBe("purchasing");
    expect(nodeOf(view, garageBuy)?.x).toBe(nodeOf(view, purchasing)?.x);

    const family = view.canvas.edges.filter((e) => e.id.startsWith("family/"));
    expect(family).toHaveLength(
      ORG_UNITS.flatMap((u) => u.departments).filter((d) => d.parent).length,
    );
    for (const edge of family) {
      expect(edge.source.startsWith("dept/"), edge.id).toBe(true);
      expect(edge.target.startsWith("unit-lane/"), edge.id).toBe(true);
      expect(columnOf(view, edge.target), edge.id).toBe(
        columnOf(view, edge.source),
      );
      expect(edge.flows, edge.id).toBeUndefined();
    }
    expect(
      family.some((e) => e.source === purchasing && e.target === garageBuy),
    ).toBe(true);

    // Bộ phận gọi khác tên cột thì ghi tên riêng; trùng tên thì không lặp lại.
    expect(
      nodeOf(view, companyCardId("unit-lane/garage", "service"))?.group?.key,
    ).toBe("v2.home.company.org.departments.service");
    expect(nodeOf(view, garageBuy)?.group).toBeUndefined();
    expect(
      nodeOf(view, companyCardId("unit-lane/lvl", "sales"))?.badges?.[0].key,
    ).toBe("v2.home.company.org.notes.noInvoice");
  });

  it("cột Kế toán: ô giao với mỗi hàng là sổ của hàng đó; sổ đơn vị cộng vào kế toán công ty rồi ra báo cáo", () => {
    const view = build();
    const has = (source: string, target: string) =>
      view.canvas.edges.some((e) => e.source === source && e.target === target);
    const hub = view.canvas.lanes.find((l) => l.id === COMPANY_HUB_ID)!;
    const inHub = (nodeId: string) => {
      const node = nodeOf(view, nodeId)!;
      return node.x >= hub.x && node.x < hub.x + hub.width;
    };
    const accounting = nodeOf(view, COMPANY_ACCOUNTING_ID)!;
    for (const unit of ORG_UNITS) {
      const ledger = unitLedgerId(unit.id);
      expect(laneOf(view, ledger), ledger).toBe(`unit-lane/${unit.id}`);
      expect(inHub(ledger), ledger).toBe(true);
      expect(nodeOf(view, ledger)?.x, ledger).toBe(accounting.x);
      expect(has(ledger, COMPANY_ACCOUNTING_ID), ledger).toBe(true);
      expect(has(ledger, COMPANY_REPORTS_ID), ledger).toBe(false);
    }
    expect(laneOf(view, COMPANY_ACCOUNTING_ID)).toBe(COMPANY_ROW_ID);
    expect(laneOf(view, COMPANY_REPORTS_ID)).toBe(COMPANY_ROW_ID);
    expect(inHub(COMPANY_ACCOUNTING_ID) && inHub(COMPANY_REPORTS_ID)).toBe(
      true,
    );
    expect(has(COMPANY_ACCOUNTING_ID, COMPANY_REPORTS_ID)).toBe(true);
    // Nhóm con của sổ Garage nằm cùng ô giao, xếp dưới thẻ sổ, nối nét chấm từ thẻ sổ.
    const garageLedger = unitLedgerId("garage");
    for (const book of ORG_UNITS.find((u) => u.id === "garage")!.books ?? []) {
      const id = unitBookId("garage", book.id);
      expect(laneOf(view, id), id).toBe("unit-lane/garage");
      expect(inHub(id), id).toBe(true);
      expect(nodeOf(view, id)!.x, id).toBe(nodeOf(view, garageLedger)!.x);
      expect(nodeOf(view, id)!.y, id).toBeGreaterThan(
        nodeOf(view, garageLedger)!.y,
      );
      expect(
        view.canvas.edges.find(
          (e) => e.source === garageLedger && e.target === id,
        )?.dotted,
        id,
      ).toBe(true);
    }
    // Trang kế toán của đơn vị gộp vào thẻ sổ, không vẽ thành thẻ riêng.
    expect(
      nodeOf(view, companyCardId("unit-lane/garage", "finance")),
    ).toBeUndefined();
    expect(
      view.lanes
        .flatMap((l) => l.cards)
        .find((c) => c.nodeId === unitLedgerId("garage"))?.target?.id,
    ).toBe("cashflow-garage");
    expect(nodeOf(view, COMPANY_ACCOUNTING_ID)?.group?.key).toBe(
      "v2.home.company.org.ownBooks",
    );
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
      if (
        edge.dashed ||
        edge.dotted ||
        edge.target === COMPANY_REPORTS_ID ||
        (edge.source.startsWith("unit/") &&
          edge.target === COMPANY_ACCOUNTING_ID)
      )
        continue;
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
    // Chứng từ của phòng ban công ty không chạy sang đơn vị con (chỉ có quan hệ cùng phân hệ),
    // và trang của đơn vị không hạch toán thẳng vào kế toán công ty mà qua sổ của đơn vị.
    expect(
      canvas.edges.some(
        (e) =>
          !e.dotted &&
          e.source.startsWith("dept/") &&
          e.target.startsWith("unit"),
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

  it("thẻ không chồng nhau, nằm gọn trong một hàng và trong bề ngang sơ đồ", () => {
    const view = build();
    const { canvas } = view;
    const height = canvas.cardMinHeight ?? 0;
    const right = Math.max(...canvas.lanes.map((l) => l.x + l.width));
    canvas.nodes.forEach((a, i) => {
      const lane = canvas.lanes.find((l) => l.id === laneOf(view, a.id));
      expect(lane, a.id).toBeDefined();
      expect(a.y + height, a.id).toBeLessThanOrEqual(lane!.y + lane!.height);
      expect(a.x + WORKFLOW_NODE_WIDTH, a.id).toBeLessThanOrEqual(right);
      for (const b of canvas.nodes.slice(i + 1))
        expect(
          Math.abs(a.x - b.x) >= WORKFLOW_NODE_WIDTH ||
            Math.abs(a.y - b.y) >= height,
          `${a.id} chồng ${b.id}`,
        ).toBe(true);
    });
  });

  it("hàng không mở được trang nào thì không vẽ; kế toán công ty vẫn có mặt nhưng khóa", () => {
    const view = garageOnly();
    // Hàng công ty vẫn còn vì mang thẻ kế toán công ty, nhưng không có cột phòng ban nào của nó.
    expect(view.canvas.lanes.map((l) => l.id)).toEqual([
      COMPANY_HUB_ID,
      COMPANY_ROW_ID,
      COMPANY_UNITS_FRAME_ID,
      "unit-lane/garage",
    ]);
    // Không có thẻ phân hệ tổng thì không có quan hệ cùng phân hệ để vẽ.
    expect(view.canvas.edges.some((e) => e.id.startsWith("family/"))).toBe(
      false,
    );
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

  it("tên cột, hàng và khung có đủ tiếng Việt và tiếng Anh", () => {
    const { canvas } = build();
    const read = (locale: object, key: string) =>
      key
        .replace(/^v2\.home\./, "")
        .split(".")
        .reduce<unknown>(
          (at, part) => (at as Record<string, unknown>)?.[part],
          locale,
        );
    for (const item of [...canvas.columns, ...canvas.lanes, canvas.corner!]) {
      expect(read(homeLocale.vi, item.title.key), item.title.key).toBeTruthy();
      expect(read(homeLocale.en, item.title.key), item.title.key).toBeTruthy();
    }
  });
});
