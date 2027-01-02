import { screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import {
  PERIOD,
  renderWithQuery,
  sampleSheet,
} from "../../../test/insurance.fixtures";

const http = vi.hoisted(() => ({ get: vi.fn() }));
vi.mock("@/v2/shared/api/v2HttpClient", () => ({
  v2HttpClient: http,
  V2_API_BASE_URL: "",
}));
import { InsuranceChangePanel } from "./InsuranceChangePanel";

it("liệt kê người tăng; tháng đầu tiên thì nói chưa có gì để so", async () => {
  http.get.mockResolvedValue({ data: sampleSheet() });
  const first = renderWithQuery(
    <InsuranceChangePanel period={PERIOD} branchId="dt" />,
  );
  expect((await screen.findAllByText("Tăng"))[0]).toBeVisible();
  first.unmount();
  http.get.mockResolvedValue({ data: sampleSheet({ changes: null }) });
  renderWithQuery(<InsuranceChangePanel period={PERIOD} branchId="dt" />);
  expect(await screen.findByText("Chưa có tháng trước để so")).toBeVisible();
});
