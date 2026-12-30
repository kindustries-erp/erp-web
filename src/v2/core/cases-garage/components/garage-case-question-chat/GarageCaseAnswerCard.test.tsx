import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import "../../garageCases.locale";
import { GarageCaseAnswerCard } from "./GarageCaseAnswerCard";
import { answerCase } from "./garageCaseQuestion.fixtures";

describe("GarageCaseAnswerCard", () => {
  it("hai bên cùng trả thì tách số, còn thu lấy từ công nợ", () => {
    const onOpenCase = vi.fn();
    render(
      <GarageCaseAnswerCard
        item={answerCase({
          status: "COMPLETED",
          completedAt: "2026-12-20",
          insurerName: "Bảo hiểm mẫu",
          customerAmount: 4_000_000,
          insurerAmount: 8_500_000,
          outstandingAmount: 3_000_000,
        })}
        onOpenCase={onOpenCase}
      />,
    );
    for (const text of ["18/12/2026", "20/12/2026", "Bảo hiểm mẫu"])
      expect(screen.getByText(text)).toBeInTheDocument();
    for (const amount of [/4\.000\.000/, /8\.500\.000/, /3\.000\.000/])
      expect(screen.getByText(amount)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button"));
    expect(onOpenCase).toHaveBeenCalledWith("c1");
  });

  it("một bên trả thì không lặp lại số tổng", () => {
    render(<GarageCaseAnswerCard item={answerCase()} onOpenCase={vi.fn()} />);
    expect(screen.getAllByText(/12\.500\.000/)).toHaveLength(1);
    expect(screen.getByText(/10\.500\.000/)).toBeInTheDocument();
  });
});
