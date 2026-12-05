import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { receptionDetail } from "@/v2/core/vehicle-receptions/test/vehicleReception.fixtures";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../receptionsGarage.locale";
import type { ReceptionDrawerController } from "./ReceptionDrawer.hook";
import { toReceptionForm } from "./ReceptionDrawer.helper";
import { ReceptionInfoFields } from "./ReceptionInfoFields";

vi.mock("@/v2/core/garage-customers/api/garageCustomersApi", async (orig) => ({
  ...(await orig<object>()),
  garageCustomersApi: {
    suggest: vi.fn().mockResolvedValue([]),
    lookup: vi.fn().mockResolvedValue(null),
  },
}));

const Harness = ({
  formMode,
  patch,
  changePhone = vi.fn(),
}: {
  formMode: boolean;
  patch: () => void;
  changePhone?: (v: string) => void;
}) => {
  const { t } = useV2Translation();
  const detail = receptionDetail();
  const ctl = {
    t,
    detail,
    form: toReceptionForm(detail),
    patch,
    changePhone,
    resolveCustomer: vi.fn(),
    attempted: false,
    formMode,
  } as unknown as ReceptionDrawerController;
  return (
    <QueryClientProvider client={new QueryClient()}>
      <ReceptionInfoFields ctl={ctl} />
    </QueryClientProvider>
  );
};

describe("ReceptionInfoFields", () => {
  it("chế độ xem chuyển sang ReceptionInfoView (không có ô nhập)", () => {
    render(<Harness formMode={false} patch={vi.fn()} />);
    expect(screen.getByText("51H-123.45")).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("chế độ sửa có ô nhập và gọi patch khi đổi", () => {
    const patch = vi.fn();
    render(<Harness formMode patch={patch} />);
    const plate = screen.getByDisplayValue("51H-123.45");
    fireEvent.change(plate, { target: { value: "30A-999.99" } });
    expect(patch).toHaveBeenCalledWith({ licensePlate: "30A-999.99" });
    expect(
      screen.getByRole("radiogroup", { name: "Nhiên liệu" }),
    ).toBeInTheDocument();
  });

  it("ô SĐT có tiền tố +84, gõ số gọi changePhone với 9 số thuê bao", () => {
    const changePhone = vi.fn();
    render(<Harness formMode patch={vi.fn()} changePhone={changePhone} />);
    expect(screen.getByText("+84")).toBeInTheDocument();
    const phone = screen.getByDisplayValue("901234567");
    fireEvent.change(phone, { target: { value: "0987654321" } });
    expect(changePhone).toHaveBeenCalledWith("987654321");
  });
});
