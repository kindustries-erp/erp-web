import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "../../../garageCases.locale";
import { createGarageCaseConfigDraft } from "../../garage-case-config-form/garageCaseConfigDraft.helper";
import { caseDetail } from "../../garage-case-quote/mocks/garageQuote.fixture";
import { CATEGORIES } from "../../garage-cases-table/mocks/garageCaseColumns.fixture";
import { createGarageCaseHeaderDraft } from "../garageCaseEntryHeader.helper";
import { GarageCaseEntryOwnerFields } from "./GarageCaseEntryOwnerFields";

const editing = (record = caseDetail()) => {
  const draft = createGarageCaseConfigDraft(record, {
    categories: CATEGORIES,
    attributeDefs: [],
  });
  return {
    config: { baseline: draft, draft, onChange: vi.fn() },
    header: {
      draft: createGarageCaseHeaderDraft(record),
      onChange: vi.fn(),
    },
  };
};

describe("GarageCaseEntryOwnerFields", () => {
  it("chỉ xem: hiện phân loại và cố vấn, bấm phân loại để sửa nhanh", () => {
    const onEdit = vi.fn();
    render(
      <GarageCaseEntryOwnerFields
        record={caseDetail({ advisorName: "Trần Bình" })}
        categories={CATEGORIES}
        onEditClassification={onEdit}
      />,
    );
    expect(screen.getByText("Trần Bình")).toBeTruthy();
    const button = screen.getByRole("button", { name: "Phân loại" });
    expect(button).toHaveTextContent("Sửa chữa chung");
    fireEvent.click(button);
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("không có quyền sửa thì phân loại là chữ; danh mục chưa tải vẫn lấy từ phiếu", () => {
    render(
      <GarageCaseEntryOwnerFields
        record={caseDetail({ categoryId: null, classification: "SUA_CHUA" })}
      />,
    );
    expect(screen.getByText("SUA_CHUA")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("đang sửa: chọn phân loại và nhập cố vấn ghi vào bản nháp tương ứng", () => {
    const record = caseDetail();
    const { config, header } = editing(record);
    render(
      <GarageCaseEntryOwnerFields
        record={record}
        categories={CATEGORIES}
        config={config}
        header={header}
        classificationOpen
      />,
    );
    const options = screen.getAllByRole("option");
    fireEvent.click(options[options.length - 1]);
    expect(config.onChange).toHaveBeenCalledWith({
      ...config.draft,
      categoryId: "c2",
    });
    fireEvent.change(screen.getByLabelText("Cố vấn dịch vụ"), {
      target: { value: "Lê An" },
    });
    expect(header.onChange).toHaveBeenCalledWith(
      expect.objectContaining({ advisorName: "Lê An" }),
    );
  });

  it("xe tài khoản OJ khóa phân loại", () => {
    const record = caseDetail({ accountKey: "OJ" });
    const { config, header } = editing(record);
    render(
      <GarageCaseEntryOwnerFields
        record={record}
        categories={CATEGORIES}
        config={config}
        header={header}
      />,
    );
    expect(screen.getByRole("combobox", { name: "Phân loại" })).toBeDisabled();
  });
});
