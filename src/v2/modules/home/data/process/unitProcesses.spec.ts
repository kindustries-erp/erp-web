import { describe, expect, it } from "vitest";
import { V2_SHELL_SECTIONS } from "@/v2/app/layouts/v2-app-layout/navigation/v2ShellNavigation.config";
import type { HomeViewer } from "../../home.type";
import { HOME_INTENT_DEFS } from "../../intents/homeIntents.def";
import { flattenMenu } from "../resolveHomeCards";
import { buildSectionProcess } from "./buildSectionProcess";
import { GARAGE_PROCESS } from "./garage.process.data";
import { ORG_UNITS } from "./orgStructure.data";
import { DAO_TRI_DEBTS_ID, PAGE_TABS } from "./pageTabs.data";
import { buildSectionProcessCanvas } from "./sectionProcessCanvas";
import { findSectionProcess } from "./sectionProcesses.data";
import { LVL_PROCESS, VINFAST_PROCESS } from "./units.process.data";

const viewer: HomeViewer = {
  isAdmin: false,
  isImpersonating: false,
  can: () => true,
};
const menuIds = new Set(
  V2_SHELL_SECTIONS.flatMap((sec) => flattenMenu(sec.items)).map((i) => i.id),
);
const UNIT_PROCESSES = [GARAGE_PROCESS, VINFAST_PROCESS, LVL_PROCESS];
const allCards = (def: (typeof UNIT_PROCESSES)[number]) => [
  ...def.steps.flatMap((step) => step.cards),
  ...def.setup,
  ...def.legacy,
];
const canvasOf = (def: (typeof UNIT_PROCESSES)[number]) =>
  buildSectionProcessCanvas(
    buildSectionProcess(def, HOME_INTENT_DEFS, V2_SHELL_SECTIONS, viewer),
    [],
  );

