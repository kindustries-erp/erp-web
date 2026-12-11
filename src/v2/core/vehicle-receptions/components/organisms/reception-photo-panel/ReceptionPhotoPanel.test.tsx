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
  it("một danh sách ảnh chung, chú thích tên hạng mục; chỉ xem thì không có nút thêm", () => {
    render(
      <ReceptionPhotoPanel
        angles={angles}
        photos={[
          photo(),
          photo({ id: "p2", angle: "OTHER", checkId: "c1" }),
          photo({ id: "p3", angle: "OTHER", angleName: null }),
        ]}
        photoSrcs={{ p1: "blob:1" }}
        itemNames={{ c1: "Máy lạnh" }}
        editable={false}
        onUpload={vi.fn()}
        onDelete={vi.fn()}
      />,
    );
    expect(screen.getByTestId("photo-p1")).toHaveTextContent("Góc trước trái");
    expect(screen.getByTestId("photo-p2")).toHaveTextContent("Máy lạnh");
    expect(screen.getByTestId("photo-p3")).toBeInTheDocument();
    expect(screen.queryByText("Tải ảnh lên")).not.toBeInTheDocument();
    expect(screen.queryByText(/Gợi ý góc chụp/)).not.toBeInTheDocument();
  });

  it("tải nhiều ảnh một lần từ thư viện, có gợi ý góc, xóa ảnh khi còn sửa được", () => {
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
    expect(
      screen.getByText("Gợi ý góc chụp: Góc trước trái, Taplo"),
    ).toBeInTheDocument();
    const input = screen.getByTestId("photo-input") as HTMLInputElement;
    expect(input.hasAttribute("capture")).toBe(false);
    const files = [
      new File(["x"], "a.jpg", { type: "image/jpeg" }),
      new File(["y"], "b.jpg", { type: "image/jpeg" }),
    ];
    fireEvent.change(input, { target: { files } });
    expect(onUpload).toHaveBeenCalledWith(files);

    fireEvent.click(
      within(screen.getByTestId("photo-p1")).getByRole("button", {
        name: "Xóa ảnh",
      }),
    );
    expect(onDelete).toHaveBeenCalledWith(
      expect.objectContaining({ id: "p1" }),
    );
  });

  it("chưa có ảnh thì báo trống, nút Chụp ảnh mở camera trong app", () => {
    Object.defineProperty(navigator, "mediaDevices", {
      configurable: true,
      value: undefined,
    });
    render(
      <ReceptionPhotoPanel
        photos={[]}
        photoSrcs={{}}
        editable
        onUpload={vi.fn()}
        onDelete={vi.fn()}
      />,
    );
    expect(screen.getByText("Chưa có ảnh")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("photo-camera-open"));
    expect(screen.getByTestId("live-camera")).toBeInTheDocument();
  });
});
