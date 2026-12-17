import { describe, expect, it } from "vitest";

import { buildGuide, flattenGuide } from "@/v2/core/workflow/guide/buildGuide";
import type {
  GuideDocument,
  GuideSource,
} from "@/v2/core/workflow/guide/guideTypes";

import { GARAGE_GUIDE } from "./garageGuideSource";
import {
  GARAGE_WORKFLOW_CANVAS_ORDER,
  GARAGE_WORKFLOW_CANVASES,
} from "./garageWorkflowData";
import { GARAGE_WORKFLOW_VERSIONS } from "./garageWorkflowVersions";

const t = (_key: string, fallback: string) => fallback;
const [current, initial] = GARAGE_WORKFLOW_VERSIONS;

const sectionIds = (doc: GuideDocument) =>
  doc.sections.map((section) => section.id);

const build = (
  canvas: Parameters<typeof buildGuide>[0],
  guide: GuideSource | undefined,
) => buildGuide(canvas, t, guide as GuideSource) as GuideDocument;

describe("phiên bản sơ đồ Garage Hub", () => {
  it("mới nhất trước, id duy nhất, ngày giảm dần, bản nào cũng đủ 2 sơ đồ và có tài liệu", () => {
    const ids = GARAGE_WORKFLOW_VERSIONS.map((version) => version.id);
    expect(ids).toEqual(["2026-12-01", "2026-10-19"]);
    const dates = GARAGE_WORKFLOW_VERSIONS.map((version) => version.releasedOn);
    expect([...dates].sort().reverse()).toEqual(dates);
    GARAGE_WORKFLOW_VERSIONS.forEach((version) => {
      expect(Object.keys(version.canvases).sort()).toEqual(
        [...GARAGE_WORKFLOW_CANVAS_ORDER].sort(),
      );
      expect(version.guide).toBeDefined();
    });
  });

  it("bản 19/10/2026 giữ nguyên dữ liệu và tài liệu ban đầu", () => {
    expect(initial.canvases).toBe(GARAGE_WORKFLOW_CANVASES);
    expect(initial.guide).toBe(GARAGE_GUIDE);
    const doc = build(initial.canvases["end-user"], initial.guide);
    expect(sectionIds(doc)).toEqual([
      "purpose",
      "howToRead",
      "steps",
      "money",
      "flows",
      "rules",
    ]);
    expect(
      initial.canvases["end-user"].nodes.some((node) => node.id === "hc"),
    ).toBe(false);
  });

  it("bản 01/12/2026 thêm thẻ hoa hồng theo đơn ở hàng chi đặc thù, nối tới Thực chi", () => {
    const endUser = current.canvases["end-user"];
    const hc = endUser.nodes.find((node) => node.id === "hc");
    expect(hc?.title.fallback).toContain("6.1");
    const lane = endUser.lanes.find((item) => item.id === "r5")!;
    expect(hc!.y).toBeGreaterThanOrEqual(lane.y);
    expect(hc!.y).toBeLessThan(lane.y + lane.height);
    expect(endUser.edges.find((edge) => edge.source === "hc")?.target).toBe(
      "p1",
    );
    expect(endUser.nodes).toHaveLength(
      initial.canvases["end-user"].nodes.length + 1,
    );
    expect(current.canvases.dev).toBe(initial.canvases.dev);
  });

  it("bản 01/12/2026: luồng thủ công đánh số liên tục sau khi thêm mũi tên", () => {
    const endUser = current.canvases["end-user"];
    const steps = endUser.edges
      .filter((edge) => edge.flows?.includes("manual"))
      .map((edge) => edge.steps!.manual)
      .sort((a, b) => a - b);
    expect(steps).toEqual(steps.map((_, index) => index + 1));
  });

  it("bản 01/12/2026: tài liệu có mục hoa hồng sau mục khoản tiền; quy tắc về hoa hồng đổi chữ", () => {
    const doc = build(current.canvases["end-user"], current.guide);
    expect(sectionIds(doc)).toEqual([
      "purpose",
      "howToRead",
      "steps",
      "money",
      "commission",
      "commissionReview",
      "flows",
      "rules",
    ]);
    const devDoc = build(current.canvases.dev, current.guide);
    expect(sectionIds(devDoc)).toContain("commission");

    const rules = (doc: GuideDocument) =>
      doc.sections
        .find((section) => section.id === "rules")!
        .blocks.flatMap((block) =>
          block.type === "bullets" ? block.items.map((item) => item.text) : [],
        );
    const oldRules = rules(build(initial.canvases["end-user"], initial.guide));
    const newRules = rules(doc);
    expect(newRules).toHaveLength(oldRules.length + 1);
    expect(newRules[1]).toContain("6.1");
    expect(oldRules[1]).not.toContain("6.1");
  });

  it.each(
    GARAGE_WORKFLOW_VERSIONS.flatMap((version) =>
      GARAGE_WORKFLOW_CANVAS_ORDER.map(
        (id) => [`${version.id}/${id}`, version, id] as const,
      ),
    ),
  )("%s: mọi mục cấp 2 đều có khối ví dụ", (_name, version, id) => {
    const units = flattenGuide(build(version.canvases[id], version.guide));
    const missing: string[] = [];
    units.forEach((unit, index) => {
      const content = unit.content;
      if (content.kind !== "numbered" || content.level !== 2) return;
      let next = index + 1;
      while (
        units[next]?.content.kind === "numbered" &&
        (units[next].content as { level: number }).level === 3
      ) {
        next += 1;
      }
      if (units[next]?.content.kind !== "example") {
        missing.push(`${content.number} ${content.title ?? content.text}`);
      }
    });
    expect(missing).toEqual([]);
  });
});
