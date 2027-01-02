import { describe, expect, it } from "vitest";
import { V2_SHELL_SECTIONS } from "@/v2/app/layouts/v2-app-layout/navigation/v2ShellNavigation.config";
import { WORKFLOW_NODE_WIDTH } from "@/v2/core/workflow";
import type { HomeViewer } from "../../home.type";
import { homeLocale } from "../../home.locale";
import { HOME_EDGES } from "../homeFlows.data";
import {
  buildCompanyFlow,
  COMPANY_ACCOUNTING_ID,
  companyCardId,
  companyTabCardId,
  unitLedgerId,
} from "./companyFlow";
import {
  COMPANY_MAX_STACK,
  COMPANY_ROW_ID,
  COMPANY_UNITS_FRAME_ID,
} from "./companyFlow.layout";
import {
  ORG_ACCOUNTING_COLUMN,
  ORG_DEPARTMENTS,
  ORG_MANAGEMENT_COLUMN,
  ORG_UNITS,
} from "./orgStructure.data";
import { PAGE_TABS } from "./pageTabs.data";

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

const REPORT = companyCardId("dept/accounting", "financial-statements-finance");
const INVOICES = companyCardId("dept/accounting", "erp-invoices");
const GARAGE_CASES = companyCardId("unit-lane/garage", "service");
const GARAGE_BUY = companyCardId("unit-lane/garage", "purchasing");
const GARAGE_FINANCE = companyCardId("unit-lane/garage", "finance");

