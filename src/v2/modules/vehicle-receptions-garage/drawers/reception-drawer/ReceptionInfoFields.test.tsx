import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { receptionDetail } from "@/v2/core/vehicle-receptions/test/vehicleReception.fixtures";
import { useV2Translation } from "@/v2/shared/hooks/useV2Translation";
import "../../receptionsGarage.locale";
import type { ReceptionDrawerController } from "./ReceptionDrawer.hook";
import { toReceptionForm } from "./ReceptionDrawer.helper";
import { ReceptionInfoFields } from "./ReceptionInfoFields";

const Harness = ({
  formMode,
  patch,
}: {
  formMode: boolean;
  patch: () => void;
}) => {
  const { t } = useV2Translation();
  const detail = receptionDetail();
  const ctl = {
    t,
    detail,
    form: toReceptionForm(detail),
    patch,
    formMode,
  } as unknown as ReceptionDrawerController;
  return <ReceptionInfoFields ctl={ctl} />;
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
});
