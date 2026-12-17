import { describe, expect, it } from "vitest";

import type { GuideContent } from "./guide/guideTypes";
import type { WorkflowCanvasDefinition } from "./workflowTypes";
import {
  extendGuideContent,
  extendWorkflowCanvas,
  formatVersionDate,
  resolveWorkflowVersion,
  type WorkflowVersion,
} from "./workflowVersions";

const txt = (key: string) => ({ key, fallback: key });

const BASE: WorkflowCanvasDefinition = {
  id: "end-user",
  title: txt("t"),
  description: txt("d"),
  lanes: [
    {
      id: "r1",
      title: txt("r1"),
      tone: "slate",
      x: 0,
      y: 0,
      width: 10,
      height: 10,
    },
  ],
  columns: [],
  nodes: [{ id: "a", kind: "state", title: txt("a"), x: 0, y: 0 }],
  edges: [{ id: "e1", source: "a", target: "a", label: txt("e1") }],
};

const GUIDE: GuideContent = {
  title: txt("g"),
  subtitle: txt("s"),
  sections: [
    { kind: "static", id: "one", title: txt("one"), blocks: [] },
    { kind: "steps", id: "two", title: txt("two") },
  ],
};

const version = (id: string): WorkflowVersion => ({
  id,
  releasedOn: id,
  label: txt(id),
  summary: txt(id),
  canvases: { "end-user": BASE },
});

describe("extendWorkflowCanvas", () => {
  it("thêm thẻ, mũi tên và thay thẻ có sẵn mà không đổi bản trước", () => {
    const next = extendWorkflowCanvas(BASE, {
      addNodes: [{ id: "b", kind: "voucher", title: txt("b"), x: 5, y: 5 }],
      addEdges: [{ id: "e2", source: "b", target: "a", label: txt("e2") }],
      replaceNodes: [{ id: "a", kind: "state", title: txt("a2"), x: 1, y: 1 }],
    });
    expect(next.nodes.map((node) => node.id)).toEqual(["a", "b"]);
    expect(next.nodes[0].title.key).toBe("a2");
    expect(next.edges.map((edge) => edge.id)).toEqual(["e1", "e2"]);
    expect(BASE.nodes).toHaveLength(1);
    expect(BASE.nodes[0].title.key).toBe("a");
  });

  it("từ chối id trùng và thay id không có", () => {
    expect(() =>
      extendWorkflowCanvas(BASE, {
        addNodes: [{ id: "a", kind: "state", title: txt("a"), x: 0, y: 0 }],
      }),
    ).toThrow(/đã có/);
    expect(() =>
      extendWorkflowCanvas(BASE, {
        replaceNodes: [{ id: "x", kind: "state", title: txt("x"), x: 0, y: 0 }],
      }),
    ).toThrow(/không có/);
  });
});

describe("extendGuideContent", () => {
  it("chèn mục sau mục có sẵn và thay mục theo id", () => {
    const next = extendGuideContent(GUIDE, {
      insertAfter: [
        {
          sectionId: "one",
          sections: [
            { kind: "static", id: "new", title: txt("new"), blocks: [] },
          ],
        },
      ],
      replaceSections: [
        { kind: "static", id: "one", title: txt("one2"), blocks: [] },
      ],
    });
    expect(next.sections.map((section) => section.id)).toEqual([
      "one",
      "new",
      "two",
    ]);
    expect(next.sections[0].title.key).toBe("one2");
    expect(GUIDE.sections).toHaveLength(2);
  });

  it("từ chối mục neo không có", () => {
    expect(() =>
      extendGuideContent(GUIDE, {
        insertAfter: [{ sectionId: "zzz", sections: [] }],
      }),
    ).toThrow(/không có/);
  });
});

describe("resolveWorkflowVersion, formatVersionDate", () => {
  const versions = [version("2026-12-01"), version("2026-10-19")];

  it("id lạ hoặc trống thì lấy bản hiện hành (phần tử đầu)", () => {
    expect(resolveWorkflowVersion(versions, "2026-10-19").id).toBe(
      "2026-10-19",
    );
    expect(resolveWorkflowVersion(versions, "khac").id).toBe("2026-12-01");
    expect(resolveWorkflowVersion(versions, null).id).toBe("2026-12-01");
  });

  it("đổi ngày sang dd/mm/yyyy", () => {
    expect(formatVersionDate("2026-10-19")).toBe("19/10/2026");
    expect(formatVersionDate("19/10")).toBe("19/10");
  });
});
