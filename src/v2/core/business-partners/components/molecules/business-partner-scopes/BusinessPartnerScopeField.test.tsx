import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { BusinessPartnerScopeBadges } from "./BusinessPartnerScopeBadges";
import { BusinessPartnerScopeField } from "./BusinessPartnerScopeField";
import { partnerScopeOptions } from "./partnerScopeLabel";

describe("BusinessPartnerScopeField", () => {
  it("shows the saved modules as badges when viewing", () => {
    render(
      <BusinessPartnerScopeField
        viewing
        value={["GARAGE"]}
        scopes={[{ groupKey: "GARAGE", role: "CUSTOMER", localCode: "KHA-1" }]}
        onChange={vi.fn()}
      />,
    );
    expect(screen.getByText("Garage")).toHaveAttribute("title", "KHA-1");
  });

  it("offers a module picker when editing", () => {
    render(
      <BusinessPartnerScopeField
        viewing={false}
        value={[]}
        onChange={vi.fn()}
      />,
    );
    expect(screen.getByText("Chọn phân hệ")).toBeInTheDocument();
  });
});

describe("BusinessPartnerScopeBadges", () => {
  it("renders a dash when the partner belongs to no module", () => {
    render(<BusinessPartnerScopeBadges scopes={[]} />);
    expect(screen.getByText("—")).toBeInTheDocument();
  });
});

describe("partnerScopeOptions", () => {
  it("lists every module the API accepts", () => {
    const options = partnerScopeOptions((_key, fallback) => fallback ?? "");
    expect(options.map((o) => o.value)).toEqual(["GARAGE", "VINFAST"]);
  });
});
