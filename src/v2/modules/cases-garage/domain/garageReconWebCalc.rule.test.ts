import { describe, expect, it } from "vitest";
import { garageReconWebFixture as view } from "../testing/garageReconWeb.fixture";
import { computeGarageRecon } from "./garageReconWebCalc.rule";
import { addDraftRow, setDraftCell } from "./garageReconWebDraft.rule";
import type { GarageReconDraftRow } from "./garageReconWeb.type";

const fill = (
  index: number,
  cells: Record<string, string | number>,
  start: GarageReconDraftRow[] = [],
) =>
  Object.entries(cells).reduce(
    (draft, [key, value]) =>
      setDraftCell(
        draft,
        computeGarageRecon(view, draft).work![index],
        key,
        value,
      ),
    start,
  );
const row = (draft: GarageReconDraftRow[], index: number) =>
  computeGarageRecon(view, draft).work![index].cells;
const newVoucher = (newAmount: number, newMethod = "Tiền mặt") => ({
  newDate: "2026-12-20",
  newAmount,
  newMethod,
});

describe("computeGarageRecon", () => {
  it("chưa điền gì: mọi ô của sáu sheet bằng số máy chủ", () => {
    const computed = computeGarageRecon(view, []);
    const wrong = view.sheets.flatMap((sheet) =>
      sheet.rows.flatMap((server, i) =>
        sheet.columns
          .filter(
            ({ key }) =>
              (computed[sheet.key]![i].cells[key] ?? "") !==
              (server[key] ?? ""),
          )
          .map(({ key }) => `${sheet.key}[${i}].${key}`),
      ),
    );
    expect(wrong).toEqual([]);
  });

  it("điền phiếu chi đủ tiền: Còn phải trả thành Khớp, Thông tin phiếu giảm theo", () => {
    const draft = fill(5, newVoucher(300_000));
    expect(row(draft, 5)).toMatchObject({
      cash: 300_000,
      method: "Tiền mặt",
      left: 0,
      verdict: "Khớp",
      upload: "Tạo phiếu chi",
    });
    const info = computeGarageRecon(view, draft).info![0].cells;
    expect(info).toMatchObject({ paid: 800_000, payableLeft: 2_500_000 });
    expect(info.verdict).toBe("Còn 4 hạng mục chưa khớp");
  });

  it("gắn sao kê cho phiếu đã thu: hết Thiếu sao kê, sheet Sao kê ghi đã dùng", () => {
    const draft = fill(1, { statementCode: "NH-2" });
    const computed = computeGarageRecon(view, draft);
    expect(computed.work![0].cells.verdict).toBe("Khớp");
    expect(computed.bank![1].cells).toMatchObject({
      used: 1_000_000,
      left: 0,
      usedBy: "PDV-1",
    });
  });

  it("phần phiếu ngoài kỳ đã dùng bị trừ khỏi còn lại và ghi mã phiếu đó", () => {
    const sheets = view.sheets.map((s) =>
      s.key === "bank"
        ? {
            ...s,
            rows: s.rows.map((r) =>
              r.code === "NH-2"
                ? { ...r, outsideUsed: 300_000, outsideBy: "PDV-9" }
                : r,
            ),
          }
        : s,
    );
    const outside = { ...view, sheets };
    const before = computeGarageRecon(outside, []).bank![1].cells;
    expect(before).toMatchObject({ used: 300_000, usedBy: "PDV-9" });
    const after = computeGarageRecon(
      outside,
      fill(1, { statementCode: "NH-2" }),
    ).bank![1].cells;
    expect(after).toMatchObject({ used: 1_300_000, usedBy: "PDV-1, PDV-9" });
    expect(after.left).toBe(Number(after.counted) - 1_300_000);
  });

  it("chuyển khoản mới chưa có sao kê thì báo Thiếu sao kê", () => {
    const draft = fill(5, newVoucher(300_000, "Chuyển khoản"));
    expect(row(draft, 5).verdict).toBe("Thiếu sao kê. ");
  });

  it("thiếu ngày hoặc phương thức thì báo ở cột Khi ghi", () => {
    expect(row(fill(5, { newAmount: 300_000 }), 5).upload).toBe(
      "Thiếu ngày hoặc phương thức",
    );
  });

  it("hàng thêm cùng khoản cộng vào khoản đó; sai mã phiếu thì báo", () => {
    const added = addDraftRow([], "a", {
      caseCode: "pdv-1",
      category: "Chi hoa hồng",
      party: "Môi giới M",
    });
    const draft = fill(9, newVoucher(300_000), added);
    const computed = computeGarageRecon(view, draft);
    expect(computed.work![5].cells.verdict).toBe("Khớp");
    expect(computed.work![9].cells).toMatchObject({
      stt: 10,
      plate: "50A-1",
      paid: null,
    });
    const wrong = addDraftRow([], "b", { caseCode: "PDV-X" });
    expect(row(wrong, 9)).toMatchObject({ stt: null, plate: "Sai mã phiếu" });
    expect(row(wrong, 9).verdict).toBe("Điền hạng mục và đối tượng. ");
  });

  it("không được xem hóa đơn, sao kê thì không báo thiếu", () => {
    const limited = {
      ...view,
      access: { ...view.access, bank: false, invoices: false },
    };
    const work = computeGarageRecon(limited, []).work!;
    expect(work[0].cells.verdict).toBe("Khớp");
    expect(work[2].cells.verdict).toBe("Còn phải thu. ");
  });
});
