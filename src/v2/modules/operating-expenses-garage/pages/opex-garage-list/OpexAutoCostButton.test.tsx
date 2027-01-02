import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "../../opexGarage.locale";

const list = vi.hoisted(() => vi.fn());
vi.mock("../../api/opexGarageAutoCostApi", () => ({
  opexGarageAutoCostApi: { list },
}));
import { OpexAutoCostButton } from "./OpexAutoCostButton";

const show = (kind: "depreciation" | "payroll" = "depreciation") =>
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <OpexAutoCostButton kind={kind} />
    </QueryClientProvider>,
  );

describe("OpexAutoCostButton", () => {
  beforeEach(() => list.mockReset());

  it("cộng các tháng đã chốt, bấm vào thấy từng tháng", async () => {
    list.mockResolvedValue([
      { period: "2027-01", amount: 400 },
      { period: "2027-02", amount: 500 },
    ]);
    show();
    const button = await screen.findByRole("button", { name: /900/ });
    expect(list).toHaveBeenCalledWith("depreciation", "2027-01", "2027-12");
    fireEvent.click(button);
    expect(await screen.findByText("01/2027")).toBeInTheDocument();
    expect(screen.getByText("02/2027")).toBeInTheDocument();
  });

  it("chưa chốt tháng nào thì nói rõ, không hiện số 0", async () => {
    list.mockResolvedValue([]);
    show();
    expect(
      await screen.findByRole("button", { name: /chưa chốt tháng nào/ }),
    ).toBeInTheDocument();
  });

  it("nhân sự lấy từ bảng lương đã chốt", async () => {
    list.mockResolvedValue([{ period: "2027-02", amount: 700 }]);
    show("payroll");
    expect(
      await screen.findByRole("button", { name: /Nhân sự từ bảng lương.*700/ }),
    ).toBeInTheDocument();
    expect(list).toHaveBeenCalledWith("payroll", "2027-01", "2027-12");
  });
});
