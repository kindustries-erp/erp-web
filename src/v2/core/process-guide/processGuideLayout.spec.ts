import { describe, expect, it } from "vitest";
import {
  ProcessGuideNodeKind as Kind,
  type ProcessGuideDiagram,
} from "./processGuide.type";
import { checkProcessGuide } from "./processGuideCheck";
import { layoutProcessGuide } from "./processGuideLayout";

const base: ProcessGuideDiagram = {
  lanes: [{ id: "user" }, { id: "app", auto: true }],
  phases: ["one", "two", "three"],
  nodes: [
    { id: "a", kind: Kind.ACTION, col: 0, lane: "user" },
    { id: "q", kind: Kind.DECISION, col: 1, lane: "user" },
    { id: "b", kind: Kind.ACTION, col: 2, lane: "user" },
    { id: "c", kind: Kind.AUTO, col: 1, lane: "app" },
  ],
  edges: [
    { from: "a", to: "q" },
    { from: "q", to: "b", label: "yes" },
    { from: "q", to: "c", fromSide: "bottom", toSide: "top", label: "no" },
  ],
};

describe("layoutProcessGuide", () => {
  it("đánh số bước, bỏ qua điểm rẽ", () => {
    const { nodes } = layoutProcessGuide(base);
    expect(nodes.map((n) => n.no)).toEqual([1, undefined, 2, 3]);
  });

  it("mọi đoạn mũi tên chỉ đi ngang hoặc dọc", () => {
    const { edges } = layoutProcessGuide({
      ...base,
      edges: [
        ...base.edges,
        { from: "a", to: "c" },
        { from: "a", to: "c", fromSide: "bottom" },
        { from: "c", to: "b", toSide: "bottom" },
      ],
    });
    for (const { points } of edges)
      points.slice(1).forEach(([x, y], i) => {
        expect(x === points[i][0] || y === points[i][1]).toBe(true);
      });
  });

  it("nhãn nằm giữa đoạn dài nhất", () => {
    const edge = layoutProcessGuide(base).edges[1];
    const [[x1, y1], [x2]] = edge.points;
    expect(edge.labelAt).toEqual([(x1 + x2) / 2, y1]);
  });
});

describe("checkProcessGuide", () => {
  it("lưu đồ đúng thì không có lỗi", () => {
    expect(checkProcessGuide(base)).toEqual([]);
  });

  it("bắt mũi tên xuyên ô; đi vòng theo mép làn thì hết lỗi", () => {
    const through = { from: "a", to: "b" } as const;
    expect(
      checkProcessGuide({ ...base, edges: [...base.edges, through] }),
    ).toEqual(["Mũi tên a → b xuyên qua ô q"]);
    expect(
      checkProcessGuide({
        ...base,
        edges: [
          ...base.edges,
          {
            ...through,
            fromSide: "top",
            toSide: "top",
            via: { lane: "user", side: "top" },
          },
        ],
      }),
    ).toEqual([]);
  });

  it("bắt hai ô trùng vị trí", () => {
    const issues = checkProcessGuide({
      ...base,
      nodes: [
        ...base.nodes,
        { id: "d", kind: Kind.ACTION, col: 0, lane: "user" },
      ],
      edges: [...base.edges, { from: "d", to: "q" }],
    });
    expect(issues).toContain("Hai ô cùng vị trí: a, d");
  });

  it("bắt nhánh rẽ thiếu nhãn và điểm rẽ chỉ có một nhánh", () => {
    const edges = [base.edges[0], { from: "q", to: "b" }];
    const issues = checkProcessGuide({ ...base, edges });
    expect(issues).toContain("Điểm rẽ q cần ít nhất hai nhánh");
    expect(issues).toContain("Điểm rẽ q có nhánh thiếu nhãn");
    expect(issues).toContain("Ô c chưa có mũi tên");
  });

  it("bắt mũi tên trỏ tới ô không có", () => {
    const edges = [...base.edges, { from: "b", to: "x" }];
    expect(checkProcessGuide({ ...base, edges })).toEqual([
      "Mũi tên trỏ tới ô không có: b → x",
    ]);
  });
});
