import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ErpCompanyProfileDrawer } from "./ErpCompanyProfileDrawer";

vi.mock("../hooks/useV2CompanyProfile", () => ({
  useV2CompanyProfile: () => ({
    data: {
      id: "company-1",
      companyName: "Công ty Greenway",
      shortName: "GREENWAY DEMO",
      taxCode: "0318334886",
      address: "554 Lê Văn Lương",
      mobiPhone: "0858646566",
      email: "info@greenwayauto.vn",
      note: null,
      logo: null,
      purchaseAccrualAccountId: "a335",
    },
    isLoading: false,
    updateProfile: vi.fn(),
    isUpdating: false,
    uploadLogo: vi.fn(),
    isUploadingLogo: false,
  }),
}));

vi.mock("@/v2/core/chart-of-accounts", () => ({
  chartAccountLabel: (code: string, name: string) => `${code} — ${name}`,
  useChartAccountOptionsQuery: () => ({
    data: [
      {
        id: "a335",
        accountCode: "335",
        accountName: "Chi phí phải trả",
        isActive: true,
        baseAccountId: null,
      },
    ],
  }),
}));

vi.mock("@/v2/shared/hooks/useV2HasPermission", () => ({
  useV2HasPermission: () => true,
}));

describe("ErpCompanyProfileDrawer", () => {
  it("nối dữ liệu từ useV2CompanyProfile vào V2CompanyProfileDrawer", () => {
    render(<ErpCompanyProfileDrawer open onClose={vi.fn()} />);

    expect(screen.getAllByText("Công ty Greenway").length).toBeGreaterThan(0);
    expect(screen.getByText("GREENWAY DEMO")).toBeTruthy();
    expect(screen.getByText("335 — Chi phí phải trả")).toBeTruthy();
    expect(screen.getByRole("button", { name: /Chỉnh sửa/i })).toBeTruthy();
  });
});
