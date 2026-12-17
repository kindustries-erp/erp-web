import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "../../../vehicle-receptions.locale";
import {
  CheckResult,
  CheckResultType,
} from "../../../domain/types/vehicleReception.types";
import { CheckResultToggle } from "./CheckResultToggle";

describe("CheckResultToggle", () => {
  it("hiện đúng lựa chọn theo kiểu khối và báo giá trị khi bấm", () => {
    const onChange = vi.fn();
    render(
      <CheckResultToggle
        label="Máy lạnh"
        resultType={CheckResultType.OK_NG}
        value={null}
        onChange={onChange}
      />,
    );
    expect(screen.getAllByRole("radio").map((b) => b.textContent)).toEqual([
      "OK",
      "NG",
      "N/A",
    ]);
    fireEvent.click(screen.getByRole("radio", { name: "NG" }));
    expect(onChange).toHaveBeenCalledWith(CheckResult.NG);
  });

  it("bấm lại nút đang chọn thì bỏ chọn", () => {
    const onChange = vi.fn();
    render(
      <CheckResultToggle
        label="Ví"
        resultType={CheckResultType.YES_NO}
        value={CheckResult.YES}
        onChange={onChange}
      />,
    );
    expect(screen.getByRole("radio", { name: "Có" })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    fireEvent.click(screen.getByRole("radio", { name: "Có" }));
    expect(onChange).toHaveBeenCalledWith(null);
  });
});
