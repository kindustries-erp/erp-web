import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useV2PageBranchScopeStore } from "@/v2/shared/stores/useV2PageBranchScopeStore";
import { BranchScopedRoute } from "./BranchScopedRoute";

const renderRoute = () =>
  render(
    <BranchScopedRoute fallback={<div data-testid="fallback" />}>
      <div data-testid="page" />
    </BranchScopedRoute>,
  );

describe("BranchScopedRoute", () => {
  beforeEach(() => useV2PageBranchScopeStore.setState({ branchId: null }));

  it("không khóa chi nhánh thì hiện fallback", () => {
    renderRoute();
    expect(screen.getByTestId("fallback")).toBeInTheDocument();
    expect(screen.queryByTestId("page")).toBeNull();
  });

  it("đang khóa chi nhánh thì hiện trang", () => {
    useV2PageBranchScopeStore.setState({ branchId: "id-dt" });
    renderRoute();
    expect(screen.getByTestId("page")).toBeInTheDocument();
  });
});
