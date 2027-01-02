import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { EmployeeLink } from "../components/molecules/employee-link";
import { EmployeeDetailProvider } from "./EmployeeDetailProvider";

const permission = vi.hoisted(() => ({ allowed: true }));
vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => permission.allowed,
}));
vi.mock("./EmployeeDrawer", () => ({
  EmployeeDrawer: (props: {
    open: boolean;
    recordId: string;
    mode: string;
    canUpdate: boolean;
    onClose: () => void;
  }) => (
    <button data-testid="drawer" onClick={props.onClose}>
      {[props.open, props.recordId, props.mode, props.canUpdate].join("|")}
    </button>
  ),
}));

const onRow = vi.fn();
const renderRow = (employeeId: string | null) =>
  render(
    <EmployeeDetailProvider>
      <div onClick={onRow}>
        <EmployeeLink employeeId={employeeId} text="An · NV001" />
      </div>
    </EmployeeDetailProvider>,
  );

describe("EmployeeDetailProvider", () => {
  beforeEach(() => {
    permission.allowed = true;
    onRow.mockClear();
  });

  it("bấm tên mở hồ sơ chỉ xem và không kích hoạt dòng", () => {
    renderRow("nv-1");
    expect(screen.queryByTestId("drawer")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "An · NV001" }));
    expect(screen.getByTestId("drawer")).toHaveTextContent(
      "true|nv-1|view|false",
    );
    expect(onRow).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTestId("drawer"));
    expect(screen.getByTestId("drawer")).toHaveTextContent("false|nv-1");
  });

  it("không có quyền xem Nhân viên thì là chữ thường", () => {
    permission.allowed = false;
    renderRow("nv-1");
    expect(screen.getByText("An · NV001")).toBeInTheDocument();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("người chỉ có trên C12 thì là chữ thường", () => {
    renderRow(null);
    expect(screen.queryByRole("button")).toBeNull();
  });
});
