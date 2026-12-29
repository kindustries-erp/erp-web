import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { V2CompanyProfileDrawer } from "./V2CompanyProfileDrawer";
import type { V2CompanyProfile } from "../../../domain/entities/company-profile.entity";

const sampleProfile: V2CompanyProfile = {
  id: "company-1",
  companyName: "CÔNG TY CỔ PHẦN GREENWAY AUTOMOTIVES",
  shortName: "GREENWAY DEMO",
  taxCode: "0318334886-003",
  address: "554 Lê Văn Lương, Quận 7, TP.HCM",
  mobiPhone: "0858 646566",
  email: "info@greenwayauto.vn",
  note: "Chi nhánh Nam Sài Gòn",
  logo: "/api/v1/files/logo-1",
};

describe("V2CompanyProfileDrawer", () => {
  it("hiển thị thông tin chế độ xem gồm shortName và fallback icon khi ảnh lỗi", () => {
    render(
      <V2CompanyProfileDrawer
        open
        onClose={vi.fn()}
        profile={sampleProfile}
        apiBaseUrl="http://localhost:10002"
        onSave={vi.fn()}
        onUploadLogo={vi.fn()}
      />,
    );

    expect(
      screen.getAllByText("CÔNG TY CỔ PHẦN GREENWAY AUTOMOTIVES").length,
    ).toBeGreaterThan(0);
    expect(screen.getByText("GREENWAY DEMO")).toBeTruthy();
    expect(screen.getByText("0858 646566")).toBeTruthy();

    const img = screen.getByTestId("v2-image");
    fireEvent.error(img);
    expect(screen.getByTestId("v2-image-fallback-icon")).toBeTruthy();
  });

  it("chuyển sang edit, validate companyName rỗng và gọi onSave khi hợp lệ", async () => {
    const onSave = vi.fn().mockResolvedValue(sampleProfile);
    render(
      <V2CompanyProfileDrawer
        open
        onClose={vi.fn()}
        profile={sampleProfile}
        canEdit
        onSave={onSave}
        onUploadLogo={vi.fn()}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /Chỉnh sửa/i }));

    const companyInput = screen.getByDisplayValue(
      "CÔNG TY CỔ PHẦN GREENWAY AUTOMOTIVES",
    );
    fireEvent.change(companyInput, { target: { value: "   " } });
    fireEvent.click(screen.getByRole("button", { name: /Lưu thay đổi/i }));

    expect(screen.getByText("Vui lòng nhập tên công ty")).toBeTruthy();
    expect(onSave).not.toHaveBeenCalled();

    fireEvent.change(companyInput, { target: { value: "Greenway Auto" } });
    const shortInput = screen.getByDisplayValue("GREENWAY DEMO");
    fireEvent.change(shortInput, { target: { value: "GW-HCM" } });
    fireEvent.click(screen.getByLabelText(/Thông tư 200/));
    fireEvent.click(screen.getByRole("button", { name: /Lưu thay đổi/i }));

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({
          companyName: "Greenway Auto",
          shortName: "GW-HCM",
          accountingRegime: "TT200",
        }),
      );
    });
  });

  it("tải logo chứng từ: gửi đúng trường, chặn SVG, lưu tách khỏi logo web", async () => {
    const onSave = vi.fn().mockResolvedValue(sampleProfile);
    const onUploadLogo = vi
      .fn()
      .mockResolvedValue({ fileId: "doc-1", url: "/api/v1/files/doc-1" });
    render(
      <V2CompanyProfileDrawer
        open
        onClose={vi.fn()}
        profile={sampleProfile}
        canEdit
        onSave={onSave}
        onUploadLogo={onUploadLogo}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Chỉnh sửa/i }));
    const input = screen.getByLabelText("Logo trên chứng từ", {
      selector: "input",
    });

    const svg = new File(["x"], "a.svg", { type: "image/svg+xml" });
    fireEvent.change(input, { target: { files: [svg] } });
    expect(
      await screen.findByText("Logo trên chứng từ chỉ hỗ trợ ảnh PNG hoặc JPG"),
    ).toBeTruthy();
    expect(onUploadLogo).not.toHaveBeenCalled();
    // Lỗi hiện trong form, không làm mất form đang nhập.
    expect(screen.getByDisplayValue("GREENWAY DEMO")).toBeTruthy();

    const png = new File(["x"], "a.png", { type: "image/png" });
    fireEvent.change(input, { target: { files: [png] } });
    await screen.findByRole("button", {
      name: "Xóa logo: Logo trên chứng từ",
    });
    expect(onUploadLogo).toHaveBeenCalledWith(png, "documentLogo");

    fireEvent.click(screen.getByRole("button", { name: /Lưu thay đổi/i }));
    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({
          logo: "/api/v1/files/logo-1",
          documentLogo: "/api/v1/files/doc-1",
        }),
      ),
    );
  });

  it("xóa logo chứng từ thì gửi null, giữ logo web", async () => {
    const onSave = vi.fn().mockResolvedValue(sampleProfile);
    render(
      <V2CompanyProfileDrawer
        open
        onClose={vi.fn()}
        profile={{ ...sampleProfile, documentLogo: "/api/v1/files/doc-1" }}
        canEdit
        onSave={onSave}
        onUploadLogo={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Chỉnh sửa/i }));
    fireEvent.click(
      screen.getByRole("button", { name: "Xóa logo: Logo trên chứng từ" }),
    );
    fireEvent.click(screen.getByRole("button", { name: /Lưu thay đổi/i }));
    await waitFor(() =>
      expect(onSave).toHaveBeenCalledWith(
        expect.objectContaining({
          logo: "/api/v1/files/logo-1",
          documentLogo: null,
        }),
      ),
    );
  });

  it("chế độ xem hiện chế độ kế toán, mặc định TT133 khi API chưa trả", () => {
    render(
      <V2CompanyProfileDrawer
        open
        onClose={vi.fn()}
        profile={sampleProfile}
        canEdit
        onSave={vi.fn()}
        onUploadLogo={vi.fn()}
      />,
    );
    expect(
      screen.getByText("Thông tư 133 (doanh nghiệp nhỏ và vừa)"),
    ).toBeTruthy();
  });

  it("ẩn nút chỉnh sửa khi canEdit = false", () => {
    render(
      <V2CompanyProfileDrawer
        open
        onClose={vi.fn()}
        profile={sampleProfile}
        canEdit={false}
        onSave={vi.fn()}
        onUploadLogo={vi.fn()}
      />,
    );

    expect(screen.queryByRole("button", { name: /Chỉnh sửa/i })).toBeNull();
  });
});
