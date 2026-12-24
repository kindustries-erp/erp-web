import { describe, expect, it } from "vitest";
import { V2_SHELL_SECTIONS } from "@/v2/app/layouts/v2-app-layout/navigation/v2ShellNavigation.config";
import { WORKFLOW_NODE_WIDTH } from "@/v2/core/workflow";
import type { HomeViewer } from "../../home.type";
import { HOME_INTENT_DEFS } from "../../intents/homeIntents.def";
import { ACCOUNTING_PROCESS } from "./accounting.process.data";
import { buildSectionProcess } from "./buildSectionProcess";
import { resolveCompanyGroups } from "./companyGroups";
import {
  buildSectionProcessCanvas,
  resolveProcessSources,
  sourceNodeId,
  stepNodeId,
} from "./sectionProcessCanvas";
import { PROCESS_CARD_HEIGHT } from "./sectionProcessCanvas.layout";

const viewer = (over: Partial<HomeViewer> = {}): HomeViewer => ({
  isAdmin: true,
  isImpersonating: false,
  can: () => true,
  ...over,
});
const build = (over: Partial<HomeViewer> = {}) => {
  const who = viewer(over);
  const view = buildSectionProcess(
    ACCOUNTING_PROCESS,
    HOME_INTENT_DEFS,
    V2_SHELL_SECTIONS,
    who,
  );
  const sources = resolveProcessSources(
    ACCOUNTING_PROCESS.sectionId ?? "",
    resolveCompanyGroups(V2_SHELL_SECTIONS, who),
  );
  return {
    view,
    ...buildSectionProcessCanvas(view, sources),
    sourceList: sources,
  };
};

