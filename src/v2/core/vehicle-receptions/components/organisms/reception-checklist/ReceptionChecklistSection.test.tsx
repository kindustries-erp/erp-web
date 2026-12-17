import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "../../../vehicle-receptions.locale";
import {
  fillSectionPositive,
  pairRows,
} from "../../../domain/rules/receptionChecklist.rule";
import {
  CheckResult,
  CheckResultType,
  type ChecklistDraft,
} from "../../../domain/types/vehicleReception.types";
import { checkSections } from "../../../test/vehicleReception.fixtures";
import { ReceptionChecklistSection } from "./ReceptionChecklistSection";

const interior = () => checkSections()[0];
const draft = (): ChecklistDraft => ({
  items: {
    AIR_CONDITIONER: { result: CheckResult.NG, note: "Không lạnh" },
    RADIO: { result: null, note: "" },
  },
  sectionNotes: {},
});

describe("fillSectionPositive", () => {
  it("chỉ điền OK cho hạng mục chưa chọn, giữ NG đã chọn", () => {
    const next = fillSectionPositive(draft(), interior());
    expect(next.items.AIR_CONDITIONER.result).toBe(CheckResult.NG);
    expect(next.items.RADIO.result).toBe(CheckResult.OK);
  });
  it("khối đánh dấu không đổi", () => {
    const d = draft();
    expect(
      fillSectionPositive(d, {
        ...interior(),
        resultType: CheckResultType.CHECK,
      }),
    ).toBe(d);
  });
});

describe("ReceptionChecklistSection", () => {
  it('nút "Tất cả OK" điền các hạng mục còn trống', () => {
    const onChange = vi.fn();
    render(
      <ReceptionChecklistSection
        section={interior()}
        draft={draft()}
        onChange={onChange}
        canEdit
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Tất cả OK/ }));
    expect(onChange.mock.calls[0][0].items.RADIO.result).toBe(CheckResult.OK);
  });

  it("khối đánh dấu hiện chip bật/tắt", () => {
    const onChange = vi.fn();
    render(
      <ReceptionChecklistSection
        section={{ ...interior(), resultType: CheckResultType.CHECK }}
        draft={{ items: {}, sectionNotes: {} }}
        onChange={onChange}
        canEdit
      />,
    );
    expect(
      screen.queryByRole("button", { name: /Tất cả/ }),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("checkbox", { name: "Máy lạnh" }));
    expect(onChange.mock.calls[0][0].items.AIR_CONDITIONER.result).toBe(
      CheckResult.CHECKED,
    );
  });
});

describe("pairRows", () => {
  const sec = (code: string, n: number) => ({
    ...interior(),
    sectionCode: code,
    items: Array.from({ length: n }, (_, i) => ({
      ...interior().items[0],
      itemCode: `${code}${i}`,
    })),
  });
  const codes = (rows: ReturnType<typeof pairRows>) =>
    rows.map((r) => r.map((cell) => cell.map((s) => s.sectionCode)));

  it("ghép cặp như mẫu Excel, khối lẻ chồng vào ô thấp hơn của hàng trước", () => {
    const rows = pairRows([
      sec("INTERIOR", 4),
      sec("BELONGINGS", 3),
      sec("EXT_LEFT", 10),
      sec("EXT_RIGHT", 11),
      sec("ENGINE", 8),
      sec("PRIORITY", 3),
      sec("OTHER_INFO", 4),
    ]);
    expect(codes(rows)).toEqual([
      [["INTERIOR"], ["BELONGINGS"]],
      [["EXT_LEFT"], ["EXT_RIGHT"]],
      [["ENGINE"], ["PRIORITY", "OTHER_INFO"]],
    ]);
  });

  it("một khối duy nhất giữ một hàng", () => {
    expect(codes(pairRows([sec("A", 2)]))).toEqual([[["A"]]]);
  });
});
