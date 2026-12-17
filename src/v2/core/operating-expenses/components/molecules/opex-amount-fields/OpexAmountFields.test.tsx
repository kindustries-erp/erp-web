import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "../../../operating-expenses.locale";
import { OpexAmountFields } from "./OpexAmountFields";

const inputs = () => screen.getAllByRole("textbox") as HTMLInputElement[];

describe("OpexAmountFields", () => {
  it("bỏ dấu phân cách khi gõ và trả patch đúng trường", () => {
    const onChange = vi.fn();
    render(
      <OpexAmountFields
        value={{ amount: "", ojAmount: "" }}
        onChange={onChange}
      />,
    );
    fireEvent.change(inputs()[0], { target: { value: "1,500,000" } });
    expect(onChange).toHaveBeenCalledWith({ amount: "1500000" });
    fireEvent.change(inputs()[1], { target: { value: "-200" } });
    expect(onChange).toHaveBeenCalledWith({ ojAmount: "-200" });
  });

  it("báo lỗi khi OJ vượt số tiền", () => {
    render(
      <OpexAmountFields
        value={{ amount: "100", ojAmount: "200" }}
        onChange={vi.fn()}
      />,
    );
    expect(
      screen.getByText(/OJ phải cùng dấu và không lớn hơn/),
    ).toBeInTheDocument();
  });

  it("chế độ xem định dạng tiền", () => {
    render(
      <OpexAmountFields
        viewing
        value={{ amount: "1500000", ojAmount: "" }}
        onChange={vi.fn()}
      />,
    );
    expect(screen.getByText(/1\.500\.000/)).toBeInTheDocument();
  });
});