describe("buildCompanyFlow", () => {
  it("ma trận: cột là phòng ban, Kế toán và Ban giám đốc cũng là cột thường; hàng là công ty rồi khung đơn vị con", () => {
    const view = build();
    expect(view.canvas.columns.map((c) => c.id)).toEqual(
      ORG_DEPARTMENTS.map((d) => d.id),
    );
    expect(view.canvas.columns.slice(-2).map((c) => c.id)).toEqual([
      ORG_ACCOUNTING_COLUMN,
      ORG_MANAGEMENT_COLUMN,
    ]);
    // Không còn cột Kế toán đứng riêng hay ô giao: chỉ có hàng công ty, khung và các hàng đơn vị.
    expect(view.canvas.lanes.map((l) => l.id)).toEqual([
      COMPANY_ROW_ID,
      COMPANY_UNITS_FRAME_ID,
      ...ORG_UNITS.map((u) => `unit-lane/${u.id}`),
    ]);
    const lane = (id: string) => view.canvas.lanes.find((l) => l.id === id)!;
    const frame = lane(COMPANY_UNITS_FRAME_ID);
    expect(frame.headerPassThrough).toBe(true);
    expect(frame.y).toBeGreaterThan(lane(COMPANY_ROW_ID).y);
    // Hàng công ty và khung đơn vị con phủ hết mọi cột, kể cả Kế toán và Ban giám đốc.
    const last = view.canvas.columns[view.canvas.columns.length - 1];
    for (const id of [COMPANY_ROW_ID, COMPANY_UNITS_FRAME_ID])
      expect(lane(id).x + lane(id).width, id).toBe(last.x + last.width);
    // Các cột liền nhau, không chồng.
    view.canvas.columns.slice(1).forEach((column, index) => {
      const prev = view.canvas.columns[index];
      expect(column.x, column.id).toBe(prev.x + prev.width);
    });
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
    ]);
  });

  it("thẻ của đơn vị nằm thẳng cột với phân hệ tổng cùng phòng ban và nối bằng nét chấm", () => {
    const view = build();
    const purchasing = companyCardId("dept/purchasing", "purchasing");
    expect(laneOf(view, purchasing)).toBe(COMPANY_ROW_ID);
    expect(columnOf(view, purchasing)).toBe("purchasing");
    const garageRequests = GARAGE_BUY;
    expect(laneOf(view, garageRequests)).toBe("unit-lane/garage");
    expect(columnOf(view, garageRequests)).toBe("purchasing");

    const family = view.canvas.edges.filter((e) => e.id.startsWith("family/"));
    expect(family).toHaveLength(
      ORG_UNITS.flatMap((u) => u.departments).filter(
        (d) => d.parent && d.scope !== "planned",
      ).length,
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
      family.some(
        (e) => e.source === purchasing && e.target === garageRequests,
      ),
    ).toBe(true);

    // Bộ phận gọi khác tên cột thì ghi tên riêng; trùng tên thì không lặp lại.
    expect(nodeOf(view, GARAGE_CASES)?.group?.key).toBe(
      "v2.home.company.org.departments.service",
    );
    expect(nodeOf(view, garageRequests)?.group).toBeUndefined();
    expect(
      nodeOf(view, companyCardId("unit-lane/lvl", "sales"))?.badges?.[0].key,
    ).toBe("v2.home.company.org.notes.noInvoice");
  });

  it("sơ đồ công ty giữ mỗi trang một thẻ; chi tiết theo tab nằm ở quy trình con", () => {
    const view = build();
    const cards = view.lanes.flatMap((l) => l.cards);
    // Chỉ thẻ Báo cáo ở cột Ban giám đốc mở sẵn một tab (Kết quả kinh doanh).
    const tabbed = cards.filter((c) => c.tabId);
    expect(tabbed.map((c) => [c.nodeId, c.tab])).toEqual([
      [
        companyTabCardId(
          companyCardId("dept/management", "financial-statements-finance"),
          "b02",
        ),
        "b02",
      ],
    ]);
    for (const c of tabbed) {
      expect(
        PAGE_TABS[c.target!.id]?.find((t) => t.id === c.tabId)?.tab,
        c.nodeId,
      ).toBe(c.tab);
      for (const locale of [homeLocale.vi, homeLocale.en])
        expect(
          (locale.company.tabs as Record<string, string>)[c.tabId!],
          c.tabId,
        ).toBeTruthy();
    }
    // Không ô nào vượt ngưỡng xếp chồng, nên mỗi cột chỉ rộng một cột con.
    const widths = new Set(view.canvas.columns.map((c) => c.width));
    expect(widths.size).toBe(1);
    const stacks = new Map<string, number>();
    for (const node of view.canvas.nodes) {
      const key = `${laneOf(view, node.id)}@${node.x}`;
      stacks.set(key, (stacks.get(key) ?? 0) + 1);
    }
    expect(Math.max(...stacks.values())).toBeLessThanOrEqual(COMPANY_MAX_STACK);
  });

  it("cột Kế toán: ô của mỗi hàng mở đầu bằng thẻ sổ; sổ đơn vị cộng vào kế toán công ty rồi ra báo cáo", () => {
    const view = build();
    const has = (source: string, target: string) =>
      view.canvas.edges.some((e) => e.source === source && e.target === target);
    expect(columnOf(view, COMPANY_ACCOUNTING_ID)).toBe(ORG_ACCOUNTING_COLUMN);
    expect(laneOf(view, COMPANY_ACCOUNTING_ID)).toBe(COMPANY_ROW_ID);
    for (const unit of ORG_UNITS) {
      const ledger = unitLedgerId(unit.id);
      expect(laneOf(view, ledger), ledger).toBe(`unit-lane/${unit.id}`);
      expect(columnOf(view, ledger), ledger).toBe(ORG_ACCOUNTING_COLUMN);
      expect(has(ledger, COMPANY_ACCOUNTING_ID), ledger).toBe(true);
      expect(has(ledger, REPORT), ledger).toBe(false);
    }
    expect(columnOf(view, REPORT)).toBe(ORG_ACCOUNTING_COLUMN);
    expect(has(COMPANY_ACCOUNTING_ID, REPORT)).toBe(true);
    // Thu chi Garage nằm cùng ô Kế toán của hàng Garage, nối nét chấm từ thẻ sổ.
    const garageLedger = unitLedgerId("garage");
    for (const id of [GARAGE_FINANCE]) {
      expect(laneOf(view, id), id).toBe("unit-lane/garage");
      expect(columnOf(view, id), id).toBe(ORG_ACCOUNTING_COLUMN);
      expect(
        view.canvas.edges.find(
          (e) => e.source === garageLedger && e.target === id,
        )?.dotted,
        id,
      ).toBe(true);
    }
    expect(
      view.lanes.flatMap((l) => l.cards).find((c) => c.nodeId === garageLedger)
        ?.target?.id,
    ).toBe("cashflow-garage");
    expect(nodeOf(view, COMPANY_ACCOUNTING_ID)?.group?.key).toBe(
      "v2.home.company.org.ownBooks",
    );
  });

  it("cột Ban giám đốc: chỉ nhận đề nghị mua và phiếu chi, không duyệt hạch toán", () => {
    const view = build();
    const inbox = companyCardId("dept/management", "approvals");
    const garageInbox = companyCardId("unit-lane/garage", "management");
    expect(columnOf(view, inbox)).toBe(ORG_MANAGEMENT_COLUMN);
    expect(columnOf(view, garageInbox)).toBe(ORG_MANAGEMENT_COLUMN);
    const approve = view.canvas.edges.filter((e) =>
      e.id.startsWith("approve/"),
    );
    expect(approve.every((e) => e.dotted)).toBe(true);
    expect(approve.map((e) => [e.source, e.target])).toEqual([
      [GARAGE_BUY, garageInbox],
      [GARAGE_FINANCE, garageInbox],
    ]);
    // Nhật ký chung (hạch toán) không trình lên Ban giám đốc.
    const journal = companyCardId("dept/accounting", "journal-entries-finance");
    expect(nodeOf(view, journal)).toBeDefined();
    expect(approve.some((e) => e.source === journal)).toBe(false);
    // Đơn vị chưa có hộp duyệt riêng: thẻ khóa "chưa tách theo đơn vị".
    const cards = view.lanes.flatMap((l) => l.cards);
    expect(
      cards.find((c) => c.nodeId === "unit-lane/vinfast/management")?.planned,
    ).toBe(true);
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
        edge.source === COMPANY_ACCOUNTING_ID ||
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
    // Kế toán là một phần của dòng công việc: đơn bán đi thẳng tới thẻ Hóa đơn.
    expect(has(companyCardId("dept/sales", "erp-sales-orders"), INVOICES)).toBe(
      true,
    );
    expect(has(GARAGE_CASES, unitLedgerId("garage"))).toBe(true);
    expect(
      has(GARAGE_BUY, companyCardId("unit-lane/garage", "inventory")),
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
    // Hàng công ty vẫn còn vì mang thẻ kế toán công ty, nhưng không có phân hệ tổng nào của nó.
    expect(view.canvas.lanes.map((l) => l.id)).toEqual([
      COMPANY_ROW_ID,
      COMPANY_UNITS_FRAME_ID,
      "unit-lane/garage",
    ]);
    // Hộp Chờ duyệt ai cũng vào được nên cột Ban giám đốc vẫn có; phòng ban khác thì không.
    expect(
      view.canvas.nodes
        .filter((n) => n.id.startsWith("dept/"))
        .every((n) => n.id.startsWith("dept/management/")),
    ).toBe(true);
    // Không có thẻ phân hệ tổng thì không có quan hệ cùng phân hệ để vẽ, trừ hộp duyệt.
    expect(
      view.canvas.edges
        .filter((e) => e.id.startsWith("family/"))
        .map((e) => e.id),
    ).toEqual(["family/garage/management"]);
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
    expect(cards.find((c) => c.nodeId === REPORT)?.target?.id).toBe(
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

  it("đơn vị con: thẻ Nhân sự mở theo chi nhánh, phân hệ chưa tách thì khóa và không có mũi tên", () => {
    const view = build();
    const cards = view.lanes.flatMap((l) => l.cards);
    const hr = cards.find((c) => c.nodeId === "unit-lane/garage/hr");
    expect(hr?.target?.id).toBe("employees-management");
    expect(hr?.query).toEqual({ branch: "garage" });
    expect(nodeOf(view, "unit-lane/garage/hr")?.badges?.[0].key).toBe(
      "v2.home.company.org.notes.byBranch",
    );
    expect(columnOf(view, "unit-lane/garage/hr")).toBe("hr");
    const planned = cards.filter((c) => c.planned);
    expect(planned.map((c) => c.nodeId)).toContain(
      "unit-lane/vinfast/production",
    );
    for (const card of planned) {
      expect(card.query, card.nodeId).toBeUndefined();
      expect(
        view.canvas.edges.some(
          (e) => e.source === card.nodeId || e.target === card.nodeId,
        ),
        card.nodeId,
      ).toBe(false);
    }
  });
});