describe("buildSectionProcessCanvas (Kế toán)", () => {
  it("cột Nguồn rồi đủ 6 bước; hàng Các bước, Thiết lập, Bản cũ", () => {
    const { canvas } = build();
    expect(canvas.columns.map((c) => c.id)).toEqual([
      "sources",
      "documents",
      "classify",
      "netoff",
      "posting",
      "reports",
      "closing",
    ]);
    expect(canvas.lanes.map((l) => l.id)).toEqual([
      "process",
      "setup",
      "legacy",
    ]);
  });

  it("id thẻ duy nhất dù một trang nằm ở hai bước", () => {
    const { canvas, cards } = build();
    const ids = canvas.nodes.map((n) => n.id);
    expect(new Set(ids).size).toBe(ids.length);
    const a = stepNodeId("documents", "cashflow-management:bank");
    const b = stepNodeId("classify", "cashflow-management:bank");
    expect(ids).toEqual(expect.arrayContaining([a, b]));
    expect(cards.get(a)?.tab).toBe("bank");
  });

  it("thẻ nằm đúng cột của bước, trong lane và không chồng nhau", () => {
    const { canvas } = build();
    const column = (id: string) => canvas.columns.find((c) => c.id === id);
    const inColumn = (nodeId: string, columnId: string) => {
      const node = canvas.nodes.find((n) => n.id === nodeId);
      const col = column(columnId);
      return Boolean(
        node &&
        col &&
        node.x >= col.x &&
        node.x + WORKFLOW_NODE_WIDTH <= col.x + col.width,
      );
    };
    expect(
      inColumn(stepNodeId("netoff", "invoice-debts:customers"), "netoff"),
    ).toBe(true);
    expect(inColumn(sourceNodeId("sec-garage"), "sources")).toBe(true);
    canvas.nodes.forEach((a, i) => {
      const inLane = canvas.lanes.some(
        (l) =>
          a.x >= l.x + (l.headerWidth ?? 0) &&
          a.y >= l.y &&
          a.y + PROCESS_CARD_HEIGHT <= l.y + l.height,
      );
      expect(inLane, a.id).toBe(true);
      for (const b of canvas.nodes.slice(i + 1)) {
        const apart =
          Math.abs(a.x - b.x) >= WORKFLOW_NODE_WIDTH ||
          Math.abs(a.y - b.y) >= PROCESS_CARD_HEIGHT;
        expect(apart, `${a.id} chồng ${b.id}`).toBe(true);
      }
    });
  });

  it("bước chưa có chức năng thành một thẻ riêng, không có trang", () => {
    const { missing, cards, canvas } = build();
    expect(missing).toEqual(["closing/missing"]);
    expect(cards.has("closing/missing")).toBe(false);
    expect(canvas.nodes.some((n) => n.id === "closing/missing")).toBe(true);
  });

  it("nguồn là các phân hệ có liên kết thật vào Kế toán", () => {
    const { sourceList } = build();
    const ids = sourceList.map((s) => s.id);
    expect(ids).toEqual(
      expect.arrayContaining(["sec-sales", "sec-purchasing", "sec-garage"]),
    );
    expect(ids).not.toContain("sec-inventory");
    expect(ids).not.toContain("sec-accounting");
  });

  it("mũi tên chạy từ trái sang phải, nối thẻ có thật, không trùng", () => {
    const { canvas } = build();
    const byId = new Map(canvas.nodes.map((n) => [n.id, n]));
    const ids = canvas.edges.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(canvas.edges.length).toBeGreaterThan(6);
    for (const edge of canvas.edges) {
      const from = byId.get(edge.source);
      const to = byId.get(edge.target);
      expect(from && to, edge.id).toBeTruthy();
      expect((to?.x ?? 0) > (from?.x ?? 0), edge.id).toBe(true);
    }
    expect(ids).toContain(
      `${sourceNodeId("sec-garage")}__${stepNodeId("documents", "erp-invoices:in")}`,
    );
    expect(ids).toContain("documents/erp-invoices:in__classify/erp-invoices");
  });

  it("mỗi câu có trang đích là một luồng; thẻ đích và mũi tên dẫn tới thuộc luồng", () => {
    const { canvas } = build();
    const flow = (id: string) => canvas.flows?.find((f) => f.id === id);
    const match = flow("match-payment");
    expect(match?.nodes).toEqual(
      expect.arrayContaining([
        "documents/cashflow-management:bank",
        "classify/cashflow-management:bank",
        "documents/erp-invoices:in",
        "documents/erp-invoices:out",
        "classify/erp-invoices",
      ]),
    );
    expect(
      canvas.edges.find(
        (e) => e.id === "documents/erp-invoices:in__classify/erp-invoices",
      )?.flows,
    ).toContain("match-payment");
    expect(flow("add-account")?.nodes).toEqual(["setup/settings-accounts"]);
    for (const f of canvas.flows ?? []) {
      expect(f.nodes?.length, f.id).toBeGreaterThan(0);
      for (const id of f.nodes ?? [])
        expect(
          canvas.nodes.some((n) => n.id === id),
          `${f.id}:${id}`,
        ).toBe(true);
    }
  });

  it("câu chưa hỗ trợ không có luồng; câu có đích ở phân hệ nguồn thì sáng thẻ nguồn", () => {
    const { canvas } = build();
    const ids = (canvas.flows ?? []).map((f) => f.id);
    expect(ids).not.toContain("accrual");
    expect(ids).not.toContain("close-period");
    expect(
      canvas.flows?.find((f) => f.id === "payment-request")?.nodes,
    ).toContain(sourceNodeId("sec-garage"));
  });

  it("cột Nguồn: phòng ban công ty xếp trước, đơn vị con ghi kèm chi nhánh", () => {
    const sourceNodes = build().canvas.nodes.filter((n) =>
      n.id.startsWith("source/"),
    );
    const groups = sourceNodes.map((n) => n.group?.key);
    expect(groups).toContain("v2.home.company.org.regions.company");
    const garage = sourceNodes.find((n) => n.id === "source/sec-garage");
    expect(garage?.title.key).toBe("v2.home.company.org.units.garage.lane");
    expect(garage?.group).toBeUndefined();
    const firstUnit = sourceNodes.findIndex((n) =>
      n.title.key.includes(".units."),
    );
    const lastCompany = groups.lastIndexOf(
      "v2.home.company.org.regions.company",
    );
    expect(firstUnit).toBeGreaterThan(lastCompany);
    const ys = sourceNodes.map((n) => n.y);
    expect([...ys].sort((a, b) => a - b)).toEqual(ys);
  });
});
