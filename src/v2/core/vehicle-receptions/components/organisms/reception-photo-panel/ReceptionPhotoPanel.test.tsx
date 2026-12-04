import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, within } from "@testing-library/react";
import "../../../vehicle-receptions.locale";
import { angle, photo } from "../../../test/vehicleReception.fixtures";
import { ReceptionPhotoPanel } from "./ReceptionPhotoPanel";

const angles = [
  angle(),
  angle({ id: "a2", code: "DASHBOARD", name: "Taplo", isRequired: true }),
];

describe("ReceptionPhotoPanel", () => {
  it("gom ảnh theo góc, ảnh hạng mục vào Ảnh khác kèm tên hạng mục", () => {
    render(
      <ReceptionPhotoPanel
        angles={angles}
        photos={[photo(), photo({ id: "p2", angle: "OTHER", checkId: "c1" })]}
        photoSrcs={{ p1: "blob:1" }}
        itemNames={{ c1: "Máy lạnh" }}
        editable={false}
        onUpload={vi.fn()}
        onDelete={vi.fn()}
      />,
    );
    expect(screen.getByTestId("photo-p1")).toBeInTheDocument();
    expect(screen.getByText("Máy lạnh")).toBeInTheDocument();
    expect(screen.getByText("Bắt buộc")).toBeInTheDocument();
    expect(screen.queryByText("Chụp / chọn ảnh")).not.toBeInTheDocument();
  });

  it("chọn ảnh gửi mã góc và danh sách file; xóa ảnh khi còn sửa được", () => {
    const onUpload = vi.fn();
    const onDelete = vi.fn();
    render(
      <ReceptionPhotoPanel
        angles={angles}
        photos={[photo()]}
        photoSrcs={{}}
        editable
        onUpload={onUpload}
        onDelete={onDelete}
      />,
    );
    const file = new File(["x"], "a.jpg", { type: "image/jpeg" });
    fireEvent.change(screen.getByTestId("photo-input-DASHBOARD"), {
      target: { files: [file] },
    });
    expect(onUpload).toHaveBeenCalledWith("DASHBOARD", [file]);

    fireEvent.click(
      within(screen.getByTestId("photo-p1")).getByRole("button", {
        name: "Xóa ảnh",
      }),
    );
    expect(onDelete).toHaveBeenCalledWith(
      expect.objectContaining({ id: "p1" }),
    );
  });
});

describe("ReceptionPhotoPanel layout grid", () => {
  it("mỗi góc một ô, có ô chụp và số ảnh", () => {
    const onUpload = vi.fn();
    render(
      <ReceptionPhotoPanel
        layout="grid"
        angles={[
          angle(),
          angle({
            id: "a2",
            code: "DASHBOARD",
            name: "Taplo",
            isRequired: true,
          }),
        ]}
        photos={[photo()]}
        photoSrcs={{ p1: "blob:1" }}
        editable
        onUpload={onUpload}
        onDelete={vi.fn()}
      />,
    );
    expect(screen.getByTestId("photo-angle-FRONT_LEFT")).toHaveTextContent("1");
    expect(screen.getByTestId("photo-angle-DASHBOARD")).toHaveTextContent(
      "Bắt buộc",
    );
    const file = new File(["x"], "a.jpg", { type: "image/jpeg" });
    fireEvent.change(screen.getByTestId("photo-input-DASHBOARD"), {
      target: { files: [file] },
    });
    expect(onUpload).toHaveBeenCalledWith("DASHBOARD", [file]);
  });
});
