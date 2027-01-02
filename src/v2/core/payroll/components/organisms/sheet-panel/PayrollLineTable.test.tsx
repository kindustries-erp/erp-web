import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderWithQuery, sampleLine } from "../../../test/payroll.fixtures";
import { PayrollLineTable } from "./PayrollLineTable";

describe("PayrollLineTable", () => {
  it("hàng tổng cộng đủ tiền của mọi người", async () => {
    const one = sampleLine();
    const two = sampleLine({ employeeId: "nv2", employeeCode: "NV2" });
    renderWithQuery(
      <PayrollLineTable lines={[one, two]} onOpen={() => undefined} />,
    );
    expect(await screen.findByText(/^37\.855\.770/)).toBeInTheDocument();
    expect(screen.getByText(/^30\.520\.482/)).toBeInTheDocument();
  });
});
