import { describe, expect, it } from "vitest";
import { V2SectionStatus } from "@/v2/shared/components/molecules/v2-section-nav";
import { emptyProcurementLine } from "../../../form/procurementLine.form";
import { emptyRequestForm } from "../../../form/procurementRequest.form";
import {
  procurementRequestSectionStates,
  type ProcurementRequestSectionInput,
} from "./procurementRequestSections";

const base = (
  over: Partial<ProcurementRequestSectionInput> = {},
): ProcurementRequestSectionInput => ({
  form: emptyRequestForm("2026-12-08", true),
  errors: {},
  branchOptional: true,
  withAttachments: true,
  attachmentCount: 0,
  ...over,
});
const asMap = (input: ProcurementRequestSectionInput) =>
  Object.fromEntries(procurementRequestSectionStates(input));

describe("procurementRequestSectionStates", () => {
  it("tạo mới Garage: thông tin đủ (có ngày), dòng và tệp chưa có", () => {
    const s = asMap(base());
    expect(Object.keys(s)).toEqual(["info", "attachments", "lines"]);
    expect(s.info.status).toBe(V2SectionStatus.COMPLETE);
    expect(s.lines.status).toBe(V2SectionStatus.EMPTY);
    expect(s.attachments.status).toBe(V2SectionStatus.EMPTY);
  });

  it("chi nhánh bắt buộc mà thiếu: chưa đủ, có tiến độ và gợi ý thiếu", () => {
    const s = asMap(base({ branchOptional: false }));
    expect(s.info.status).toBe(V2SectionStatus.PARTIAL);
    expect(s.info.progress).toBe(0.5);
    expect(s.info.missing).toEqual(["branch"]);
  });

  it("lỗi kiểm tra đè trạng thái", () => {
    const s = asMap(base({ errors: { requestDate: true, lines: "itemName" } }));
    expect(s.info.status).toBe(V2SectionStatus.ERROR);
    expect(s.lines.status).toBe(V2SectionStatus.ERROR);
  });

  it("dòng có tên và có tệp thì đã có; dòng trắng không tính", () => {
    const form = {
      ...emptyRequestForm("2026-12-08", true),
      lines: [emptyProcurementLine()],
    };
    expect(asMap(base({ form })).lines.status).toBe(V2SectionStatus.EMPTY);
    const filled = {
      ...form,
      lines: [{ ...emptyProcurementLine(), itemName: "Lọc gió" }],
    };
    const s = asMap(base({ form: filled, attachmentCount: 2 }));
    expect(s.lines.status).toBe(V2SectionStatus.COMPLETE);
    expect(s.attachments.status).toBe(V2SectionStatus.COMPLETE);
  });

  it("gửi duyệt thiếu tệp: nhóm đính kèm báo lỗi", () => {
    const s = asMap(base({ attachmentError: true }));
    expect(s.attachments.status).toBe(V2SectionStatus.ERROR);
  });

  it("không có đính kèm thì bỏ nhóm", () => {
    const s = asMap(base({ withAttachments: false }));
    expect(Object.keys(s)).toEqual(["info", "lines"]);
  });

  it("bắt buộc đầu đề: mở form là 2/3, đủ thì hoàn tất, ngày cần trước ngày đề nghị là thiếu", () => {
    const form = emptyRequestForm("2026-12-08", true);
    const open = asMap(base({ headerRequired: true })).info;
    expect(open.status).toBe(V2SectionStatus.PARTIAL);
    expect(open.progress).toBeCloseTo(2 / 3);
    expect(open.missing).toEqual(["title"]);
    const filled = { ...form, title: "Mua lốp" };
    expect(
      asMap(base({ headerRequired: true, form: filled })).info.status,
    ).toBe(V2SectionStatus.COMPLETE);
    const early = { ...filled, neededDate: "2026-12-01" };
    expect(
      asMap(base({ headerRequired: true, form: early })).info.missing,
    ).toEqual(["neededDate"]);
  });
});
