import { describe, expect, it } from "vitest";
import { angle, checkSections } from "../../test/vehicleReception.fixtures";
import {
  CheckResult,
  CheckResultType,
  CheckTemplateKind,
  VehicleBodyType,
  type CheckTemplateTree,
} from "../types/vehicleReception.types";
import {
  carryDraft,
  mapDraftItemIds,
  templatesToSections,
} from "./receptionDraft.rule";

const item = (id: string, code: string, over = {}) =>
  angle({ id, code, name: code, kind: CheckTemplateKind.ITEM, ...over });

const tree: CheckTemplateTree = {
  sections: [
    {
      ...angle({
        id: "s1",
        code: "INTERIOR",
        name: "Nội thất",
        kind: CheckTemplateKind.SECTION,
        resultType: CheckResultType.OK_NG,
      }),
      items: [
        item("t1", "AIR_CONDITIONER", { defaultResult: CheckResult.OK }),
        item("t2", "SLIDING_DOOR", { bodyTypes: [VehicleBodyType.MINIVAN] }),
        item("t3", "OLD", { isActive: false }),
      ],
    },
    {
      ...angle({
        id: "s2",
        code: "VAN_ONLY",
        kind: CheckTemplateKind.SECTION,
        bodyTypes: [VehicleBodyType.MINIVAN],
      }),
      items: [item("t4", "X")],
    },
  ],
  photoAngles: [],
};

describe("receptionDraft.rule", () => {
  it("dựng checklist tạm theo kiểu xe, bỏ dòng tắt, áp kết quả mặc định", () => {
    const sedan = templatesToSections(tree, VehicleBodyType.SEDAN_4D);
    expect(sedan.map((s) => s.sectionCode)).toEqual(["INTERIOR"]);
    expect(sedan[0].items.map((i) => [i.id, i.result])).toEqual([
      ["t1", CheckResult.OK],
    ]);
    const van = templatesToSections(tree, VehicleBodyType.MINIVAN);
    expect(van.map((s) => s.sectionCode)).toEqual(["INTERIOR", "VAN_ONLY"]);
    expect(templatesToSections(undefined, VehicleBodyType.MINIVAN)).toEqual([]);
  });

  it("carryDraft giữ giá trị đã nhập theo mã, bỏ mã không còn", () => {
    const next = carryDraft(
      { items: { A: { result: null, note: "" } }, sectionNotes: {} },
      {
        items: {
          A: { result: CheckResult.NG, note: "x" },
          B: { result: CheckResult.OK, note: "" },
        },
        sectionNotes: { S: "n" },
      },
    );
    expect(next).toEqual({
      items: { A: { result: CheckResult.NG, note: "x" } },
      sectionNotes: { S: "n" },
    });
  });

  it("mapDraftItemIds khớp id tạm sang id dòng kiểm theo itemCode", () => {
    const draft = templatesToSections(tree, VehicleBodyType.SEDAN_4D);
    expect(mapDraftItemIds(draft, checkSections())).toEqual({ t1: "c1" });
  });
});
