import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  ReceptionStatus,
  toChecklistDraft,
} from "@/v2/core/vehicle-receptions";
import { checkSections } from "@/v2/core/vehicle-receptions/test/vehicleReception.fixtures";
import type { ReceptionChecksController } from "./ReceptionChecks.hook";
import type { ReceptionDrawerController } from "./ReceptionDrawer.hook";
import { ReceptionOnePage } from "./ReceptionOnePage";
import type { ReceptionPhotosController } from "./ReceptionPhotos.hook";

vi.mock("./ReceptionInfoFields", () => ({
  ReceptionInfoFields: () => <div data-testid="info" />,
}));
vi.mock("./ReceptionChecksTab", () => ({
  ReceptionChecksTab: ({ checks }: { checks: ReceptionChecksController }) => (
    <div data-testid={`checks-${checks.stage}`} />
  ),
}));
vi.mock("./ReceptionPhotosTab", () => ({
  ReceptionPhotosTab: () => <div data-testid="photos" />,
}));

const ctl = {
  t: (k: string, o?: Record<string, unknown>) =>
    o ? `${k}:${JSON.stringify(o)}` : k,
} as unknown as ReceptionDrawerController;
const checks = (stage: string) =>
  ({
    stage,
    sections: checkSections(),
    draft: toChecklistDraft(checkSections()),
  }) as unknown as ReceptionChecksController;
const photos = { photos: [] } as unknown as ReceptionPhotosController;

describe("ReceptionOnePage", () => {
  it("phiếu nháp: thông tin, kiểm tra lúc nhận, ảnh trên một trang, chưa có lần giao", () => {
    render(
      <ReceptionOnePage
        ctl={ctl}
        checks={checks("RECEPTION")}
        photos={photos}
        angles={[]}
        status={ReceptionStatus.DRAFT}
      />,
    );
    expect(screen.getByTestId("info")).toBeInTheDocument();
    expect(screen.getByTestId("checks-RECEPTION")).toBeInTheDocument();
    expect(screen.getByTestId("photos")).toBeInTheDocument();
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    expect(document.querySelectorAll("[data-section-key]").length).toBe(3);
  });

  it("không có phần kiểm tra lúc giao (nằm ở tab riêng của drawer)", () => {
    render(
      <ReceptionOnePage
        ctl={ctl}
        checks={checks("RECEPTION")}
        photos={photos}
        angles={[]}
        status={ReceptionStatus.RECEIVED}
      />,
    );
    expect(screen.queryByTestId("checks-DELIVERY")).not.toBeInTheDocument();
  });
});
