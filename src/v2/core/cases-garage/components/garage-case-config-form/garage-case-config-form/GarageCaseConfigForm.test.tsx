import * as React from "react";
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "../../../garageCases.locale";
import "../../garage-case-side-panel/garageCaseSidePanel.locale";
import "../garageCaseConfigForm.locale";
import type { GarageCaseDetail } from "../../../cases";
import { caseDetail } from "../../garage-case-quote/mocks/garageQuote.fixture";
import { CATEGORIES } from "../../garage-cases-table/mocks/garageCaseColumns.fixture";
import { attributeDefs } from "../../garage-case-side-panel/mocks/garageCaseSidePanel.fixture";
import { createGarageCaseConfigDraft } from "../garageCaseConfigDraft.helper";
import { GarageCaseConfigForm } from "./GarageCaseConfigForm";
import { buildGarageCategoryChoices } from "./GarageCaseConfigForm.helper";

const options = { categories: CATEGORIES, attributeDefs: attributeDefs() };

const renderForm = (record: GarageCaseDetail = caseDetail()) => {
  const onChange = vi.fn();
  const baseline = createGarageCaseConfigDraft(record, options);
  render(
    <GarageCaseConfigForm
      record={record}
      options={options}
      baseline={baseline}
      draft={baseline}
      onChange={onChange}
    />,
  );
  return { onChange, baseline };
};

const box = (name: RegExp) => screen.getByRole("checkbox", { name });
const REPORTS = /Không tính vào báo cáo|Excluded from reports/;
const DEBT = /Không theo dõi công nợ|debt/i;

describe("GarageCaseConfigForm", () => {
  it("bật cờ và gõ thuộc tính trả bản nháp mới", () => {
    const { onChange, baseline } = renderForm();
    fireEvent.click(box(REPORTS));
    expect(onChange).toHaveBeenLastCalledWith({
      ...baseline,
      excludeFromReports: true,
    });
    fireEvent.click(
      screen.getByText(/Không tính vào báo cáo|Excluded from reports/),
    );
    expect(onChange).toHaveBeenCalledTimes(2);
    fireEvent.click(box(/Gấp/));
    expect(onChange).toHaveBeenLastCalledWith({
      ...baseline,
      attributes: { urgent: "true" },
    });
  });

  it("xe tài khoản OJ khóa phân loại và cờ công nợ", () => {
    renderForm(caseDetail({ accountKey: "OJ" }));
    expect(
      screen.getByRole("combobox", {
        name: /Phân loại phiếu|Case classification/,
      }),
    ).toBeDisabled();
    expect(box(DEBT)).toBeDisabled();
    expect(box(REPORTS)).toBeEnabled();
  });

  it("thuộc tính chữ có cha vẫn nhập được; mục đã tắt không có giá trị thì ẩn", () => {
    renderForm();
    expect(screen.getByRole("textbox", { name: "Tổ phụ trách" })).toBeEnabled();
    expect(screen.queryByText("Mục đã tắt")).toBeNull();
  });

  it("mục đã tắt còn giá trị cũ thì hiện nhưng khóa", () => {
    renderForm(caseDetail({ customAttributes: { retired: "giá trị cũ" } }));
    expect(screen.getByRole("textbox", { name: "Mục đã tắt" })).toBeDisabled();
  });
});

describe("buildGarageCategoryChoices", () => {
  const values = (currentId: string | null) =>
    buildGarageCategoryChoices(
      caseDetail({ classification: "MA_LA" }),
      CATEGORIES,
      currentId,
      "vi",
    ).map((option) => option.value);

  it("bỏ mã cũ và mục đã tắt, trừ giá trị đang lưu", () => {
    expect(values("c1")).toEqual(["c1", "c2"]);
    expect(values("c4")).toEqual(["c1", "c2", "c4"]);
    expect(values("__unmapped__")).toEqual(["c1", "c2", "__unmapped__"]);
  });
});
