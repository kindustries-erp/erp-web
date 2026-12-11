import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ReceptionStage, toChecklistDraft } from "@/v2/core/vehicle-receptions";
import { checkSections } from "@/v2/core/vehicle-receptions/test/vehicleReception.fixtures";
import "../../receptionsGarage.locale";
import type { ReceptionChecksController } from "./ReceptionChecks.hook";
import { ReceptionChecksTab } from "./ReceptionChecksTab";
import type { ReceptionPhotosController } from "./ReceptionPhotos.hook";

const checks = (dirty: boolean) =>
  ({
    stage: ReceptionStage.RECEPTION,
    sections: checkSections(),
    draft: toChecklistDraft(checkSections()),
    setDraft: vi.fn(),
    editable: true,
    dirty,
  }) as unknown as ReceptionChecksController;
const photos = {
  uploadForItem: vi.fn(),
} as unknown as ReceptionPhotosController;

describe("ReceptionChecksTab", () => {
  it("có thay đổi chưa lưu thì hiện banner cảnh báo", () => {
    render(<ReceptionChecksTab checks={checks(true)} photos={photos} />);
    expect(screen.getByRole("status")).toHaveTextContent(
      "Có kết quả kiểm tra chưa lưu",
    );
  });

  it("đã lưu thì không có banner, vẫn có input chụp ảnh hạng mục", () => {
    render(<ReceptionChecksTab checks={checks(false)} photos={photos} />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
    expect(screen.getByTestId("item-photo-input")).toHaveAttribute(
      "capture",
      "environment",
    );
  });
});