describe("quy trình con của đơn vị", () => {
  it("mỗi đơn vị con trong cơ cấu tổ chức có một trang quy trình", () => {
    for (const unit of ORG_UNITS) {
      const def = findSectionProcess(unit.processGroup);
      expect(def, unit.id).toBeTruthy();
      expect(def?.sectionId, unit.id).toBe(unit.sectionId);
      expect(def?.titleKey).toBe(`v2.home.company.org.units.${unit.id}.lane`);
      // Bản theo chi nhánh và phân hệ chưa tách chỉ có trên sơ đồ công ty, chưa vào quy trình con.
      for (const dept of unit.departments.filter(
        (d) => (!d.scope || d.scope === "own") && d.column !== "management",
      ))
        expect(def?.departments, `${unit.id}:${dept.id}`).toContain(dept.id);
    }
  });

  it("mọi thẻ trỏ tới mục menu có thật và thuộc một phòng ban đã khai báo", () => {
    for (const def of UNIT_PROCESSES) {
      for (const card of allCards(def)) {
        expect(menuIds.has(card.id), `${def.group}:${card.id}`).toBe(true);
        if (card.v2Id) expect(menuIds.has(card.v2Id), card.v2Id).toBe(true);
      }
      for (const card of def.steps.flatMap((step) => step.cards))
        expect(def.departments, `${def.group}:${card.id}`).toContain(
          card.department,
        );
    }
  });

  it("mỗi mục menu của nhóm Garage đều có chỗ trên trang", () => {
    const section = V2_SHELL_SECTIONS.find((sec) => sec.id === "sec-garage");
    const used = new Set(
      allCards(GARAGE_PROCESS).flatMap((c) =>
        c.v2Id ? [c.id, c.v2Id] : [c.id],
      ),
    );
    // Mục theo chi nhánh (`branch:<mã>:<trang>`) mở trang của kế toán tổng, không có thẻ riêng.
    for (const item of flattenMenu(section?.items ?? []))
      if (!item.id.startsWith("branch:"))
        expect(used.has(item.id), item.id).toBe(true);
  });

  it("tab của Mua hàng Garage khớp trang đích", () => {
    const tabs = GARAGE_PROCESS.steps
      .flatMap((step) => step.cards)
      .filter((card) => card.id === "garage-procurement")
      .map((card) => card.tab);
    expect(tabs).toEqual(["requests", "orders"]);
  });

  it("sơ đồ Garage: cột là phòng ban, hàng là bước, thẻ nằm đúng ô", () => {
    const { canvas, cards } = canvasOf(GARAGE_PROCESS);
    expect(canvas.columns.map((c) => c.id)).toEqual(
      GARAGE_PROCESS.departments?.map((id) => `dept/${id}`),
    );
    // Đơn vị con không nhận chứng từ từ phân hệ khác nên không có hàng Nguồn.
    const lanes = canvas.lanes.filter((lane) => lane.id.startsWith("step/"));
    expect(lanes.map((lane) => lane.id)).toEqual(
      GARAGE_PROCESS.steps.map((step) => `step/${step.id}`),
    );
    expect(canvas.lanes.some((lane) => lane.id === "sources")).toBe(false);
    for (const node of canvas.nodes) {
      const card = cards.get(node.id);
      if (!card?.department) continue;
      const column = canvas.columns.find(
        (c) => node.x >= c.x && node.x < c.x + c.width,
      );
      expect(column?.id, node.id).toBe(`dept/${card.department}`);
      const lane = lanes.find((l) => node.y >= l.y && node.y < l.y + l.height);
      expect(lane?.id, node.id).toBe(`step/${node.id.split("/")[0]}`);
    }
    // Bước sau luôn nằm dưới bước trước.
    lanes.forEach((lane, i) => {
      if (i > 0) expect(lane.y).toBeGreaterThan(lanes[i - 1].y);
    });
    const ids = canvas.nodes.map((n) => n.id);
    expect(new Set(ids).size).toBe(ids.length);
    const edgeIds = canvas.edges.map((e) => e.id);
    expect(new Set(edgeIds).size).toBe(edgeIds.length);
    for (const edge of canvas.edges) {
      expect(ids).toContain(edge.source);
      expect(ids).toContain(edge.target);
    }
  });

  it("bước sau nhận mũi tên từ thẻ cùng phòng ban của bước trước nếu có", () => {
    const { canvas } = canvasOf(GARAGE_PROCESS);
    const into = (target: string) =>
      canvas.edges.filter((e) => e.target === target).map((e) => e.source);
    // Tồn kho (Kho) chỉ nhận từ Chứng từ kho (Kho), không nhận từ hai thẻ Mua hàng.
    expect(into("repair/garage-stock-balances")).toEqual([
      "supply/garage-stock-vouchers",
    ]);
    // Kế toán đơn vị: bước trước không có ô cùng phòng ban nên nhận từ mọi ô, mỗi ô một mũi tên
    // (thẻ cuối ô nguồn → thẻ đầu ô đích), không nối từng thẻ với từng thẻ.
    expect(into("payment/cashflow-garage:vouchers")).toEqual([
      "repair/cases-garage:workshop",
      "repair/garage-stock-balances:invoice-stock",
    ]);
    const paymentTargets = canvas.edges.filter((e) =>
      e.target.startsWith("payment/"),
    );
    expect(paymentTargets).toHaveLength(2);
    expect(
      canvas.edges.filter((e) => e.target.startsWith("care/")),
    ).toHaveLength(1);
  });

  it("mũi tên gom vẫn sáng khi câu Tôi muốn trỏ tới thẻ bất kỳ trong ô đích", () => {
    const { canvas } = canvasOf(GARAGE_PROCESS);
    for (const flow of canvas.flows ?? []) {
      const lit = (flow.nodes ?? []).filter(
        (id) => !id.startsWith("reception/"),
      );
      if (lit.length === 0) continue;
      expect(
        canvas.edges.some((e) => e.flows?.includes(flow.id)),
        flow.id,
      ).toBe(true);
    }
  });

  it("Lê Văn Lương không có nhóm menu riêng nhưng vẫn dựng được sơ đồ", () => {
    const view = buildSectionProcess(
      LVL_PROCESS,
      HOME_INTENT_DEFS,
      V2_SHELL_SECTIONS,
      viewer,
    );
    expect(view.section).toBeUndefined();
    expect(view.hasAccess).toBe(true);
    const { canvas } = canvasOf(LVL_PROCESS);
    expect(canvas.columns.map((c) => c.id)).toEqual(["dept/sales", "dept/hr"]);
  });

  it("Garage có các câu Tôi muốn, gồm cả đề nghị mua và nhập xuất kho", () => {
    const ids = HOME_INTENT_DEFS.filter((i) => i.groups.includes("garage")).map(
      (i) => i.id,
    );
    expect(ids).toEqual(
      expect.arrayContaining([
        "payment-request",
        "stock-in-out",
        "garage-receive-car",
        "garage-collect-payment",
        "garage-check-stock",
        "garage-customer-care",
      ]),
    );
  });

  it("Đào Trí có thẻ Công nợ theo sổ cái tách phải thu, phải trả; Garage có thẻ Đối chiếu sổ cái", () => {
    const cardsOf = (def: (typeof UNIT_PROCESSES)[number], id: string) =>
      def.steps.flatMap((step) => step.cards).filter((card) => card.id === id);
    expect(menuIds.has(DAO_TRI_DEBTS_ID)).toBe(true);
    const cards = cardsOf(VINFAST_PROCESS, DAO_TRI_DEBTS_ID);
    expect(cards.map((card) => card.tab)).toEqual(["receivable", "payable"]);
    expect(cards.every((card) => card.department === "finance")).toBe(true);
    expect(PAGE_TABS[DAO_TRI_DEBTS_ID].map((tab) => tab.tab)).toEqual([
      "receivable",
      "payable",
    ]);
    expect(
      cardsOf(GARAGE_PROCESS, "cashflow-garage").map((card) => card.tab),
    ).toContain("ledger");
    expect(PAGE_TABS["cashflow-garage"].map((tab) => tab.tab)).toContain(
      "ledger",
    );
  });
});
