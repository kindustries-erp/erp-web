import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ReceptionStatus } from "@/v2/core/vehicle-receptions";
import { receptionDetail } from "@/v2/core/vehicle-receptions/test/vehicleReception.fixtures";
import "../../receptionsGarage.locale";
import { toReceptionForm } from "./ReceptionDrawer.helper";
import { ReceptionInfoView } from "./ReceptionInfoView";

const renderView = (over = {}) => {
  const detail = receptionDetail(over);
  return render(
    <ReceptionInfoView detail={detail} form={toReceptionForm(detail)} />,
  );
};

describe("ReceptionInfoView", () => {
  it("hiển thị thông tin phiếu dạng danh sách, không có ô nhập", () => {
    renderView();
    expect(screen.getByText("51H-123.45")).toBeInTheDocument();
    expect(screen.getByText("Nguyễn Văn An")).toBeInTheDocument();
    expect(screen.getByText("1/2")).toBeInTheDocument();
    expect(screen.getByTestId("reception-status-DRAFT")).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("lý do hủy chỉ hiện khi phiếu bị hủy", () => {
    const { unmount } = renderView();
    expect(screen.queryByText("Lý do hủy")).not.toBeInTheDocument();
    unmount();
    renderView({
      status: ReceptionStatus.CANCELLED,
      cancelledReason: "Khách đổi ý",
    });
    expect(screen.getByText("Khách đổi ý")).toBeInTheDocument();
  });
});
