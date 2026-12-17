import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import "../../../operating-expenses.locale";
import { OpexCostGroup } from "../../../domain/types/operatingExpense.types";
import { CostGroupBadge } from "./CostGroupBadge";

describe("CostGroupBadge", () => {
  it("hiện nhãn tiếng Việt theo nhóm", () => {
    render(<CostGroupBadge group={OpexCostGroup.COGS} />);
    expect(screen.getByTestId("opex-cost-group-COGS")).toHaveTextContent(
      "Giá vốn",
    );
  });

  it("không render khi thiếu nhóm", () => {
    const { container } = render(<CostGroupBadge group={null} />);
    expect(container.firstChild).toBeNull();
  });
});
