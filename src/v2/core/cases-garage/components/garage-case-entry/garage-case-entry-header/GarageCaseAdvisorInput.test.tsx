import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { caseDetail } from "../../garage-case-quote/mocks/garageQuote.fixture";
import { createGarageCaseHeaderDraft } from "../garageCaseEntryHeader.helper";
import {
  GarageCaseAdvisorInput,
  type GarageCaseAdvisorSelectProps,
} from "./GarageCaseAdvisorInput";

const draft = createGarageCaseHeaderDraft(
  caseDetail({ advisorCode: "NV002", advisorName: "Cũ" }),
);

describe("GarageCaseAdvisorInput", () => {
  it("không có ô chọn của module: nhập tên tay và bỏ mã cũ", () => {
    const onChange = vi.fn();
    render(
      <GarageCaseAdvisorInput
        label="Cố vấn dịch vụ"
        draft={draft}
        error={false}
        disabled={false}
        onChange={onChange}
      />,
    );
    const input = screen.getByLabelText("Cố vấn dịch vụ");
    expect(input).toHaveValue("Cũ");
    fireEvent.change(input, { target: { value: "Mới" } });
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({ advisorName: "Mới", advisorCode: "" }),
    );
  });

  it("có ô chọn: truyền cố vấn hiện tại, chọn người khác thì gán cả mã và tên", () => {
    const onChange = vi.fn();
    const Select = ({
      value,
      onChange: pick,
    }: GarageCaseAdvisorSelectProps) => (
      <button onClick={() => pick({ code: "NV001", name: "Trần Cố Vấn" })}>
        {value?.code}:{value?.name}
      </button>
    );
    render(
      <GarageCaseAdvisorInput
        label="Cố vấn dịch vụ"
        draft={draft}
        error={false}
        disabled={false}
        select={Select}
        onChange={onChange}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "NV002:Cũ" }));
    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        advisorCode: "NV001",
        advisorName: "Trần Cố Vấn",
      }),
    );
  });
});
