import { describe, expect, it } from "vitest";
import {
  angle,
  checkSections,
  photo,
} from "../../test/vehicleReception.fixtures";
import {
  CheckResult,
  CheckTemplateKind,
  ReceptionStage,
  ReceptionStatus,
} from "../types/vehicleReception.types";
import {
  moveInList,
  suggestTemplateCode,
  toTemplateForm,
  toTemplatePayload,
} from "./checkTemplateForm.rule";
import {
  checklistStats,
  findMissingPhotos,
  isChecklistDirty,
  toChecklistDraft,
  toSaveChecksPayload,
} from "./receptionChecklist.rule";
import { groupPhotosByAngle } from "./receptionPhotos.rule";
import {
  ReceptionAction,
  allowedActions,
  canCreateCase,
  canEditStage,
  formatFuelLevel,
} from "./receptionStatus.rule";

describe("receptionStatus.rule", () => {
  it("lần nhận sửa khi DRAFT, lần giao sửa khi RECEIVED", () => {
    expect(canEditStage(ReceptionStatus.DRAFT, ReceptionStage.RECEPTION)).toBe(
      true,
    );
    expect(
      canEditStage(ReceptionStatus.RECEIVED, ReceptionStage.RECEPTION),
    ).toBe(false);
    expect(
      canEditStage(ReceptionStatus.RECEIVED, ReceptionStage.DELIVERY),
    ).toBe(true);
    expect(
      canEditStage(ReceptionStatus.DELIVERED, ReceptionStage.DELIVERY),
    ).toBe(false);
  });

  it("hành động theo trạng thái", () => {
    expect(allowedActions(ReceptionStatus.DRAFT)).toContain(
      ReceptionAction.DELETE,
    );
    expect(allowedActions(ReceptionStatus.RECEIVED)).toEqual([
      ReceptionAction.DELIVER,
      ReceptionAction.CANCEL,
    ]);
    expect(allowedActions(ReceptionStatus.CANCELLED)).toEqual([]);
  });

  it("tạo phiếu dịch vụ khi nháp/đã nhận xe và chưa gắn RO", () => {
    expect(canCreateCase({ status: ReceptionStatus.DRAFT, caseId: null })).toBe(
      true,
    );
    expect(
      canCreateCase({ status: ReceptionStatus.RECEIVED, caseId: null }),
    ).toBe(true);
    expect(
      canCreateCase({ status: ReceptionStatus.RECEIVED, caseId: "k1" }),
    ).toBe(false);
    expect(
      canCreateCase({ status: ReceptionStatus.DELIVERED, caseId: null }),
    ).toBe(false);
    expect(
      canCreateCase({ status: ReceptionStatus.CANCELLED, caseId: null }),
    ).toBe(false);
  });

  it("nhãn nhiên liệu", () => {
    expect(formatFuelLevel(0)).toBe("E");
    expect(formatFuelLevel(4)).toBe("F");
    expect(formatFuelLevel(null)).toBe("—");
  });
});

describe("receptionChecklist.rule", () => {
  const sections = checkSections();

  it("chỉ gửi hạng mục và ghi chú khối đã đổi; xóa ghi chú gửi chuỗi rỗng", () => {
    const draft = toChecklistDraft(sections);
    expect(isChecklistDirty(sections, draft)).toBe(false);
    draft.items.RADIO = { result: CheckResult.OK, note: " " };
    draft.sectionNotes.INTERIOR = "";
    draft.sectionNotes.BELONGINGS = "Ví da";
    expect(toSaveChecksPayload(sections, draft)).toEqual({
      items: [{ itemCode: "RADIO", result: CheckResult.OK, note: null }],
      sectionNotes: { INTERIOR: "", BELONGINGS: "Ví da" },
    });
  });

  it("đếm tiến độ và NG", () => {
    expect(checklistStats(sections, toChecklistDraft(sections))).toEqual({
      total: 3,
      done: 2,
      problems: 1,
    });
  });

  it("thiếu ảnh: góc bắt buộc và hạng mục NG cần ảnh", () => {
    const angles = [
      angle(),
      angle({ id: "a2", code: "DASHBOARD", name: "Taplo", isRequired: true }),
    ];
    expect(findMissingPhotos(angles, sections, [photo()])).toEqual({
      angles: ["Taplo"],
      items: ["Máy lạnh"],
    });
    expect(
      findMissingPhotos(angles, sections, [
        photo({ angle: "DASHBOARD" }),
        photo({ id: "p2", checkId: "c1" }),
      ]),
    ).toEqual({ angles: [], items: [] });
  });
});

describe("receptionPhotos.rule", () => {
  it("ảnh hạng mục và góc đã tắt vào nhóm Ảnh khác", () => {
    const groups = groupPhotosByAngle(
      [angle(), angle({ id: "a3", code: "REAR", isActive: false })],
      [
        photo(),
        photo({ id: "p2", angle: "REAR" }),
        photo({ id: "p3", checkId: "c1" }),
      ],
      "Ảnh khác",
    );
    expect(groups.map((g) => [g.code, g.photos.map((p) => p.id)])).toEqual([
      ["FRONT_LEFT", ["p1"]],
      ["OTHER", ["p2", "p3"]],
    ]);
  });
});

describe("checkTemplateForm.rule", () => {
  it("gợi ý mã từ tên tiếng Việt", () => {
    expect(suggestTemplateCode("Đèn pha trước")).toBe("DEN_PHA_TRUOC");
  });

  it("tạo hạng mục gửi kind, parentId, code; sửa thì không", () => {
    const form = {
      ...toTemplateForm(CheckTemplateKind.ITEM, "s1"),
      code: "X",
      name: " Gương ",
    };
    expect(toTemplatePayload(form, true)).toMatchObject({
      kind: CheckTemplateKind.ITEM,
      parentId: "s1",
      code: "X",
      name: "Gương",
      requirePhotoWhenNg: false,
    });
    expect(toTemplatePayload(form, false)).not.toHaveProperty("code");
  });

  it("góc chụp chỉ gửi isRequired", () => {
    const form = {
      ...toTemplateForm(CheckTemplateKind.PHOTO_ANGLE, null),
      code: "A",
      name: "A",
      isRequired: true,
    };
    expect(toTemplatePayload(form, true)).toEqual({
      kind: CheckTemplateKind.PHOTO_ANGLE,
      code: "A",
      name: "A",
      isActive: true,
      isRequired: true,
    });
  });

  it("đổi chỗ trong danh sách, ở mép thì null", () => {
    expect(moveInList(["a", "b", "c"], "b", -1)).toEqual(["b", "a", "c"]);
    expect(moveInList(["a", "b"], "a", -1)).toBeNull();
  });
});
