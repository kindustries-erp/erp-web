import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import "../../../debts.locale";
import { debtMonthsFixture } from "../../../test/debts.fixtures";
import { DebtMonthCard } from "./DebtMonthCard";

const [withUnclassified, plain] = debtMonthsFixture;

describe("DebtMonthCard", () => {
  it("hiện số phát sinh và phần còn lại theo từng bên", () => {
    const { container } = render(<DebtMonthCard title="12/2026" {...plain} />);
    expect(container.textContent).toContain(
      "Phải thu30.000.000 đCòn thu KH20.000.000 đCòn thu BH5.000.000 đ",
    );
    expect(container.textContent).toContain(
      "Phải trả30.000.000 đCòn trả phụ tùng11.000.000 đCòn trả gia công ngoài6.000.000 đCòn trả BH/MG3.000.000 đ",
    );
    expect(screen.queryByText(/chưa rõ/)).toBeNull();
  });

  it("có tiền chưa rõ loại thì ghi chú số tiền", () => {
    render(<DebtMonthCard title="11/2026" {...withUnclassified} />);
    expect(screen.getByText(/Gồm 2\.000\.000 đ chưa rõ/)).toBeInTheDocument();
  });
});
