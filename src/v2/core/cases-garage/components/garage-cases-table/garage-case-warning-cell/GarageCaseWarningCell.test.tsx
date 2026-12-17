import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { GARAGE_CASE_WARNING_CODES } from "../../../cases";
import { garageCasesLocale } from "../../../garageCases.locale";
import {
  garageCaseWarningFilterOptions,
  garageCaseWarningText,
} from "../garageCaseWarning.config";
import { caseItem } from "../mocks/garageCaseColumns.fixture";
import { GarageCaseWarningCell } from "./GarageCaseWarningCell";

const fallback = (_key: string, text: string) => text;
const text = (node: HTMLElement) => node.textContent!.replace(/\s/g, " ");

describe("GarageCaseWarningCell", () => {
  it("không cảnh báo, không dư thì hiện gạch ngang", () => {
    const { container } = render(
      <GarageCaseWarningCell
        item={caseItem({
          dataWarnings: [],
          overCollectedAmount: 0,
          overPaidAmount: null,
        })}
      />,
    );
    expect(container.textContent).toBe("—");
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("nút ghi số cảnh báo; bấm thì hiện nhãn và giải thích, không lan ra dòng", () => {
    const onRowClick = vi.fn();
    render(
      <div onClick={onRowClick}>
        <GarageCaseWarningCell
          item={caseItem({
            dataWarnings: ["COST_MISSING", "SUSPECT_DUPLICATE_RECEIPT"],
          })}
        />
      </div>,
    );
    const button = screen.getByRole("button", { name: /: 2$/ });
    fireEvent.click(button);
    expect(onRowClick).not.toHaveBeenCalled();
    expect(
      screen.getByText(/Thiếu chi phí hàng|Missing goods cost/),
    ).toBeTruthy();
    expect(
      screen.getByText(/Cần kế toán xác nhận|Accounting should/),
    ).toBeTruthy();
  });

  it("hiện số thu dư và chi dư kể cả khi không có mã cảnh báo", () => {
    const { container } = render(
      <GarageCaseWarningCell
        item={caseItem({
          dataWarnings: [],
          overCollectedAmount: 1_500_000,
          overPaidAmount: 250_000,
        })}
      />,
    );
    expect(text(container)).toContain("1.500.000 ₫");
    expect(text(container)).toContain("250.000 ₫");
    expect(screen.queryByRole("button")).toBeNull();
  });
});

describe("nội dung cảnh báo", () => {
  it("bộ lọc có Có, Không và đủ mọi mã", () => {
    expect(
      garageCaseWarningFilterOptions(fallback).map((o) => o.value),
    ).toEqual(["ANY", "NONE", ...GARAGE_CASE_WARNING_CODES]);
  });

  it("mã lạ hiện nguyên mã", () => {
    expect(garageCaseWarningText("NEW_CODE", fallback)).toEqual({
      label: "NEW_CODE",
      hint: "",
    });
  });

  it("mọi mã có nhãn và giải thích đủ hai ngôn ngữ, khớp bản dự phòng", () => {
    for (const lang of ["vi", "en"] as const) {
      const warnings = garageCasesLocale[lang].warnings as Record<
        string,
        { label: string; hint: string }
      >;
      expect(Object.keys(warnings)).toEqual([...GARAGE_CASE_WARNING_CODES]);
    }
    const vietnamese = garageCasesLocale.vi.warnings as Record<string, object>;
    for (const code of GARAGE_CASE_WARNING_CODES) {
      expect(vietnamese[code]).toEqual(garageCaseWarningText(code, fallback));
    }
  });
});
